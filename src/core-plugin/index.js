export const NAME = 'core'

export const CONFIG_SCHEMA = {}

export const ENV = {}

export const EVENTS = {
    'test': {
        type: 'object',
        properties: {
            someText: {
                type: 'string'
            }
        }
    }
}

export async function start({ config, fireEvent }) {
    setInterval(() => {
        fireEvent('test', {
            someText: 'is this working'
        })
    }, 10 * 1000)
}

export async function stop() { }