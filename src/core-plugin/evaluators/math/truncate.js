export default {
    name: 'truncate',
    inputSchema: {
        type: 'object',
        properties: {
            value: {
                type: 'number'
            }
        }
    },
    returnType: 'integer',
    evaluate: ({ args }) => Math.trunc(args)
}