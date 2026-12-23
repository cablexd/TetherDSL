export default {
    name: 'set',
    manualArgEvaluation: true,
    inputSchema: {
        type: 'object',
        properties: {
            value: {
                type: 'any'
            },
            variable: {
                type: 'string',
                static: true
            }
        }
    },
    onValidate: ({ args, getType, scope }) => {
        const valueType = getType(args.value, scope)
        scope.setVariableType(args.variable, valueType)
    },
    run: async ({ args, evaluate, scope }) => {
        const { variable } = args // static value (not evaluated)
        const value = await evaluate(args.value)
        scope.setVariable(variable, value)
    }
}