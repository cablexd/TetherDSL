export default {
    name: 'numberToString',
    inputSchema: {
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