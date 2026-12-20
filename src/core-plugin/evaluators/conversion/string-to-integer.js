export default {
    name: 'stringToInteger',
    args: {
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