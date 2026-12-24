import { defineConfig, devices } from '@playwright/test';

const apiUrl = process.env.E2E_API_URL ?? 'http://127.0.0.1:3001';
const webUrl = process.env.E2E_WEB_URL ?? 'http://127.0.0.1:5173';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: webUrl,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: [
    {
      command:
        'npm run db:setup -w @cadence/api && npm run build -w @cadence/shared && npx tsx apps/api/src/index.ts',
      url: `${apiUrl}/api/health`,
      reuseExistingServer: false,
      timeout: 120_000,
      env: {
        ...process.env,
        NODE_ENV: 'test',
        PORT: '3001',
        HOST: '127.0.0.1',
        DATABASE_URL: 'file:./e2e.db',
        JWT_SECRET: 'e2e-secret-not-for-production',
        CORS_ORIGIN: webUrl,
        SEED_ON_START: 'true',
      },
    },
    {
      command: 'npm run dev -w @cadence/web -- --host 127.0.0.1 --port 5173',
      url: webUrl,
      reuseExistingServer: false,
      timeout: 120_000,
      env: {
        ...process.env,
        VITE_API_URL: apiUrl,
      },
    },
  ],
});
