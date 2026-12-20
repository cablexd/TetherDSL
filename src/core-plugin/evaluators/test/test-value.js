export default {
    name: 'testValue',
    args: {
        type: 'object',
        properties: {}
    },
    returnType: 'string',
    evaluate: ({ args }) => {
        return 'yay'
    }
}