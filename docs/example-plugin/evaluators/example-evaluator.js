const a = [
    {
        action: 'someAction',
        with: {
            anArg: {
                type: 'someexpression',
                someArg: [
                    {
                    }
                ]
            }
        }
    }
]

export default {
    name: 'lowerCamelCase.with.periods',
    args: {
        someArg: {
            type: 'integer'
        },
        anotherValue: {
            type: 'number'
        }
    },
    returnType: 'string',
    run: async ({ args, config, env }) => {
        return 'some value'
    }
}