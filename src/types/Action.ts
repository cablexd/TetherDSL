import type Callable from './Callable.ts'
import type { ActionArgs, AdvancedExpression, ConstantExpression, Expression } from './Expression.ts'
import type { PluginConfig } from './Plugin.ts'
import type { Step } from './Expression.ts'
import type { AdvancedExpressionType, ObjectAdvancedExpressionInputSchema } from './ExpressionType.ts'
import CheckScope from '../models/CheckScope.ts'
import RunScope from '../models/RunScope.ts'

export interface RunContext {
    args: ActionArgs
    config: PluginConfig
    env: Record<string, string>
    evaluate: null | ((value: Expression) => Promise<ConstantExpression>)
    runSubroutine: (key: PropertyKey) => Promise<void>
    scope: RunScope
}

export default interface Action extends Callable {
    inputSchema: ObjectAdvancedExpressionInputSchema

    // for extra custom validation (after the internal schema validation)
    validateArgs?: (v: {
        args: ActionArgs,
        getType: (arg: AdvancedExpression) => AdvancedExpressionType
    }) => void

    // a hook that runs after arguments have been validated - used best for interacting with scope
    onValidate?: (v: {
        args: ActionArgs,
        getType: (arg: AdvancedExpression) => AdvancedExpressionType,
        scope: CheckScope
    }) => void

    // get subroutines that can be run inside run()
    getSubroutines?: (v: {
        args: Record<string, any>
    }) => Record<PropertyKey, Step[]>

    // do this action
    run: (v: RunContext) => Promise<void | Record<string, ConstantExpression>>
}