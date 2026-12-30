import { defineConfig } from '@playwright/test';

const PORT = 4173;

/** Runs against the exported site, so run "npm run build:web" first. */
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 120_000,
  fullyParallel: true,
  forbidOnly: true,
  retries: 0,
  reporter: 'list',
  use: { baseURL: `http://localhost:${PORT}`, timezoneId: 'America/New_York' },
  projects: [
    { name: 'phone 430x932', use: { viewport: { width: 430, height: 932 }, hasTouch: true } },
    { name: 'desktop 1280x800', use: { viewport: { width: 1280, height: 800 } } },
  ],
  webServer: { command: 'node tests/e2e/serve.mjs', port: PORT, reuseExistingServer: false },
});
