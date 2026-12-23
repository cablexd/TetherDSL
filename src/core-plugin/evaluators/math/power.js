export default {
    name: 'power',
    inputSchema: {
        type: 'object',
        properties: {
            base: {
                type: 'number'
            },
            exponent: {
                type: 'number'
            }
        }
    },
    returnType: ({ args, getType }) => {
        const type = (getType(args.base).type === 'integer' && getType(args.exponent).type === 'integer') ? 'integer' : 'number'
        return { type }
    },
    evaluate: ({ args }) => args.base ** args.exponent
}