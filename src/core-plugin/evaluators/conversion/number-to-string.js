export default {
    name: 'numberToString',
    args: {
        type: 'object',
        properties: {
            value: {
                type: 'number'
            }
        }
    },
    returnType: 'string',
    evaluate: ({ args }) => args.value.toString()
}