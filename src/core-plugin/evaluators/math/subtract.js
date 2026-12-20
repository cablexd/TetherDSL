export default {
    name: 'subtract',
    args: {
        type: 'object',
        properties: {
            a: {
                type: 'number'
            },
            b: {
                type: 'number'
            }
        }
    },
    returnType: 'number',
    evaluate: ({ args }) => args.a - args.b
}