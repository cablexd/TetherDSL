// for internal use, not actual plugin schema

import type Action from './Action.ts'
import type Evaluator from './Evaluator.ts'
import type { ConstantExpression } from './Expression.ts'
import type { ObjectExpressionType } from './ExpressionType.ts'
import type { ConfigSchema } from './Plugin.ts'

export default interface PluginInternal {
    name: string

    configSchema: ConfigSchema
    events: Record<string, ObjectExpressionType>

    path: string
    active: boolean

    config: Record<string, any>
    envKeys: Record<string, string>
    envValues: Record<string, string>

    actions: Record<string, Action>
    evaluators: Record<string, Evaluator>

    start: (v: {
        config: any
        env: Record<string, string>
        fireEvent: (name: string, args: Record<string, ConstantExpression>) => Promise<void>
    }) => Promise<void>

    stop: () => Promise<void>
}