// EXPRESSION TYPE

export interface ScalarExpressionType {
    type: 'boolean' | 'integer' | 'number' | 'string'
}

export interface ArrayExpressionType {
    type: 'array'
    items: ExpressionType
}

export interface ObjectExpressionType {
    type: 'object'
    properties: Record<string, ExpressionType>
}

export type ExpressionType = ScalarExpressionType | ArrayExpressionType | ObjectExpressionType

// ADVANCED EXPRESSION TYPE

export interface ScalarAdvancedExpressionType {
    type: 'boolean' | 'integer' | 'number' | 'string' | 'step'
}

export interface ArrayAdvancedExpressionType {
    type: 'array'
    items: AdvancedExpressionType | null
}

export interface ObjectAdvancedExpressionType {
    type: 'object'
    properties: Record<string, AdvancedExpressionType>
}

export type AdvancedExpressionType = ScalarAdvancedExpressionType | ArrayAdvancedExpressionType | ObjectAdvancedExpressionType

// ROUTINE INPUT SCHEMA

export interface ScalarRoutineInputSchema {
    type: 'boolean' | 'integer' | 'number' | 'string'
}

export interface ArrayRoutineInputSchema {
    type: 'array'
    items: RoutineInputSchema
}

export interface ObjectRoutineInputSchema {
    type: 'object'
    properties: Record<string, RoutineInputSchema>
}

export type RoutineInputSchema = ScalarRoutineInputSchema | ArrayRoutineInputSchema | ObjectRoutineInputSchema

// EXPRESSION INPUT SCHEMA

export interface ScalarExpressionInputSchema {
    type: 'any' | 'boolean' | 'integer' | 'number' | 'string',
    static?: boolean
}

export interface ArrayExpressionInputSchema {
    type: 'array'
    items: ExpressionInputSchema
}

export interface ObjectExpressionInputSchema {
    type: 'object'
    properties: Record<string, ExpressionInputSchema>
    optional?: string[]
}

export type ExpressionInputSchema = ScalarExpressionInputSchema | ArrayExpressionInputSchema | ObjectExpressionInputSchema

// ADVANCED EXPRESSION INPUT SCHEMA

export interface ArrayAdvancedExpressionInputSchema {
    type: 'array'
    items: AdvancedExpressionInputSchema
}

export interface ObjectAdvancedExpressionInputSchema {
    type: 'object'
    properties: Record<string, AdvancedExpressionInputSchema>
    optional?: string[]
}

export type AdvancedExpressionInputSchema = ScalarExpressionInputSchema | { type: 'step' } | ArrayAdvancedExpressionInputSchema | ObjectAdvancedExpressionInputSchema