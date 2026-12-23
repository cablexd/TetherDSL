import { runRoutine } from './routine-executor.ts'
import { validateRoutine } from './routine-validator.ts'
import type Routine from './types/Routine.ts'

export async function run() {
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

    await runRoutine(routine, { someText: 'yay' })

    console.info()
}