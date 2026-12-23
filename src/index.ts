import { run } from './test.ts'
import { setupPlugins, stopPlugins } from './plugin-manager.ts'
import { loadRoutines } from './routine-manager.ts'

await setupPlugins()

await loadRoutines()

// await run()

// await stopPlugins()