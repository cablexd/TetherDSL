import type { Step } from './Expression.ts'
import type { ObjectRoutineInputSchema } from './ExpressionType.ts'

export interface Routine {
    name: string
    inputs?: ObjectRoutineInputSchema
    steps: Step[]
}