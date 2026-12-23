export default {
    name: 'get',
    inputSchema: {
        type: 'object',
        properties: {
            variable: {
                type: 'string',
                static: true
            }
        }
    },
    returnType: ({ args, scope }) => {
        const { variable } = args

        const variableType = scope.getVariableType(variable)

        if (variableType == null) {
            throw new Error(`Variable "${variable}" has not been declared in the current scope`)
        }

        return variableType
    },
    evaluate: ({ args, scope }) => {
        return scope.getVariable(args.variable)
    }
}