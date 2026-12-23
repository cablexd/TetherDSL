import type { Step } from './Expression.ts'
import type { ObjectRoutineInputSchema } from './ExpressionType.ts'

export default interface Routine {
    name: string
    inputSchema?: ObjectRoutineInputSchema
    onEvents?: string[]
    steps: Step[]
}