export default {
    name: 'async',
    description: 'Runs a subroutine in parallel to the current subroutine.',
    inputSchema: {
        type: 'object',
        properties: {
            subroutine: {
                type: 'array',
                items: {
                    type: 'step'
                }
            }
        }
    },
    getSubroutines: ({ args }) => {
        return { 'subroutine': args.subroutine }
    },
    run: ({ runSubroutine }) => {
        runSubroutine('subroutine')
    }
}