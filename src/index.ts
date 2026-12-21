import { loadPlugins, startPlugins, stopPlugins } from './plugin-manager.ts'
import { runRoutine } from './routine-executor.ts'
import { validateRoutine } from './routine-validator.ts'
import type { Routine } from './types/Routine.ts'

await loadPlugins()
await startPlugins()

const routine: Routine = {
    name: 'test',
    inputs: {
        type: 'object',
        properties: {}
    },
    steps: [
        {
            action: 'core:set',
            args: {
                variable: 'test',
                value: {
                    type: 'core:select',
                    path: '[1]',
                    value: [[''], [], []]
                }
            }
        },
        {
            action: 'core:message.send',
            args: {
                content: {
                    type: 'core:concat',
                    values: {
                        type: 'core:get',
                        variable: 'test'
                    }
                }
            }
        }
    ]
}

console.info('\nValidating routine\n')

validateRoutine(routine)

console.info('\nRunning routine\n')

await runRoutine(routine, { someText: 'yay' })

console.info('\nStopping plugins\n')

await stopPlugins()