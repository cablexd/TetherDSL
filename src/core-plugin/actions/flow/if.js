export default {
    name: 'if',
    manualArgEvaluation: true,
    inputSchema: {
        type: 'object',
        properties: {
            branches: {
                type: 'array',
                items: {
                    type: 'object',
                    properties: {
                        condition: {
                            type: 'boolean'
                        },
                        subroutine: {
                            type: 'array',
                            items: {
                                type: 'step'
                            }
                        }
                    },
                    optional: ['condition']
                }
            }
        }
    },
    getSubroutines: ({ args }) => {
        const subroutines = {}

        for (let i = 0; i < args.branches.length; i++) {
            subroutines[i] = args.branches[i].subroutine
        }

        return subroutines
    },
    run: async ({ args, evaluate, runSubroutine }) => {
        for (let i = 0; i < args.branches.length; i++) {
            const branch = args.branches[i]
            const condition = (branch.condition == null) ? true : await evaluate(branch.condition)

            if (condition) {
                await runSubroutine(i) // run branch
                break
            }
        }
    }
}