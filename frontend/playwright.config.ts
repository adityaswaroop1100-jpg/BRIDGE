import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  timeout: 45_000,
  fullyParallel: false,
  reporter: 'list',
  use: {
    baseURL: process.env.BRIDGE_BASE_URL || 'http://127.0.0.1:5173',
    headless: true,
    channel: process.env.CI ? undefined : 'chrome',
  },
})
