import { defineConfig } from '@playwright/test'

const origin = process.env.TEST_ORIGIN

export default defineConfig({
  projects: [
    { name: 'http', testDir: './tests/e2e/http' },
    { name: 'browser', testDir: './tests/e2e/browser' },
  ],
  use: { baseURL: origin ?? 'http://127.0.0.1:4320' },
  webServer: origin
    ? undefined
    : {
        command: 'pnpm start',
        env: { HOST: '127.0.0.1', PORT: '4320' },
        url: 'http://127.0.0.1:4320/healthz',
      },
})
