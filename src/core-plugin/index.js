export const NAME = 'core'

export const CONFIG_SCHEMA = {}
export const ENV_KEYS = []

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

export async function start({ config, env, fireEvent }) {
    setInterval(() => {
        fireEvent('test', {
            someText: 'is this working'
        })
    }, 3000)

}

export async function stop() { }