export const NAME = 'core'

export const CONFIG = {}

export const EVENTS = {
    'test': {
        type: 'object',
        properties: {
            a: {
                type: 'string'
            }
        }
    }
}

export async function start({ config, env, fireEvent }) {
    setInterval(() => {
        fireEvent('test', {
            a: 'is this working'
        })
    }, 3000)

}

export async function stop() { }