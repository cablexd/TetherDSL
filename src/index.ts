import { loadPlugins, startPlugins, stopPlugins } from './plugin-manager.ts'
import { runRoutine } from './routine-executor.ts'
import { validateRoutine } from './routine-validator.ts'
import type { Routine } from './types/Routine.ts'

await loadPlugins()
await startPlugins()

const routine: Routine = {
    args: {
        type: 'object',
        properties: {}
    },
    steps: [
        {
            action: 'discord:message.send',
            args: {
                content: {
                    type: 'core:testValue'
                }
            }
        }
    ]
}

console.info('\nValidating routine\n')

validateRoutine(routine)

console.info('\nRunning routine\n')

await runRoutine(routine)

console.info('\nStopping plugins\n')

await stopPlugins()