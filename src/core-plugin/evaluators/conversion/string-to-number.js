export default {
    name: 'stringToNumber',
    inputSchema: {
        type: 'object',
        properties: {
            value: {
                type: 'string'
            }
        }
    },
    returnType: 'number',
    evaluate: ({ args }) => Number.parseFloat(args.value)
}