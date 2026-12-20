export default {
    name: 'floor',
    args: {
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