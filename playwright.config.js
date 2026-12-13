import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.js',
  workers: 1,
  use: {
    baseURL: 'http://127.0.0.1:4180',
    launchOptions: process.env.LOCAL_BROWSER
      ? {
          executablePath: process.env.LOCAL_BROWSER,
          args: ['--disable-dev-shm-usage', '--disable-gpu'],
        }
      : {},
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4180',
    url: 'http://127.0.0.1:4180',
    reuseExistingServer: false,
  },
})
