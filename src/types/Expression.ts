// EXPRESSION

type PrimitiveExpression = boolean | number | string

export type ConstantExpression = PrimitiveExpression | ConstantExpression[] | { [key: string]: ConstantExpression }

export interface EvaluatorCall extends EvaluatorArgs {
    type: string
}

export type Expression = PrimitiveExpression | EvaluatorCall | Expression[] | { [key: string]: Expression }

// ADVANCED EXPRESSION (expression with steps)

export interface Step {
    action: string,
    args: ActionArgs,
    store?: Record<string, string>
}

export type ConstantAdvancedExpression = PrimitiveExpression | Step | ConstantAdvancedExpression[] | { [key: string]: ConstantAdvancedExpression }

export type AdvancedExpression = PrimitiveExpression | EvaluatorCall | Step | AdvancedExpression[] | { [key: string]: AdvancedExpression }

// ARGS

export type ActionArgs = Record<string, AdvancedExpression>

export type EvaluatorArgs = Record<string, Expression>