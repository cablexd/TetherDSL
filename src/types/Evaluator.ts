import CheckScope from '../models/CheckScope.ts'
import RunScope from '../models/RunScope.ts'
import type Callable from './Callable.ts'
import type { ConstantExpression, EvaluatorArgs, Expression } from './Expression.ts'
import type { ExpressionType, ObjectExpressionInputSchema } from './ExpressionType.ts'
import type { ConfigSchema } from './Plugin.ts'

export interface EvaluateContext {
    args: EvaluatorArgs
    config: ConfigSchema
    env: Record<string, string>
    evaluate: null | ((value: Expression) => Promise<ConstantExpression>)
    scope: RunScope
}

export default interface Evaluator extends Callable {
    inputSchema: ObjectExpressionInputSchema

    // for extra custom validation (after the internal schema validation)
    validateArgs?: (v: {
        args: EvaluatorArgs,
        getType: (arg: Expression) => ExpressionType
    }) => void

    // get the evaluator's return type: if provided as a constant value, the following shorthand values can be returned directly: "boolean", "integer", "number", "string"
    returnType: ExpressionType | ((v: {
        args: EvaluatorArgs,
        getType: (arg: Expression) => ExpressionType,
        scope: CheckScope
    }) => ExpressionType)

    // evaluate and return the value
    evaluate: (v: EvaluateContext) => Promise<ConstantExpression>
}