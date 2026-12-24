import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import config from '../config.json' with { type: 'json' }
import { dispatchEvent } from './event-dispatcher.ts'
import { assertAction, assertEvaluator, assertPlugin } from './type-checking.ts'
import type Action from './types/Action.ts'
import type Evaluator from './types/Evaluator.ts'
import type PluginInternal from './types/PluginInternal.ts'

const plugins: Record<string, PluginInternal> = {} // name, plugin

function log(message: string) {
    if (config.debug.pluginLifecycleLogs) {
        console.info(message)
    }
}

export async function loadPlugins() {
    log('Loading plugins...')

    for (let pluginPath of config.plugins) {
        log(`Loading plugin "${pluginPath}"...`)

        try {
            const pluginModule = await import(pathToFileURL(path.join(path.resolve(pluginPath), 'index.js')).toString())

            assertPlugin(pluginModule)

            const plugin: PluginInternal = {
                name: pluginModule.NAME,
                configSchema: pluginModule.CONFIG_SCHEMA,
                events: pluginModule.EVENTS,
                config: (config.pluginConfig as any)[pluginModule.NAME],
                actions: {},
                evaluators: {},
                start: pluginModule.start,
                stop: pluginModule.stop,

                path: pluginPath,
                active: false
            }

            if (plugins[plugin.name] != null) throw new Error(`Duplicate plugin name: "${plugin.name}"`)

            plugins[plugin.name] = plugin
            log(`Loaded plugin "${pluginPath}"`)

            log(`Loading actions & evaluators for plugin "${plugin.name}"...`)

            await loadActions(plugin)
            await loadEvaluators(plugin)

            log(`Loaded actions & evaluators for plugin "${plugin.name}"`)
        } catch (err) {
            console.error(`An error occured while trying to load plugin "${pluginPath}":`, err)
        }
    }

    log('Loaded plugins')
}

export async function startPlugins() {
    log('Starting plugins...')

    for (let [pluginName, plugin] of Object.entries(plugins)) {
        log(`Starting plugin "${pluginName}"...`)

        try {
            await plugin.start({
                config: (config.pluginConfig as any)[plugin.name] as any,
                fireEvent: async (eventName, args) => {
                    try {
                        await dispatchEvent(eventName, plugin, args)
                    } catch (err) {
                        console.error(`Unable to dispatch event "${eventName}":`, err)
                    }
                }
            })

            plugin.active = true
            log(`Started plugin "${pluginName}"`)
        } catch (err) {
            console.error(`Unable to start plugin "${pluginName}": ${(err as Error).message}`)
        }
    }

    log('Started plugins')
}

async function getDescendantFilesInDirectory(directory: string) {
    try {
        return await readdir(directory, { recursive: true, withFileTypes: true })
    } catch (err) {
        const code = (err as NodeJS.ErrnoException).code
        if (code !== 'ENOENT' && code !== 'ENOTDIR') throw err
    }

    return []
}

async function loadActions(plugin: PluginInternal) {
    const entries = await getDescendantFilesInDirectory(path.join(plugin.path, 'actions'))

    for (const entry of entries) {
        if (!entry.isFile()) continue

        const filePath = path.join(entry.parentPath, entry.name)

        try {
            const actionModule = await import(pathToFileURL(filePath).href)
            const action = actionModule.default

            assertAction(action)

            if (plugin.actions[action.name] != null) {
                throw new Error(`Duplicate action name: ${action.name}`)
            }

            plugin.actions[action.name] = action
        } catch (err) {
            console.error(`Unable to register action "${filePath}" in plugin "${plugin.name}":`, err)
        }
    }
}

async function loadEvaluators(plugin: PluginInternal) {
    const entries = await getDescendantFilesInDirectory(path.join(plugin.path, 'evaluators'))

    for (const entry of entries) {
        if (!entry.isFile()) continue

        const filePath = path.join(entry.parentPath, entry.name)

        try {
            const evaluatorModule = await import(pathToFileURL(filePath).href)
            const evaluator = evaluatorModule.default

            // returnType shorthand
            if (['boolean', 'integer', 'number', 'string'].includes(evaluator.returnType)) {
                evaluator.returnType = { type: evaluator.returnType }
            }

            assertEvaluator(evaluator)

            if (plugin.evaluators[evaluator.name] != null) {
                throw new Error(`Duplicate evaluator name "${evaluator.name}"`)
            }

            plugin.evaluators[evaluator.name] = evaluator
        } catch (err) {
            console.error(`Unable to register evaluator "${filePath}" in plugin "${plugin.name}":`, err)
        }
    }
}

export async function stopPlugins() {
    log('Stopping plugins...')

    for (let [pluginName, plugin] of Object.entries(plugins)) {
        if (!plugin.active) continue // never started

        log(`Stopping plugin "${pluginName}"...`)

        try {
            const plugin = plugins[pluginName]
            await plugin.stop()
            plugin.active = false
            log(`Stopped plugin "${pluginName}"`)
        } catch (err) {
            console.error(`Unable to stop plugin "${pluginName}": ${(err as Error).message}`)
        }
    }
}

export function getPlugin(name: string): PluginInternal | null {
    const plugin = plugins[name]
    return (plugin != null && plugin.active) ? plugin : null
}

export function getAction(qualifiedActionName: string): { action: Action | null, plugin: PluginInternal | null } {
    const [pluginName, actionName] = qualifiedActionName.split(':')
    const plugin = getPlugin(pluginName)
    const action = plugin?.actions?.[actionName] ?? null
    return { action, plugin }
}

export function getEvaluator(qualifiedEvaluatorName: string): { evaluator: Evaluator | null, plugin: PluginInternal | null } {
    const [pluginName, evaluatorName] = qualifiedEvaluatorName.split(':')
    const plugin = getPlugin(pluginName)
    const evaluator = plugin?.evaluators?.[evaluatorName] ?? null
    return { evaluator, plugin }
}