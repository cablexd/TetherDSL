// for internal storage, not actual plugin schema

import type Action from './Action.ts'
import type Evaluator from './Evaluator.ts'
import type { ConstantExpression } from './Expression.ts'
import type { ObjectExpressionType } from './ExpressionType.ts'

type JsonValue = boolean | number | string | null | JsonValue[] | { [key: string]: JsonValue }

type ConfigProperties = {
    [key: string]: ConfigProperties | {
        description: string,
        defaultValue: JsonValue
    }
}

export type PluginConfig = Record<string, JsonValue>

export default interface Plugin {
    name: string

    configProperties: ConfigProperties
    events: Record<string, ObjectExpressionType>

    path: string
    active: boolean

    config: PluginConfig
    env: Record<string, string>

    actions: Record<string, Action>
    evaluators: Record<string, Evaluator>

    start: (v: {
        config: any,
        env: Record<string, string>,
        fireEvent: (name: string, args: Record<string, ConstantExpression>) => void
    }) => Promise<void>
    stop: () => Promise<void>
}