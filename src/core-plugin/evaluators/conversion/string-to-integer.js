export default {
    name: 'stringToInteger',
    inputSchema: {
        type: 'object',
        properties: {
            value: {
                type: 'string'
            }
        }
    },
    returnType: 'integer',
    evaluate: ({ args }) => Number.parseInt(args.value)
}