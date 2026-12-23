export default {
    name: 'message.send',
    inputSchema: {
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