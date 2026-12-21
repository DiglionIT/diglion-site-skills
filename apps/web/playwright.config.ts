import { fileURLToPath } from 'node:url';
import { defineConfig, devices } from '@playwright/test';

const reutilizar = process.env['E2E_REUTILIZAR'] === '1';
const PORTA_DA_API = 4010;
const PORTA_DA_WEB = 3100;
const PORTA_DA_API_SEM_COMUNIDADE = 4011;
const PORTA_DA_WEB_SEM_COMUNIDADE = 3101;
const catalogoDeTeste = fileURLToPath(new URL('./e2e/fixtures/catalogo', import.meta.url));
const catalogoSemComunidade = fileURLToPath(
  new URL('./e2e/fixtures/catalogo-sem-comunidade', import.meta.url),
);
const pastaDaApi = fileURLToPath(new URL('../api', import.meta.url));

export default defineConfig({
  testDir: './e2e',
  testIgnore: 'jornadas.spec.ts',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: `http://127.0.0.1:${PORTA_DA_WEB}`,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'computador', use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
    { name: 'celular', use: { ...devices['Pixel 7'], channel: 'chrome' } },
  ],
  webServer: [
    {
      command: 'node --import tsx src/server.ts',
      cwd: pastaDaApi,
      url: `http://127.0.0.1:${PORTA_DA_API}/health`,
      env: {
        NODE_ENV: 'test',
        PORT: String(PORTA_DA_API),
        LOG_LEVEL: 'warn',
        CONTEUDO_DIR: catalogoDeTeste,
        RATE_LIMIT_MAX: '100000',
      },
      reuseExistingServer: reutilizar,
      timeout: 60_000,
    },
    {
      command: `npx next build && npx next start --port ${PORTA_DA_WEB}`,
      url: `http://127.0.0.1:${PORTA_DA_WEB}`,
      env: {
        API_BASE_URL: `http://127.0.0.1:${PORTA_DA_API}`,
        SITE_URL: 'http://localhost:3100',
        NEXT_TELEMETRY_DISABLED: '1',
      },
      reuseExistingServer: reutilizar,
      timeout: 240_000,
    },
    {
      command: 'node --import tsx src/server.ts',
      cwd: pastaDaApi,
      url: `http://127.0.0.1:${PORTA_DA_API_SEM_COMUNIDADE}/health`,
      env: {
        NODE_ENV: 'test',
        PORT: String(PORTA_DA_API_SEM_COMUNIDADE),
        LOG_LEVEL: 'warn',
        CONTEUDO_DIR: catalogoSemComunidade,
        RATE_LIMIT_MAX: '100000',
      },
      reuseExistingServer: reutilizar,
      timeout: 60_000,
    },
    {
      command: `npx next start --port ${PORTA_DA_WEB_SEM_COMUNIDADE}`,
      url: `http://127.0.0.1:${PORTA_DA_WEB_SEM_COMUNIDADE}`,
      env: {
        API_BASE_URL: `http://127.0.0.1:${PORTA_DA_API_SEM_COMUNIDADE}`,
        SITE_URL: 'http://localhost:3101',
        NEXT_TELEMETRY_DISABLED: '1',
      },
      reuseExistingServer: reutilizar,
      timeout: 60_000,
    },
  ],
});
