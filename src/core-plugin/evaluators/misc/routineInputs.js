export default {
    name: 'routineInputs',
    args: {
        type: 'object',
        properties: {}
    },
    returnType: ({ args, scope }) => {
        return scope.getShared().routineInputSchema
    },
    evaluate: ({ args, scope }) => {
        return scope.getShared().routineInputs
    }
}