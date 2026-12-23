export const NAME = 'core'

export const CONFIG_SCHEMA = {}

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
    console.log(config)
    setInterval(() => {
        fireEvent('test', {
            someText: 'is this working'
        })
    }, 3000)

}

export async function stop() { }