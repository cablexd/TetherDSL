export default {
    name: 'lowerCamelCase.with.periods',
    args: {
        type: 'object',
        properties: {
            someArg: {
                type: 'array',
                items: {
                    type: 'integer'
                }
            },
            toRun: {
                type: 'array',
                items: {
                    type: 'step'
                }
            }
        }
    },
    run: async ({ args, config, env, runSubroutine }) => {
        return {
            someKey: 'some value' // can be assigned to variables
        }
    }
}