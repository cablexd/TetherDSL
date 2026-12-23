import { loadPlugins, startPlugins, stopPlugins } from './plugin-manager.ts'
import { runRoutine } from './routine-executor.ts'
import { validateRoutine } from './routine-validator.ts'
import type Routine from './types/Routine.ts'

await loadPlugins()
await startPlugins()

const routine: Routine = {
    name: 'test',
    inputSchema: {
        type: 'object',
        properties: {
            someText: {
                type: 'string'
            }
        }
    },
    steps: [
        {
            action: 'core:message.send',
            args: {
                content: {
                    type: 'core:select',
                    path: 'someText',
                    value: {
                        type: 'core:routineInput'
                    }
                }
            }
        }
    ]
}

console.info('\nValidating routine\n')

validateRoutine(routine)

console.info('\nRunning routine\n')

await runRoutine(routine, { a: 'yay' })

console.info('\nStopping plugins\n')

await stopPlugins()