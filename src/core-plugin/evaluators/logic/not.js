export default {
    name: 'not',
    inputSchema: {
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