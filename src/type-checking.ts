import type Action from './types/Action.ts'
import type Callable from './types/Callable.ts'
import type Evaluator from './types/Evaluator.ts'
import type { AdvancedExpression, EvaluatorCall, Step } from './types/Expression.ts'
import type { AdvancedExpressionInputSchema, AdvancedExpressionType, ExpressionInputSchema, ExpressionType, RoutineInputSchema, ScalarExpressionInputSchema } from './types/ExpressionType.ts'
import type Routine from './types/Routine.ts'

export function isPlainObject(value: any): value is Record<PropertyKey, any> {
    return typeof value === 'object' && value !== null && !Array.isArray(value)
}

// CALLABLE

function assertCallable(value: any): asserts value is Callable {
    if (!isPlainObject(value)) throw new Error('Must be an object')

    // name

    if (!('name' in value)) throw new Error('Missing required property "name"')
    if (typeof value.name !== 'string') throw new Error('Property "name" must be a string')
    if (!/^[a-zA-Z.]+$/.test(value.name)) throw new Error('Property "name" must contain only upper and lower case letters and periods (e.g. "message.batchSend")')
}

export function assertAction(value: any): asserts value is Action {
    assertCallable(value)

    // args

    if (!('inputSchema' in value)) throw new Error('Missing required property "inputSchema"')

    try {
        assertAdvancedExpressionInputSchema(value.inputSchema)
    } catch (err) {
        throw new Error(`Invalid property "inputSchema": ${(err as Error).message}`)
    }

    if (value.inputSchema.type !== 'object') throw new Error('Property "inputSchema" must have type "object"')

    // validateArgs

    if ('validateArgs' in value && typeof value.validateArgs !== 'function') throw new Error('Property "validateArgs" must be a function')

    // onValidate

    if ('onValidate' in value && typeof value.onValidate !== 'function') throw new Error('Property "onValidate" must be a function')

    // getRoutines

    if ('getRoutines' in value && typeof value.getRoutines !== 'function') throw new Error('Property "getRoutines" must be a function')

    // run

    if (!('run' in value)) throw new Error('Missing required property "run"')
    if (typeof value.run !== 'function') throw new Error('Property "run" must be a function')
}

export function assertEvaluator(value: any): asserts value is Evaluator {
    assertCallable(value)

    // inputSchema

    if (!('inputSchema' in value)) throw new Error('Missing required property "inputSchema"')

    try {
        assertExpressionInputSchema(value.inputSchema)
    } catch (err) {
        throw new Error(`Invalid property "inputSchema": ${(err as Error).message}`)
    }

    if (value.inputSchema.type !== 'object') throw new Error('Property "inputSchema" must have type "object"')

    // validateArgs

    if ('validateArgs' in value && typeof value.validateArgs !== 'function') throw new Error('Property "validateArgs" must be a function')

    // returnType

    if (!('returnType' in value)) throw new Error('Missing required property "returnType"')

    if (typeof value.returnType !== 'function') {
        try {
            assertExpressionType(value.returnType)
        } catch (err) {
            throw new Error(`Invalid property "returnType" (must be either a function or a valid ExpressionType): ${(err as Error).message}`)
        }
    }

    // evaluate

    if (!('evaluate' in value)) throw new Error('Missing required property "evaluate"')
    if (typeof value.evaluate !== 'function') throw new Error('Property "evaluate" must be a function')
}

// EXPRESSION

export function isStep(value: AdvancedExpression): value is Step {
    return isPlainObject(value) && 'action' in value
}

export function isEvaluatorCall(value: AdvancedExpression): value is EvaluatorCall {
    return isPlainObject(value) && 'type' in value
}

// EXPRESSION TYPE

export function isScalarExpressionInputSchema(value: AdvancedExpressionInputSchema): value is ScalarExpressionInputSchema {
    return value.type === 'any' || value.type === 'boolean' || value.type === 'integer' || value.type === 'number' || value.type === 'string'
}

function assertExpressionInputSchemaInternal(value: any, validTypes: string[]) {

    // type

    if (!isPlainObject(value)) throw new Error('Must be an object')
    if (!('type' in value)) throw new Error('Missing type')
    if (!validTypes.includes(value.type)) throw new Error(`Invalid type "${value.type}"`)

    // type-specific properties

    if (value.type === 'array') {

        // items

        if (!('items' in value)) throw new Error('Schema with type "array" missing required property "items"')
        if (!isPlainObject(value.items)) throw new Error('Schema with type "array" property "items" must be an object')

        assertExpressionInputSchemaInternal(value.items, validTypes)
    } else if (value.type === 'object') {

        // properties

        if (!('properties' in value)) throw new Error('Schema with type "object" missing required property "properties"')
        if (!isPlainObject(value.properties)) throw new Error('Schema with type "object" property "properties" must be an object')

        for (let propertySchema of Object.values(value.properties)) {
            assertExpressionInputSchemaInternal(propertySchema, validTypes)
        }

        // optional

        if (value.optional != null) {
            if (!Array.isArray(value.optional)) throw new Error('Property "optional" of schema with type "object" must be an array')
            if (value.optional.some((v: any) => typeof v !== 'string')) throw new Error('Array property "optional" of schema with type "object" must contain only string elements')
        }
    }
}

export function assertExpressionType(value: any): asserts value is ExpressionType {
    assertExpressionInputSchemaInternal(value, ['any', 'boolean', 'integer', 'number', 'string', 'array', 'object'])
}

export function assertAdvancedExpressionType(value: any): asserts value is AdvancedExpressionType {
    assertExpressionInputSchemaInternal(value, ['any', 'boolean', 'integer', 'number', 'string', 'step', 'array', 'object'])
}

export function assertRoutineInputSchema(value: any): asserts value is RoutineInputSchema {
    assertExpressionInputSchemaInternal(value, ['boolean', 'integer', 'number', 'string', 'array', 'object'])
}

export function assertExpressionInputSchema(value: any): asserts value is ExpressionInputSchema {
    assertExpressionInputSchemaInternal(value, ['any', 'boolean', 'integer', 'number', 'string', 'array', 'object'])
}

export function assertAdvancedExpressionInputSchema(value: any): asserts value is AdvancedExpressionInputSchema {
    assertExpressionInputSchemaInternal(value, ['any', 'boolean', 'integer', 'number', 'string', 'step', 'array', 'object'])
}

// ROUTINE

export function assertRoutine(value: any): asserts value is Routine {
    if (!isPlainObject(value)) throw new Error('Must be an object')

    // name

    if (!('name' in value)) throw new Error('Missing required property "name"')
    if (typeof value.name !== 'string') throw new Error('Property "name" must be a string')
    if (!/^[a-zA-Z.]+$/.test(value.name)) throw new Error('Property "name" must contain only upper and lower case letters and periods (e.g. "my.coolRoutine")')

    // inputSchema

    if ('inputSchema' in value) {
        try {
            assertRoutineInputSchema(value.inputSchema)
        } catch (err) {
            throw new Error(`Invalid property "inputSchema": ${(err as Error).message}`)
        }
    }

    if (value.inputSchema.type !== 'object') throw new Error('Property "args" must have type "object"')

    // onEvents

    if ('onEvents' in value) {
        if (!Array.isArray(value.onEvents) || value.onEvents.some(v => typeof v !== 'string')) throw new Error('Property "onEvents" must be a string array')
    }

    // steps

    if (!('steps' in value)) throw new Error('Missing required property "steps"')
    if (!Array.isArray(value.steps)) throw new Error('Property "steps" must be an array')

    for (let step of value.steps) {
        if (!isStep(step)) throw new Error('Invalid property "steps": must be an array of steps')
    }
}