export default {
    name: 'parallel',
    description: 'Runs multiple subroutines in parallel and waits for each one to finish before proceeding.',
    inputSchema: {
        type: 'object',
        properties: {
            subroutines: {
                type: 'array',
                items: {
                    type: 'array',
                    items: {
                        type: 'step'
                    }
                }
            }
        }
    },
    getSubroutines: ({ args }) => {
        const subroutines = {}

        for (let i = 0; i < args.subroutines.length; i++) {
            subroutines[i] = args.subroutines[i]
        }

        return subroutines
    },
    run: async ({ args, runSubroutine }) => {
        const promises = []

        for (let i = 0; i < args.subroutines.length; i++) {
            promises.push(() => runSubroutine(i))
        }

        await Promise.all(promises)
    }
}