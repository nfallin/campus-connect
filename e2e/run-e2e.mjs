import { randomUUID } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { resolve } from 'node:path'

const databasePath = resolve(tmpdir(), `campus-connect-e2e-${randomUUID()}.db`)
const playwrightCli = resolve('node_modules/@playwright/test/cli.js')
const result = spawnSync(
  process.execPath,
  [playwrightCli, 'test', ...process.argv.slice(2)],
  {
    env: { ...process.env, CAMPUS_CONNECT_E2E_DB: databasePath },
    stdio: 'inherit',
  },
)

for (const path of [databasePath, `${databasePath}-shm`, `${databasePath}-wal`]) {
  rmSync(path, { force: true })
}

if (result.error) {
  throw result.error
}

process.exitCode = result.status ?? 1
