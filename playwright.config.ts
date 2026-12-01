import { resolve } from 'node:path'
import { defineConfig, devices } from '@playwright/test'

const frontendDirectory = resolve('frontend')
const backendDirectory = resolve('backend')
const baseURL = 'http://127.0.0.1:5174'
const apiAddress = '127.0.0.1:8081'
const databasePath = process.env.CAMPUS_CONNECT_E2E_DB
if (!databasePath) {
  throw new Error('Run end-to-end tests with "npm run test:e2e" to create an isolated database.')
}

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.spec.ts',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: [
    {
      command: 'go run .',
      cwd: backendDirectory,
      url: `http://${apiAddress}/event-interests`,
      env: {
        CAMPUS_CONNECT_ADDR: apiAddress,
        CAMPUS_CONNECT_DB_PATH: databasePath,
      },
      reuseExistingServer: false,
      timeout: 120_000,
    },
    {
      command: 'npm run dev -- --host 127.0.0.1 --port 5174 --strictPort',
      cwd: frontendDirectory,
      url: baseURL,
      env: {
        CAMPUS_CONNECT_API_TARGET: `http://${apiAddress}`,
      },
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
})
