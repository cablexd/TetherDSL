export default {
    name: 'floor',
    inputSchema: {
        type: 'object',
        properties: {
            value: {
                type: 'number'
            }
        }
    },
    returnType: 'integer',
    evaluate: ({ args }) => Math.floor(args)
}