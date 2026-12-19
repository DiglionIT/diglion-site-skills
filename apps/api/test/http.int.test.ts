import { Writable } from 'node:stream';
import type { FastifyInstance } from 'fastify';
import { afterEach, describe, expect, it } from 'vitest';
import { buildApp, type AppDeps } from '../src/app.js';
import { createLogger } from '../src/infrastructure/logger/create-logger.js';
import { Forbidden } from '../src/shared/errors/index.js';

const apps: FastifyInstance[] = [];

function logSink(): { stream: Writable; text: () => string } {
  const chunks: string[] = [];
  const stream = new Writable({
    write(chunk: Buffer, _encoding, callback) {
      chunks.push(chunk.toString());
      callback();
    },
  });
  return { stream, text: () => chunks.join('') };
}

async function criarApp(
  overrides: Partial<AppDeps> = {},
  sink = logSink(),
): Promise<FastifyInstance> {
  const app = await buildApp({
    logger: createLogger({ LOG_LEVEL: 'info' }, sink.stream),
    trustProxy: false,
    rateLimit: { max: 100, windowMs: 60_000 },
    ...overrides,
  });
  apps.push(app);
  return app;
}

afterEach(async () => {
  await Promise.all(apps.splice(0).map((app) => app.close()));
});

describe('GET /health', () => {
  it('responde 200 com o status ok e o cabeçalho de rastreio', async () => {
    const app = await criarApp();
    const response = await app.inject({ method: 'GET', url: '/health' });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ status: 'ok' });
    expect(response.headers['x-request-id']).toMatch(/^[0-9a-f-]{36}$/);
    expect(response.headers['x-content-type-options']).toBe('nosniff');
  });
});

describe('erros', () => {
  it('devolve problem+json sem a pilha de chamadas para erro desconhecido', async () => {
    const app = await criarApp();
    app.get('/explode', async () => {
      throw new Error('falha interna com segredo');
    });
    const response = await app.inject({ method: 'GET', url: '/explode' });
    expect(response.statusCode).toBe(500);
    expect(response.headers['content-type']).toContain('application/problem+json');
    const body = response.json<Record<string, unknown>>();
    expect(body).toMatchObject({ status: 500, code: 'internal', title: 'Erro interno' });
    expect(body['requestId']).toBe(response.headers['x-request-id']);
    expect(response.body).not.toMatch(/segredo|stack| at /);
  });

  it('devolve o erro do catálogo com o próprio status e código', async () => {
    const app = await criarApp();
    app.get('/proibido', async () => {
      throw new Forbidden();
    });
    const response = await app.inject({ method: 'GET', url: '/proibido' });
    expect(response.statusCode).toBe(403);
    expect(response.json()).toMatchObject({ code: 'forbidden', instance: '/proibido' });
  });

  it('responde 404 em problem+json para rota inexistente', async () => {
    const app = await criarApp();
    const response = await app.inject({ method: 'GET', url: '/nao-existe' });
    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ code: 'not_found', instance: '/nao-existe' });
  });

  it('responde 422 para JSON malformado sem ecoar o corpo', async () => {
    const app = await criarApp();
    app.post('/eco', async (request) => request.body);
    const response = await app.inject({
      method: 'POST',
      url: '/eco',
      headers: { 'content-type': 'application/json' },
      payload: '{"senha": segredo',
    });
    expect(response.statusCode).toBe(422);
    expect(response.json()).toMatchObject({ code: 'validation.failed' });
    expect(response.body).not.toContain('segredo');
  });

  it('responde 422 para corpo acima do limite', async () => {
    const app = await criarApp();
    app.post('/eco', async (request) => request.body);
    const response = await app.inject({
      method: 'POST',
      url: '/eco',
      headers: { 'content-type': 'application/json' },
      payload: JSON.stringify({ texto: 'a'.repeat(70_000) }),
    });
    expect(response.statusCode).toBe(422);
    expect(response.json()).toMatchObject({ code: 'validation.failed' });
  });
});

describe('limite de chamadas', () => {
  it('responde 429 com o tempo de espera ao passar do limite, em qualquer rota', async () => {
    const app = await criarApp({ rateLimit: { max: 2, windowMs: 60_000 } });
    expect((await app.inject({ method: 'GET', url: '/health' })).statusCode).toBe(200);
    expect((await app.inject({ method: 'GET', url: '/nao-existe' })).statusCode).toBe(404);
    const limited = await app.inject({ method: 'GET', url: '/health' });
    expect(limited.statusCode).toBe(429);
    expect(limited.headers['content-type']).toContain('application/problem+json');
    expect(limited.json()).toMatchObject({ status: 429, code: 'rate_limit.exceeded' });
    expect(Number(limited.headers['retry-after'])).toBeGreaterThan(0);
  });

  it('conta por endereço: outro IP não é afetado', async () => {
    const app = await criarApp({ trustProxy: true, rateLimit: { max: 1, windowMs: 60_000 } });
    const get = (ip: string) =>
      app.inject({ method: 'GET', url: '/health', headers: { 'x-forwarded-for': ip } });
    expect((await get('203.0.113.1')).statusCode).toBe(200);
    expect((await get('203.0.113.1')).statusCode).toBe(429);
    expect((await get('203.0.113.2')).statusCode).toBe(200);
  });
});

describe('log', () => {
  it('registra uma linha por requisição sem a query string e sem segredos', async () => {
    const sink = logSink();
    const app = await criarApp({}, sink);
    app.get('/busca', async () => ({ ok: true }));
    await app.inject({
      method: 'GET',
      url: '/busca?q=email@privado.com',
      headers: { authorization: 'Bearer token-secreto' },
    });
    const text = sink.text();
    expect(text).toContain('request.completed');
    expect(text).not.toContain('email@privado.com');
    expect(text).not.toContain('token-secreto');
  });
});
