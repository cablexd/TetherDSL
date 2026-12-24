export default {
    name: 'select',
    inputSchema: {
        type: 'object',
        properties: {
            path: {
                type: 'string',
                static: true
            },
            value: {
                type: 'any'
            }
        }
    },
    returnType: ({ args, getType }) => {
        const { path, value } = args

        const pathParts = parsePath(path)
        let currentType = getType(value)

        try {
            for (let pathPart of pathParts) {
                if (typeof pathPart === 'string') {
                    // object property

                    if (currentType.type !== 'object') throw new Error(`Tried to access property "${pathPart}" on non-object value`)
                    if (!(pathPart in currentType.properties)) throw new Error(`Tried to access property "${pathPart}" on object value that does not contain that property`)

                    currentType = currentType.properties[pathPart]
                } else {
                    // integer: array index

                    if (currentType.type !== 'array') throw new Error(`Tried to access index "${pathPart}" on non-array value`)

                    currentType = currentType.items
                }
            }
        } catch (err) {
            throw new Error(`Invalid path: ${err.message}`)
        }

        return currentType
    },
    evaluate: ({ args }) => {
        const { path, value } = args

        const pathParts = parsePath(path)
        let currentValue = value

        try {
            for (let pathPart of pathParts) {
                if (typeof pathPart === 'string') {
                    // object property

                    currentValue = currentValue[pathPart]
                } else {
                    // integer: array index

                    if (pathPart >= currentValue.length) throw new Error(`Tried to access index "${pathPart}" on array value but it is out of bounds`)

                    currentValue = currentValue[pathPart]
                }
            }
        } catch (err) {
            throw new Error(`Invalid path: ${err.message}`)
        }

        return currentValue
    }
}

function parsePath(path) {
    if (path === '' || !/^(?:[a-zA-Z][a-zA-Z0-9]*)?(?:\.[a-zA-Z][a-zA-Z0-9]*|\[\d+\])*$/.test(path)) throw new Error(`Malformed path: "${path}"`)
    return [...path.matchAll(/([^.[\]]+)|\[(\d+)\]/g)].map(([, key, idx]) => idx !== undefined ? Number(idx) : key)
}