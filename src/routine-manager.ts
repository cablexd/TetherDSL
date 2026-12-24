import { mkdir, readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import config from '../config.json' with { type: 'json' }
import { validateRoutine } from './routine-validator.ts'
import { assertRoutine } from './type-checking.ts'
import type Routine from './types/Routine.ts'

const routines: Record<string, Routine> = {} // name, plugin

function log(message: string) {
    if (config.debug.routineLifecycleLogs) {
        console.info(message)
    }
}

export async function loadRoutines() {
    log('Loading routines...')

    await mkdir('routines', { recursive: true })
    const entries = await readdir('routines', { recursive: true, withFileTypes: true })

    for (const entry of entries) {
        if (!entry.isFile()) continue

        const filePath = path.join(entry.parentPath, entry.name)

        log(`Loading routine "${filePath}"`)

        try {
            const raw = await readFile(filePath, 'utf8')
            const routine = JSON.parse(raw)

            assertRoutine(routine)

            try {
                validateRoutine(routine)
            } catch (err) {
                throw new Error('Invalid steps', { cause: err })
            }

            if (routines[routine.name] != null) throw new Error(`Duplicate routine name: "${routine.name}"`)

            routines[routine.name] = routine
            log(`Loaded routine "${filePath}"`)
        } catch (err) {
            console.error(`Unable to load routine "${filePath}":`, err)
        }
    }

    log('Loaded routines')
}

export function getRoutines(): Routine[] {
    return Object.values(routines)
}

export function getRoutine(name: string): Routine | null {
    return routines[name]
}