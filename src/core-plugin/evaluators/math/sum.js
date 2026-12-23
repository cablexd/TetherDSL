export default {
    name: 'sum',
    inputSchema: {
        type: 'object',
        properties: {
            values: {
                type: 'array',
                items: {
                    type: 'number'
                }
            }
        }
    },
    returnType: ({ args, getType }) => {
        return getType(args.base).items
    },
    evaluate: ({ args }) => args.values.reduce((acc, cur) => acc + cur, 0)
}