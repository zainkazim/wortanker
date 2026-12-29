import { defineConfig, devices } from '@playwright/test'
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: 4,
  reporter: 'list',
  use: { baseURL: 'http://127.0.0.1:4173', serviceWorkers: 'block' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
    { name: 'phone-320', use: { viewport: { width: 320, height: 640 }, hasTouch: true, isMobile: true, channel: 'chrome' }, grep: /@phone/ },
    { name: 'iphone', use: { ...devices['iPhone 15'] }, grep: /@webkit/ },
  ],
  webServer: { command: 'npx vite preview --port 4173 --strictPort --host 127.0.0.1', url: 'http://127.0.0.1:4173', reuseExistingServer: false },
})
