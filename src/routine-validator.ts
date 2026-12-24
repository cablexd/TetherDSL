import CheckScope from './models/CheckScope.ts'
import { getAction, getEvaluator } from './plugin-manager.ts'
import { isEvaluatorCall, isPlainObject, isStep } from './type-checking.ts'
import type { AdvancedExpression, EvaluatorCall, Step } from './types/Expression.ts'
import type { AdvancedExpressionInputSchema, AdvancedExpressionType, ExpressionType, ScalarAdvancedExpressionType } from './types/ExpressionType.ts'
import type Routine from './types/Routine.ts'

function mergeTypes(type0: AdvancedExpressionType, type1: AdvancedExpressionType): AdvancedExpressionType {
    if (type0.type === 'array' && type1.type === 'array') {
        if (type0.items !== null && type1.items !== null) return {
            type: 'array',
            items: mergeTypes(type0.items, type1.items)
        }

        return {
            type: 'array',
            items: (type0.items !== null) ? type0.items : type1.items
        }
    }
    if (type0.type === 'object' && type1.type === 'object') {
        const properties: Record<string, AdvancedExpressionType> = {}

        for (let [k, v0] of Object.entries(type0.properties)) {
            const v1 = type1.properties[k]
            if (v1 != null) properties[k] = mergeTypes(v0, v1)
        }

        return { type: 'object', properties }
    }
    if (
        (type0.type === 'number' && type1.type === 'integer')
        || (type0.type === 'integer' && type1.type === 'number')
    ) return { type: 'number' }
    if (type0.type === type1.type) {
        return { type: type0.type } as ScalarAdvancedExpressionType
    }

    throw new Error('Types cannot be merged')
}

function getEvaluatorCallReturnType(evaluatorCall: EvaluatorCall, scope: CheckScope): ExpressionType {
    const { type: qualifiedEvaluatorName, ...args } = evaluatorCall

    if (qualifiedEvaluatorName == null) throw new Error('Missing required property "type"')
    if (typeof qualifiedEvaluatorName !== 'string' || !/^[A-Za-z]+:[A-Za-z.]+$/.test(qualifiedEvaluatorName)) throw new Error(`Invalid evaluator type: ${qualifiedEvaluatorName}`)

    const { evaluator, plugin } = getEvaluator(qualifiedEvaluatorName)

    if (plugin == null) throw new Error(`Plugin does not exist: "${qualifiedEvaluatorName}"`)
    if (evaluator == null) throw new Error(`Expression type does not exist: "${qualifiedEvaluatorName}"`)

    inferTypeAndValidate(args, evaluator.inputSchema, scope)

    if (evaluator.validateArgs != null) {
        evaluator.validateArgs({
            args,
            config: plugin.config,
            getType: expression => inferTypeAndValidate(expression, null, scope) as ExpressionType
        })
    }

    if (evaluatorCall.$returnType == null) {
        // get and save return type
        (evaluatorCall as any).$returnType = (typeof evaluator.returnType === 'function') ? evaluator.returnType({
            args,
            getType: expression => inferTypeAndValidate(expression, null, scope) as ExpressionType,
            scope
        }) : evaluator.returnType
    }

    return (evaluatorCall as any).$returnType
}

/*
    Used in inferTypeAndCheck to validate an evaluator call's return type.
*/
export function validateTypeAgainstSchema(type: AdvancedExpressionType, schema: AdvancedExpressionInputSchema) {
    switch (schema.type) {
        case 'array': {
            if (type.type !== 'array') throw new Error(`Expression of type "${type.type}" is not of type "array"`)
            if (type.items != null) {
                validateTypeAgainstSchema(type.items, schema.items)
            }

            break
        }
        case 'object': {
            if (type.type !== 'object') throw new Error(`Expression of type "${type.type}" is not of type "object"`)

            for (let [k, v] of Object.entries(schema.properties)) {
                if (type.properties[k] == null) {
                    if (schema.optional == null || !schema.optional.includes(k)) throw new Error(`Expression of type "object" missing required property "${k}"`)
                } else {
                    validateTypeAgainstSchema(type.properties[k], v)
                }
            }

            break
        }
        case 'boolean':
        case 'string':
        case 'step':
            if (type.type !== schema.type) throw new Error(`Expression of type "${type.type}" is not of type "${schema.type}"`)
            break
        case 'integer':
        case 'number':
            if (type.type !== 'integer' && (type.type !== 'number' || schema.type === 'integer')) throw new Error(`Expression of type "${type.type}" is not of type "${schema.type}"`)
            break
    }
}

/*
    Check expression value directly against a schema.
    If no schema is provided then the function serves only as a type inferrer.
    Scope can be null if the expression whose type is being inferred has no evaluator calls.
*/
export function inferTypeAndValidate(value: AdvancedExpression, schema: AdvancedExpressionInputSchema | null, scope: CheckScope | null): AdvancedExpressionType {
    if (value == null) throw new Error('Null expression')
    if (isStep(value)) {
        if (schema != null && schema.type !== 'step') throw new Error(`Expression of type "step" is not of type "${schema.type}"`)

        return { type: 'step' }
    }
    if (isEvaluatorCall(value)) {
        if (scope == null) throw new Error('Unexpected evaluator call in expression')
        if (schema != null && isSchemaStatic(schema)) throw new Error('Evaluator call in static expression')

        const returnType = getEvaluatorCallReturnType(value, scope)

        if (schema != null) {
            validateTypeAgainstSchema(returnType, schema)
        }

        return returnType
    }
    if (Array.isArray(value)) {
        if (schema != null && schema.type !== 'array' && schema.type !== 'any') throw new Error(`Expression of type "array" is not of type "${schema.type}"`)

        if (value.length === 0) return { type: 'array', items: null }
        const elementTypes = value.map(element => inferTypeAndValidate(element, (schema != null && schema.type === 'array') ? schema.items : null, scope))
        return { type: 'array', items: elementTypes.reduce(mergeTypes) }
    }

    const type = typeof value

    if (type === 'object') {
        if (schema != null && schema.type !== 'object' && schema.type !== 'any') throw new Error(`Expression of type "object" is not of type "${schema.type}"`)

        const properties: Record<string, AdvancedExpressionType> = {}

        if (schema != null && schema.type === 'object') {
            // use properties specified in schema
            for (let [k, v] of Object.entries(schema?.properties)) {
                if (k in (value as any)) {
                    properties[k] = inferTypeAndValidate((value as any)[k], v, scope)
                } else if (schema.optional == null || !schema.optional.includes(k)) {
                    throw new Error(`Object value missing required property "${k}"`)
                }
            }
        } else {
            // use properties directly on value
            for (let [k, v] of Object.entries(value)) {
                properties[k] = inferTypeAndValidate(v, null, scope)
            }
        }

        return { type: 'object', properties }
    }
    if (type === 'boolean' || type === 'string') {
        if (schema != null && schema.type !== 'any' && type !== schema.type) throw new Error(`Expression of type "${type}" is not of type "${schema.type}"`)

        return { type }
    }
    if (type === 'number') {
        const narrowedType = Number.isInteger(value) ? 'integer' : 'number'

        if (schema != null && schema.type !== 'any' && schema.type !== 'number' && (schema.type !== 'integer' || narrowedType === 'number')) {
            throw new Error(`Expression of type "${narrowedType}" is not of type "${schema.type}"`)
        }

        return { type: narrowedType }
    }

    throw new Error(`Unable to infer type for expression: ${JSON.stringify(value)}`)
}

/*
    Checks if the schema has some descendant property that is static.
    Caches the result in the schema itself.
*/
function isSchemaStatic(schema: AdvancedExpressionInputSchema): boolean {
    if ('static' in schema) {
        return schema.static === true
    }

    let isStatic = false

    if (schema.type === 'array') {
        isStatic = isSchemaStatic(schema.items)
    } else if (schema.type === 'object') {
        isStatic = Object.values(schema.properties).some(isSchemaStatic)
    }

    (schema as any).static = isStatic // cache
    return isStatic
}

function validateStep(step: Step, scope: CheckScope) {
    const qualifiedActionName = step.action

    if (qualifiedActionName == null) throw new Error(`Missing required property "action" in step: ${JSON.stringify(step)}`)
    if (typeof qualifiedActionName !== 'string' || !/^[A-Za-z]+:[A-Za-z.]+$/.test(qualifiedActionName)) throw new Error(`Invalid action: ${qualifiedActionName}`)

    const [pluginName] = qualifiedActionName.split(':')
    const { action, plugin } = getAction(qualifiedActionName)

    if (plugin == null) throw new Error(`Plugin does not exist: "${pluginName}"`)
    if (action == null) throw new Error(`Action does not exist: "${qualifiedActionName}"`)

    try {
        inferTypeAndValidate(step.args, action.inputSchema, scope)

        if (action.validateArgs != null) {
            action.validateArgs({
                args: step.args,
                config: plugin.config,
                getType: expression => inferTypeAndValidate(expression, null, scope)
            })
        }
        if (action.onValidate != null) {
            action.onValidate({
                args: step.args,
                getType: expression => inferTypeAndValidate(expression, null, scope),
                scope
            })
        }
        if (action.getSubroutines != null) {
            // save validated routines to later be called during step execution

            const subroutines = action.getSubroutines({
                args: step.args
            })

            if (!isPlainObject(subroutines)) throw new Error('Returned subroutines must be an object')

            for (let subroutine of Object.values(subroutines)) {
                const childScope = new CheckScope(scope)

                try {
                    const subroutineSchema: AdvancedExpressionInputSchema = {
                        type: 'array',
                        items: {
                            type: 'step'
                        }
                    }
                    inferTypeAndValidate(subroutine, subroutineSchema, childScope)
                } catch (err) {
                    throw new Error('Returned subroutines must be an object whose values are an array of steps')
                }

                for (let step of subroutine) {
                    validateStep(step, childScope)
                }
            }

            (step as any).routines = subroutines
        }
    } catch (err) {
        console.error(`An error occured while validating step "${qualifiedActionName}": ${(err as Error).message}`)
        throw err
    }
}

export function validateRoutine(routine: Routine) {
    const scope = new CheckScope()

    if (routine.inputSchema != null) {
        scope.getShared().routineInputSchema = routine.inputSchema
    }

    for (let step of routine.steps) {
        validateStep(step, scope)
    }
}