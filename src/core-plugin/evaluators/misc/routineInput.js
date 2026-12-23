export default {
    name: 'routineInput',
    inputSchema: {
        type: 'object',
        properties: {}
    },
    returnType: ({ args, scope }) => {
        return scope.getShared().routineInputSchema
    },
    evaluate: ({ args, scope }) => {
        return scope.getShared().routineInput
    }
}