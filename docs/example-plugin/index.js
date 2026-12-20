export const NAME = 'examplePlugin' // lowerCamelCase

export const CONFIG = {
    someKey: {
        description: 'Description of the config value',
        defaultValue: 'Initial value that is first set into config.json, and value used if the config key is not set'
    }
}

export const EVENTS = [
    'aThing.create',
    'aThing.delete'
]

export async function start({ config, env, fireEvent }) {
    // on process start
    // validate config and environment variables
    // can throw error to signify that plugin could not start successfully

    setInterval(() => {
        // event firing demonstration
        fireEvent('aThing.create', { someEventValue: 'a value' })
    }, 1000)
}

export async function stop() {
    // on process end
}