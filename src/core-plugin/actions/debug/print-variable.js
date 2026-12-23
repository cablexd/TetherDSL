export default {
    name: 'printVariable',
    inputSchema: {
        type: 'object',
        properties: {
            variable: {
                type: 'string'
            }
        }
    },
    run: async ({ args, scope }) => {
        const value = scope.getVariable(args.variable)
        console.info(`Variable "${args.variable}":`, value)
    }
}