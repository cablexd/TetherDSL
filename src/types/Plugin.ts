import type { ConstantExpression } from './Expression.ts'
import type { ObjectExpressionType } from './ExpressionType.ts'

type JsonValue = boolean | number | string | null | JsonValue[]

type ConfigProperty = {
    description: string
    defaultValue: JsonValue
} | ConfigSchema

export type ConfigSchema = {
    [key: string]: ConfigProperty
}

export default interface Plugin {
    NAME: string

    CONFIG_SCHEMA: ConfigSchema
    ENV_KEYS: string[]

    EVENTS: Record<string, ObjectExpressionType>

    start: (v: {
        config: any,
        env: Record<string, string>,
        fireEvent: (name: string, args: Record<string, ConstantExpression>) => Promise<void>
    }) => Promise<void>

    stop: () => Promise<void>
}