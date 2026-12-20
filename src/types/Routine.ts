import { type Step } from './Expression.ts'
import { type ObjectExpressionInputSchema } from './ExpressionType.ts'

export interface Routine {
    args?: ObjectExpressionInputSchema
    steps: Step[]
}