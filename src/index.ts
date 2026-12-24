import { loadPlugins, startPlugins } from './plugin-manager.ts'
import { loadRoutines } from './routine-manager.ts'
import config from '../config.json' with { type: 'json' }

function log(message: string) {
    if (config.debug.pluginLifecycleLogs) {
        console.info(message)
    }
}

await loadPlugins()

log('')

await startPlugins()

log('')

await loadRoutines()

log('')