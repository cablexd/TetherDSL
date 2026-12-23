export default {
    name: 'or',
    manualArgEvaluation: true,
    inputSchema: {
        type: 'object',
        properties: {
            values: {
                type: 'array',
                items: {
                    type: 'boolean'
                }
            }
        }
    },
    returnType: 'boolean',
    evaluate: async ({ args, evaluate }) => {
        const { values } = args

        for (let expression of values) {
            const value = await evaluate(expression)

            if (value) {
                return true
            }
        }

        return false
    }
}