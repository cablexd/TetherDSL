export default {
    name: 'test',
    args: {
        type: 'object',
        properties: {
            a: {
                type: 'object',
                properties: {
                    another: {
                        type: 'object',
                        properties: {
                            again: {
                                type: 'number',
                                static: true
                            },
                            diff: {
                                type: 'string'
                            }
                        }
                    }
                }
            },
            b: {
                type: 'integer'
            }
        }
    },
    run: async ({ args }) => {
        console.log('running test action')
    }
}