export default {
    name: 'truncate',
    args: {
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