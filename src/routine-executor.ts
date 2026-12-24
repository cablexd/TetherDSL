import RunScope from './models/RunScope.ts'
import { getAction, getEvaluator } from './plugin-manager.ts'
import { inferTypeAndValidate } from './routine-validator.ts'
import { isEvaluatorCall, isStep } from './type-checking.ts'
import type { RunContext } from './types/Action.ts'
import type { EvaluateContext } from './types/Evaluator.ts'
import type { ActionArgs, AdvancedExpression, ConstantAdvancedExpression, ConstantExpression, EvaluatorArgs, EvaluatorCall, Expression, Step } from './types/Expression.ts'
import type { ExpressionType } from './types/ExpressionType.ts'
import type Routine from './types/Routine.ts'

async function evaluateEvaluatorCall(expression: EvaluatorCall, scope: RunScope): Promise<ConstantExpression> {
    const { evaluator, plugin } = getEvaluator(expression.type)
    if (evaluator == null || plugin == null) throw new Error('Unexpected null evaluator or plugin')

    const { type: _type, ...args } = expression
    const typedArgs = args as EvaluatorArgs

    const context: EvaluateContext = {
        args: typedArgs,
        config: plugin.config,
        env: plugin.envValues,
        evaluate: null,
        scope
    }

    if (evaluator.manualArgEvaluation) {
        context.evaluate = value => evaluateExpression(value, scope) as Promise<ConstantExpression>
    } else {
        await evaluateArgs(args, scope)
    }

    try {
        const returnValue = await evaluator.evaluate(context)

        try {
            inferTypeAndValidate(returnValue, expression.$returnType as ExpressionType, null) // validate return value against return type contract
        } catch (err) {
            throw new Error(`Evaluator "${expression.type}" returned value with unexpected type`, { cause: err })
        }

        return returnValue
    } catch (err) {
        console.error(`An error occured while evaluating expression in evaluator: "${JSON.stringify(expression)}"`)
        throw err
    }
}

async function evaluateExpression(expression: AdvancedExpression, scope: RunScope): Promise<ConstantAdvancedExpression> {
    if (isStep(expression)) {
        return expression // does not need evaluating; args will be evaluated if/when the routine that the step is in is run
    }
    if (isEvaluatorCall(expression)) {
        return await evaluateEvaluatorCall(expression, scope)
    }
    if (Array.isArray(expression)) {
        for (let i = 0; i < expression.length; i++) {
            expression[i] = await evaluateExpression(expression[i], scope)
        }

        return expression
    }
    if (typeof expression === 'object') {
        for (let [k, v] of Object.entries(expression)) {
            if (k.startsWith('$')) continue // skip metadata property
            expression[k] = await evaluateExpression(v, scope)
        }
    }

    return expression // primitive expression
}

async function evaluateArgs(args: ActionArgs, scope: RunScope) {
    await evaluateExpression(args, scope)
}

async function runStep(step: Step, scope: RunScope) {
    if (scope == null) throw new Error('Missing scope')

    const { action, plugin } = getAction(step.action)
    if (action == null || plugin == null) throw new Error('Unexpected null action or plugin')

    const context: RunContext = {
        args: step.args,
        config: plugin.config,
        env: plugin.envValues,
        scope,
        evaluate: null,
        runSubroutine: async (routineKey: PropertyKey) => {
            const routine = (step as any).routines[routineKey]

            if (routine == null) {
                throw new Error(`Invalid routine key "${routineKey.toString()}": routine with that key was not returned in getRoutines()`)
            }

            const childScope = new RunScope(scope)

            for (let step of routine) {
                await runStep(step, childScope)
            }
        }
    }

    if (action.manualArgEvaluation) {
        context.evaluate = value => evaluateExpression(value, scope) as Promise<ConstantExpression>
    } else {
        await evaluateArgs(step.args, scope)
    }

    let returns

    try {
        returns = await action.run(context)
    } catch (err) {
        console.error(`An error occured while running step: "${step.action}"`)
        throw err
    }

    const { store } = step

    if (store != null && typeof store === 'object' && !Array.isArray(store)) {
        for (let [key, variableName] of Object.entries(store)) {
            // TODO: store return in variable
        }
    }
}

export async function runRoutine(routine: Routine, args?: Expression) {
    const scope = new RunScope()

    if (routine.inputSchema != null) {
        // validate and store inputs
        args ??= {}

        try {
            inferTypeAndValidate(args, routine.inputSchema, null)
        } catch (err) {
            throw new Error(`Invalid input for routine "${routine.name}"`, { cause: err })
        }

        scope.getShared().routineInput = args
    }

    for (let step of routine.steps) {
        await runStep(step, scope)
    }
}