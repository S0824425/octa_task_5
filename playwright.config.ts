import { defineConfig, devices } from '@playwright/test'

const PORT = Number(process.env.E2E_PORT ?? 3200)
const BASE_URL = `http://localhost:${PORT}`

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [['list']],
  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    locale: 'ru-RU'
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'node tests/e2e/prepare-db.mjs && node node_modules/nuxt/bin/nuxt.mjs dev --port 3200 --host 127.0.0.1',
    url: `${BASE_URL}/login`,
    reuseExistingServer: false,
    timeout: 180_000,
    env: {
      PGHOST: 'localhost',
      PGPORT: '5432',
      PGUSER: 'workflow',
      PGPASSWORD: process.env.PGPASSWORD ?? 'super',
      PGDATABASE: 'workflow_test',
      NUXT_IGNORE_LOCK: '1'
    }
  }
})

