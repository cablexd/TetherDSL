export default {
    name: 'message.send',
    args: {
        type: 'object',
        properties: {
            content: {
                type: 'string'
            }
        }
    },
    run: async ({ args }) => {
        console.info(`Message: "${args.content}"`)
    }
}