import { runRoutine } from './routine-executor.ts'
import { getRoutines } from './routine-manager.ts'
import { inferTypeAndValidate } from './routine-validator.ts'
import type { ConstantExpression } from './types/Expression.ts'
import type PluginInternal from './types/PluginInternal.ts'

export async function dispatchEvent(unqualifiedEventName: string, senderPlugin: PluginInternal, args: ConstantExpression) {
    const qualifiedEventName = `${senderPlugin.name}:${unqualifiedEventName}`

    console.info(`Dispatching event "${qualifiedEventName}"...`)

    const inputSchema = senderPlugin.events[unqualifiedEventName]

    if (inputSchema == null) throw new Error(`Invalid event: "${qualifiedEventName}"`)

    try {
        inferTypeAndValidate(args, inputSchema, null)
    } catch (err) {
        throw new Error(`Invalid input to event "${qualifiedEventName}"`, { cause: err })
    }

    const routinesToCall = []

    // TODO: add routines from event-routine mapping config

    for (let routine of getRoutines()) {
        if (routine.onEvents != null) {
            for (let event of routine.onEvents) {
                if (event === qualifiedEventName) {
                    routinesToCall.push(routine)
                }
            }
        }
    }

    // call routines

    for (let routine of routinesToCall) {
        try {
            // validated during routine loading
            await runRoutine(routine, args)
        } catch (err) {
            console.error(`Error occured during routine "${routine.name}" on event "${qualifiedEventName}":`, err)
        }
    }
}