export default {
    name: 'root',
    args: {
        type: 'object',
        properties: {
            value: {
                type: 'number'
            },
            degree: {
                type: 'number',
                default: 2
            }
        }
    },
    returnType: 'number',
    evaluate: ({ args }) => value ** (1 / args.degree)
}