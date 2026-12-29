/** Runs a command against the Firestore emulator, using .tools/jre when the system Java is too old. */
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import { delimiter, resolve } from 'node:path'

const env = { ...process.env }
const local = resolve('.tools/jre')
if (existsSync(local)) {
  env.JAVA_HOME = resolve(local, readdirSync(local)[0]!)
  const key = Object.keys(env).find((k) => k.toLowerCase() === 'path') ?? 'PATH'
  env[key] = resolve(env.JAVA_HOME, 'bin') + delimiter + env[key]
}
const command = process.argv.slice(2).join(' ')
const cli = resolve('node_modules/firebase-tools/lib/bin/firebase.js')
const r = spawnSync(process.execPath, [cli, 'emulators:exec', '--only', 'firestore', '--project', 'demo-wortanker', command], { stdio: 'inherit', env })
process.exit(r.status ?? 1)
