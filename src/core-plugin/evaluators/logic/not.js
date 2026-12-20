export default {
    name: 'not',
    args: {
        type: 'object',
        properties: {
            value: {
                type: 'boolean'
            }
        }
    },
    returnType: 'boolean',
    evaluate: ({ args }) => !args.value
}