export default {
    name: 'wait',
    inputSchema: {
        type: 'object',
        properties: {
            ms: {
                type: 'integer'
            },
            seconds: {
                type: 'number'
            }
        },
        optional: ['ms', 'seconds']
    },
    validateArgs: ({ args }) => {
        if ((args.seconds == null) === (args.ms == null)) {
            throw new Error('Exactly one of "seconds" or "ms" must be specified')
        }
    },
    run: async ({ args }) => {
        const durationMs = (args.seconds == null) ? args.ms : args.seconds * 1000
        await new Promise(r => setTimeout(r, durationMs))
    }
}