import { loadPlugins, startPlugins } from './plugin-manager.ts'
import { loadRoutines } from './routine-manager.ts'
import config from '../config.json' with { type: 'json' }

function log(message: string, condition: boolean) {
    if (condition) console.info(message)
}

await loadPlugins()

log('', config.debug.pluginLifecycleLogs)

await startPlugins()

log('', config.debug.pluginLifecycleLogs)

await loadRoutines()

log('', config.debug.routineLifecycleLogs)