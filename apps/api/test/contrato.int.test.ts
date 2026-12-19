import { Writable } from 'node:stream';
import type { FastifyInstance } from 'fastify';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';
import type { RegisteredRoute } from '../src/http/types.js';
import { createLogger } from '../src/infrastructure/logger/create-logger.js';
import { loadContract, routeKey, toOpenApiPath, type Contract } from './support/contract.js';

const IMPLEMENTADAS = ['getHealth'] as const;

const PENDENTES: Readonly<Record<string, readonly string[]>> = {
  'T12 (rotas de leitura)': [
    'listarCategorias',
    'buscarItens',
    'detalharItem',
    'listarKits',
    'abrirKit',
    'recomendar',
    'lerSite',
  ],
  'T13 (catálogo para a IA ler)': ['lerLlmsTxt', 'lerCatalogoJson'],
  'T24 (endereço do conector)': ['conectarMcp'],
  'T27 (inscrição no e-mail)': ['inscreverEmail'],
};
const IDS_PENDENTES = Object.values(PENDENTES).flat();

const contract: Contract = loadContract();

function registradasForaDoContrato(
  routes: readonly RegisteredRoute[],
  operations: Contract['operations'],
): string[] {
  const known = new Set(operations.map((op) => routeKey(op.method, op.path)));
  return routes
    .map((route) => routeKey(route.method, toOpenApiPath(route.url)))
    .filter((key) => !known.has(key));
}

function operacoesSemRota(
  routes: readonly RegisteredRoute[],
  operations: Contract['operations'],
  ids: readonly string[],
): string[] {
  const registered = new Set(routes.map((r) => routeKey(r.method, toOpenApiPath(r.url))));
  return operations
    .filter((op) => ids.includes(op.operationId))
    .filter((op) => !registered.has(routeKey(op.method, op.path)))
    .map((op) => op.operationId);
}

describe('conformidade: detecta divergências (meta-testes)', () => {
  const route = (method: string, url: string): RegisteredRoute => ({ method, url });

  it('aponta a rota registrada que não está no contrato', () => {
    expect(
      registradasForaDoContrato(
        [route('GET', '/health'), route('GET', '/v1/nao-contratada'), route('DELETE', '/health')],
        contract.operations,
      ),
    ).toEqual(['GET /v1/nao-contratada', 'DELETE /health']);
  });

  it('casa o parâmetro do Fastify (:id) com o do contrato ({id})', () => {
    expect(registradasForaDoContrato([route('GET', '/v1/itens/:id')], contract.operations)).toEqual(
      [],
    );
  });

  it('aponta a operação implementada sem rota', () => {
    expect(
      operacoesSemRota([route('GET', '/health')], contract.operations, ['getHealth', 'lerSite']),
    ).toEqual(['lerSite']);
  });

  it('recusa corpo fora do schema, status não declarado e content-type errado', () => {
    const base = {
      operationId: 'getHealth',
      headers: { 'content-type': 'application/json; charset=utf-8' },
    };
    expect(
      contract.validateResponse({ ...base, status: 200, body: JSON.stringify({ status: 'ok' }) }),
    ).toEqual([]);
    expect(
      contract.validateResponse({
        ...base,
        status: 200,
        body: JSON.stringify({ status: 'ok', extra: 1 }),
      }),
    ).not.toEqual([]);
    expect(
      contract.validateResponse({
        ...base,
        status: 200,
        body: JSON.stringify({ status: 'talvez' }),
      }),
    ).not.toEqual([]);
    expect(contract.validateResponse({ ...base, status: 418, body: '{}' })[0]).toContain(
      'não está declarado',
    );
    expect(
      contract.validateResponse({
        operationId: 'getHealth',
        status: 200,
        body: '{"status":"ok"}',
        headers: { 'content-type': 'text/html' },
      }),
    ).not.toEqual([]);
  });

  it('exige o cabeçalho retry-after no 429', () => {
    const problem = JSON.stringify({
      type: '/errors/rate_limit.exceeded',
      title: 't',
      status: 429,
      code: 'rate_limit.exceeded',
      requestId: 'r',
    });
    const headers = { 'content-type': 'application/problem+json; charset=utf-8' };
    expect(
      contract.validateResponse({
        operationId: 'getHealth',
        status: 429,
        body: problem,
        headers,
      })[0],
    ).toContain('retry-after');
    expect(
      contract.validateResponse({
        operationId: 'getHealth',
        status: 429,
        body: problem,
        headers: { ...headers, 'retry-after': '30' },
      }),
    ).toEqual([]);
  });
});

describe('contrato e rotas registradas', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = await buildApp({
      logger: createLogger({ LOG_LEVEL: 'fatal' }, new Writable({ write: (_c, _e, cb) => cb() })),
      trustProxy: false,
      rateLimit: { max: 100_000, windowMs: 60_000 },
    });
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it('toda rota registrada existe no contrato', () => {
    expect(registradasForaDoContrato(app.routeRegistry, contract.operations)).toEqual([]);
  });

  it('toda operação do contrato é implementada ou está na lista de pendentes, sem sobreposição', () => {
    const noContrato = contract.operations.map((op) => op.operationId).sort();
    expect([...IMPLEMENTADAS, ...IDS_PENDENTES].sort()).toEqual(noContrato);
    expect(IMPLEMENTADAS.filter((id) => IDS_PENDENTES.includes(id))).toEqual([]);
  });

  it('as operações implementadas têm rota e as pendentes ainda não (mova-as ao implementar)', () => {
    expect(operacoesSemRota(app.routeRegistry, contract.operations, IMPLEMENTADAS)).toEqual([]);
    const registered = new Set(
      app.routeRegistry.map((r) => routeKey(r.method, toOpenApiPath(r.url))),
    );
    const pendentesRegistradas = contract.operations
      .filter((op) => IDS_PENDENTES.includes(op.operationId))
      .filter((op) => registered.has(routeKey(op.method, op.path)))
      .map((op) => op.operationId);
    expect(pendentesRegistradas).toEqual([]);
  });

  describe('rotas que ainda faltam', () => {
    for (const [tarefa, ids] of Object.entries(PENDENTES)) {
      it.todo(`${tarefa}: ${ids.join(', ')}`);
    }
  });
});

describe('respostas reais validam contra o contrato', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = await buildApp({
      logger: createLogger({ LOG_LEVEL: 'fatal' }, new Writable({ write: (_c, _e, cb) => cb() })),
      trustProxy: true,
      rateLimit: { max: 3, windowMs: 60_000 },
    });
    app.get('/explode', async () => {
      throw new Error('falha');
    });
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  const validar = (
    operationId: string,
    response: { statusCode: number; headers: Record<string, unknown>; body: string },
  ) =>
    contract.validateResponse({
      operationId,
      status: response.statusCode,
      headers: response.headers,
      body: response.body,
    });

  it('GET /health (200)', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/health',
      headers: { 'x-forwarded-for': '198.51.100.1' },
    });
    expect(response.statusCode).toBe(200);
    expect(validar('getHealth', response)).toEqual([]);
  });

  it('GET /health (429) com retry-after', async () => {
    const headers = { 'x-forwarded-for': '198.51.100.2' };
    for (let i = 0; i < 3; i++) await app.inject({ method: 'GET', url: '/health', headers });
    const response = await app.inject({ method: 'GET', url: '/health', headers });
    expect(response.statusCode).toBe(429);
    expect(validar('getHealth', response)).toEqual([]);
  });

  it('erro inesperado (500) segue o ProblemDetails do contrato', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/explode',
      headers: { 'x-forwarded-for': '198.51.100.3' },
    });
    expect(response.statusCode).toBe(500);
    const problems = contract.validateResponse({
      operationId: 'getHealth',
      status: 500,
      headers: response.headers,
      body: response.body,
    });
    expect(problems).toEqual([]);
  });
});
