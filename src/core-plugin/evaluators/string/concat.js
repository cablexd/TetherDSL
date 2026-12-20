export default {
    name: 'concat',
    args: {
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