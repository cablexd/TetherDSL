export default {
    name: 'concat',
    inputSchema: {
        type: 'object',
        properties: {
            values: {
                type: 'array',
                items: {
                    type: 'string'
                }
            }
        }
    },
    returnType: 'string',
    evaluate: ({ args }) => args.values.reduce((prev, curr) => prev + curr, '')
}