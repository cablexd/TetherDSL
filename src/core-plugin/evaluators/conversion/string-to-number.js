export default {
    name: 'stringToNumber',
    args: {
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