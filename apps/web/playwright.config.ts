import { defineConfig } from '@playwright/test';

// Boots both services so the smoke test exercises the real api -> web wiring.
export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  use: { baseURL: 'http://localhost:4200' },
  webServer: [
    {
      command: 'pnpm --filter api dev',
      port: 3000,
      timeout: 120_000,
      reuseExistingServer: !process.env.CI,
    },
    {
      command: 'pnpm --filter web dev',
      port: 4200,
      timeout: 120_000,
      reuseExistingServer: !process.env.CI,
    },
  ],
});
