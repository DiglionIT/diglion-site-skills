import { defineConfig, devices } from '@playwright/test';

const web = process.env['JORNADAS_WEB'] ?? 'http://127.0.0.1:3200';

export default defineConfig({
  testDir: './e2e',
  testMatch: 'jornadas.spec.ts',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  use: { baseURL: web, trace: 'retain-on-failure' },
  projects: [
    {
      name: 'computador',
      use: {
        ...devices['Desktop Chrome'],
        channel: 'chrome',
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: 'celular',
      use: { ...devices['Pixel 7'], channel: 'chrome', viewport: { width: 375, height: 812 } },
    },
  ],
});
