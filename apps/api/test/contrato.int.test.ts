import type { FastifyInstance } from 'fastify';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';
import type { RegisteredRoute } from '../src/http/types.js';
import { depsDeTeste } from './support/app.js';
import { loadContract, routeKey, toOpenApiPath, type Contract } from './support/contract.js';

const IMPLEMENTADAS = [
  'getHealth',
  'listarCategorias',
  'buscarItens',
  'detalharItem',
  'listarKits',
  'abrirKit',
  'recomendar',
  'lerSite',
  'lerLlmsTxt',
  'lerCatalogoJson',
] as const;

const PENDENTES: Readonly<Record<string, readonly string[]>> = {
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
    app = await buildApp(depsDeTeste({ rateLimit: { max: 100_000, windowMs: 60_000 } }));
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
    app = await buildApp(
      depsDeTeste({ trustProxy: true, rateLimit: { max: 3, windowMs: 60_000 } }),
    );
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

describe('rotas do catálogo: cada resposta e cada erro validam contra o contrato', () => {
  let app: FastifyInstance;
  let fonteQuebrada = false;

  beforeAll(async () => {
    const base = depsDeTeste({ trustProxy: true, rateLimit: { max: 2, windowMs: 60_000 } });
    app = await buildApp({
      ...base,
      fonte: {
        carregar: async () => {
          if (fonteQuebrada) throw new Error('falha ao ler o catálogo');
          return base.fonte.carregar();
        },
      },
    });
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  let contador = 10;
  const chamar = async (
    method: 'GET' | 'POST',
    url: string,
    payload?: unknown,
    headers: Record<string, string> = {},
  ) =>
    app.inject({
      method,
      url,
      headers: { 'x-forwarded-for': `203.0.113.${contador++}`, ...headers },
      ...(payload !== undefined && { payload: payload as object }),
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

  const sucessos: readonly [string, 'GET' | 'POST', string, unknown][] = [
    ['listarCategorias', 'GET', '/v1/categorias', undefined],
    ['buscarItens', 'GET', '/v1/itens', undefined],
    [
      'buscarItens',
      'GET',
      '/v1/itens?busca=design&tipo=skill&custo=gratis&usamos=true&categoria=design&pagina=1&por_pagina=100',
      undefined,
    ],
    ['buscarItens', 'GET', '/v1/itens?busca=nadaquebata', undefined],
    ['detalharItem', 'GET', '/v1/itens/alfa', undefined],
    ['listarKits', 'GET', '/v1/kits', undefined],
    ['abrirKit', 'GET', '/v1/kits/site', undefined],
    [
      'recomendar',
      'POST',
      '/v1/recomendar',
      { projeto: 'um sistema em Python', ja_tenho: ['alfa'] },
    ],
    ['recomendar', 'POST', '/v1/recomendar', { projeto: 'preciso de ajuda' }],
    ['lerSite', 'GET', '/v1/site', undefined],
    ['lerLlmsTxt', 'GET', '/llms.txt', undefined],
    ['lerCatalogoJson', 'GET', '/catalogo.json', undefined],
  ];

  it.each(sucessos)('%s (200): %s %s', async (operationId, method, url, payload) => {
    const response = await chamar(method, url, payload);
    expect(response.statusCode).toBe(200);
    expect(validar(operationId, response)).toEqual([]);
  });

  it('recusa campo a mais no item, inclusive dentro de "combina", e no kit', async () => {
    const item = (await chamar('GET', '/v1/itens/alfa')).json();
    const comExtra = (corpo: unknown) =>
      contract.validateResponse({
        operationId: 'detalharItem',
        status: 200,
        headers: { 'content-type': 'application/json; charset=utf-8' },
        body: JSON.stringify(corpo),
      });
    expect(comExtra(item)).toEqual([]);
    expect(comExtra({ ...item, extra: 1 })).not.toEqual([]);
    expect(comExtra({ ...item, combina: [{ ...item.combina[0], extra: 1 }] })).not.toEqual([]);

    const kit = (await chamar('GET', '/v1/kits/site')).json();
    const kitComExtra = contract.validateResponse({
      operationId: 'abrirKit',
      status: 200,
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...kit, extra: 1 }),
    });
    expect(kitComExtra).not.toEqual([]);
  });

  it('detalharItem e abrirKit (404) trazem os parecidos', async () => {
    const item = await chamar('GET', '/v1/itens/alfaa');
    expect(item.statusCode).toBe(404);
    expect(validar('detalharItem', item)).toEqual([]);
    expect(item.json()).toMatchObject({
      code: 'catalogo.item_nao_encontrado',
      parecidos: ['alfa'],
    });

    const kit = await chamar('GET', '/v1/kits/sit');
    expect(kit.statusCode).toBe(404);
    expect(validar('abrirKit', kit)).toEqual([]);
    expect(kit.json()).toMatchObject({ code: 'catalogo.kit_nao_encontrado', parecidos: ['site'] });
  });

  it.each([
    ['buscarItens', 'GET', '/v1/itens?por_pagina=101', undefined],
    ['buscarItens', 'GET', '/v1/itens?tipo=plugin', undefined],
    ['recomendar', 'POST', '/v1/recomendar', {}],
    ['recomendar', 'POST', '/v1/recomendar', { projeto: 'a'.repeat(2001) }],
  ] as const)('%s (422): %s %s', async (operationId, method, url, payload) => {
    const response = await chamar(method, url, payload);
    expect(response.statusCode).toBe(422);
    expect(validar(operationId, response)).toEqual([]);
  });

  it('recomendar (422) com JSON malformado e sem corpo', async () => {
    const malformado = await chamar('POST', '/v1/recomendar', '{"projeto":', {
      'content-type': 'application/json',
    });
    expect(malformado.statusCode).toBe(422);
    expect(validar('recomendar', malformado)).toEqual([]);
    const semCorpo = await chamar('POST', '/v1/recomendar');
    expect(semCorpo.statusCode).toBe(422);
    expect(validar('recomendar', semCorpo)).toEqual([]);
  });

  it.each([
    ['listarCategorias', '/v1/categorias'],
    ['buscarItens', '/v1/itens'],
    ['detalharItem', '/v1/itens/alfa'],
    ['listarKits', '/v1/kits'],
    ['abrirKit', '/v1/kits/site'],
    ['lerSite', '/v1/site'],
    ['lerLlmsTxt', '/llms.txt'],
    ['lerCatalogoJson', '/catalogo.json'],
  ])('%s (429) com retry-after', async (operationId, url) => {
    const headers = { 'x-forwarded-for': `198.51.100.${contador++}` };
    for (let i = 0; i < 2; i++) await app.inject({ method: 'GET', url, headers });
    const response = await app.inject({ method: 'GET', url, headers });
    expect(response.statusCode).toBe(429);
    expect(validar(operationId, response)).toEqual([]);
  });

  it('recomendar (429) com retry-after', async () => {
    const headers = { 'x-forwarded-for': `198.51.100.${contador++}` };
    for (let i = 0; i < 2; i++) {
      await app.inject({
        method: 'POST',
        url: '/v1/recomendar',
        headers,
        payload: { projeto: 'x' },
      });
    }
    const response = await app.inject({
      method: 'POST',
      url: '/v1/recomendar',
      headers,
      payload: { projeto: 'x' },
    });
    expect(response.statusCode).toBe(429);
    expect(validar('recomendar', response)).toEqual([]);
  });

  it.each([
    ['listarCategorias', 'GET', '/v1/categorias'],
    ['buscarItens', 'GET', '/v1/itens'],
    ['detalharItem', 'GET', '/v1/itens/alfa'],
    ['listarKits', 'GET', '/v1/kits'],
    ['abrirKit', 'GET', '/v1/kits/site'],
    ['lerSite', 'GET', '/v1/site'],
    ['lerLlmsTxt', 'GET', '/llms.txt'],
    ['lerCatalogoJson', 'GET', '/catalogo.json'],
  ] as const)('%s (500) sem vazar o motivo', async (operationId, method, url) => {
    fonteQuebrada = true;
    try {
      const response = await chamar(method, url);
      expect(response.statusCode).toBe(500);
      expect(validar(operationId, response)).toEqual([]);
      expect(response.body).not.toContain('falha ao ler');
    } finally {
      fonteQuebrada = false;
    }
  });

  it('recomendar (500) sem vazar o motivo', async () => {
    fonteQuebrada = true;
    try {
      const response = await chamar('POST', '/v1/recomendar', { projeto: 'um sistema' });
      expect(response.statusCode).toBe(500);
      expect(validar('recomendar', response)).toEqual([]);
    } finally {
      fonteQuebrada = false;
    }
  });
});
