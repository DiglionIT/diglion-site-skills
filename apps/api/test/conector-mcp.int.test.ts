import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import type { FastifyInstance } from 'fastify';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';
import { depsDeTeste } from './support/app.js';
import { loadContract } from './support/contract.js';

const contract = loadContract();

const CABECALHOS = {
  'content-type': 'application/json',
  accept: 'application/json, text/event-stream',
};

function lerEvento(texto: string): { result: { tools: unknown[] } } {
  const linha = texto.split('\n').find((l) => l.startsWith('data: '));
  return JSON.parse(linha?.slice('data: '.length) ?? '{}') as { result: { tools: unknown[] } };
}

async function subir(limite: number): Promise<{ app: FastifyInstance; url: string }> {
  const app = await buildApp(
    depsDeTeste({
      rateLimit: { max: 100_000, windowMs: 60_000 },
      mcpRateLimit: { max: limite, windowMs: 60_000 },
    }),
  );
  await app.listen({ host: '127.0.0.1', port: 0 });
  const { port } = app.server.address() as { port: number };
  return { app, url: `http://127.0.0.1:${port}/mcp` };
}

describe('conector MCP', () => {
  let app: FastifyInstance;
  let url: string;

  beforeAll(async () => {
    ({ app, url } = await subir(1000));
  });

  afterAll(async () => {
    await app.close();
  });

  it('um cliente MCP conecta e lista as ferramentas', async () => {
    const cliente = new Client({ name: 'teste', version: '1.0.0' });
    await cliente.connect(new StreamableHTTPClientTransport(new URL(url)));
    const { tools } = await cliente.listTools();
    expect(tools.map((t) => t.name).sort()).toEqual([
      'abrir_kit',
      'buscar',
      'detalhar',
      'listar_categorias',
      'listar_kits',
      'recomendar',
    ]);
    await cliente.close();
  });

  it('chama a ferramenta de verdade e devolve o conteúdo do catálogo', async () => {
    const cliente = new Client({ name: 'teste', version: '1.0.0' });
    await cliente.connect(new StreamableHTTPClientTransport(new URL(url)));
    const resposta = await cliente.callTool({ name: 'listar_categorias', arguments: {} });
    const direta = await app.inject({ method: 'GET', url: '/v1/categorias' });
    expect(resposta.isError).toBeFalsy();
    expect(resposta.structuredContent).toEqual(direta.json());
    await cliente.close();
  });

  it('não guarda estado nem pede login', async () => {
    const corpo = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} });
    const resposta = await fetch(url, { method: 'POST', headers: CABECALHOS, body: corpo });
    expect(resposta.status).toBe(200);
    expect(resposta.headers.get('mcp-session-id')).toBeNull();
    expect(resposta.headers.get('www-authenticate')).toBeNull();
    const dados = lerEvento(await resposta.text());
    expect(dados.result.tools.length).toBeGreaterThan(0);

    const outra = await fetch(url, { method: 'POST', headers: CABECALHOS, body: corpo });
    expect(outra.status).toBe(200);
  });

  it('a resposta segue o contrato e carrega os cabeçalhos de segurança', async () => {
    const corpo = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} });
    const resposta = await app.inject({
      method: 'POST',
      url: '/mcp',
      headers: CABECALHOS,
      payload: corpo,
    });
    expect(resposta.statusCode).toBe(200);
    expect(lerEvento(resposta.body).result.tools.length).toBeGreaterThan(0);
    expect(resposta.headers['x-content-type-options']).toBe('nosniff');
    expect(
      contract.validateResponse({
        operationId: 'conectarMcp',
        status: 200,
        headers: resposta.headers,
        body: resposta.body,
      }),
    ).toEqual([]);
  });

  it('recusa um corpo que não é JSON com a resposta de erro padrão', async () => {
    const resposta = await app.inject({
      method: 'POST',
      url: '/mcp',
      headers: CABECALHOS,
      payload: '{quebrado',
    });
    expect(resposta.statusCode).toBe(422);
    expect(resposta.headers['content-type']).toContain('application/problem+json');
  });

  it('responde na hora a um pedido de assinatura, sem manter a conexão aberta', async () => {
    const resposta = await fetch(url, {
      method: 'POST',
      headers: {
        ...CABECALHOS,
        'mcp-protocol-version': '2026-07-28',
        'mcp-method': 'subscriptions/listen',
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 2,
        method: 'subscriptions/listen',
        params: {
          _meta: {
            'io.modelcontextprotocol/protocolVersion': '2026-07-28',
            'io.modelcontextprotocol/clientInfo': { name: 'teste', version: '1.0.0' },
            'io.modelcontextprotocol/clientCapabilities': {},
          },
          notifications: { toolsListChanged: true },
        },
      }),
      signal: AbortSignal.timeout(3000),
    });
    expect(await resposta.text()).toContain('Subscription limit reached');
  });

  it('recusa um lote de mensagens com a resposta de erro padrão', async () => {
    const resposta = await app.inject({
      method: 'POST',
      url: '/mcp',
      headers: CABECALHOS,
      payload: JSON.stringify([
        { jsonrpc: '2.0', id: 3, method: 'tools/list', params: {} },
        { jsonrpc: '2.0', method: 'notifications/cancelled', params: { requestId: 3 } },
      ]),
    });
    expect(resposta.statusCode).toBe(400);
    expect(resposta.json()).toMatchObject({ code: 'bad_request' });
    expect(
      contract.validateResponse({
        operationId: 'conectarMcp',
        status: 400,
        headers: resposta.headers,
        body: resposta.body,
      }),
    ).toEqual([]);
  });

  it('só aceita POST', async () => {
    const resposta = await app.inject({ method: 'GET', url: '/mcp' });
    expect(resposta.statusCode).toBeGreaterThanOrEqual(404);
    expect(resposta.statusCode).toBeLessThan(406);
  });
});

describe('limite de chamadas do conector', () => {
  let app: FastifyInstance;
  let url: string;

  beforeAll(async () => {
    ({ app, url } = await subir(2));
  });

  afterAll(async () => {
    await app.close();
  });

  it('passou do limite, responde "tente em instantes"', async () => {
    const corpo = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} });
    const chamar = () =>
      app.inject({
        method: 'POST',
        url: '/mcp',
        headers: { ...CABECALHOS, 'x-forwarded-for': '203.0.113.1' },
        payload: corpo,
      });
    expect((await chamar()).statusCode).toBe(200);
    expect((await chamar()).statusCode).toBe(200);
    const barrada = await chamar();
    expect(barrada.statusCode).toBe(429);
    expect(barrada.json().detail).toBe('Tente em instantes.');
    expect(barrada.headers['retry-after']).toBeDefined();
    expect(
      contract.validateResponse({
        operationId: 'conectarMcp',
        status: 429,
        headers: barrada.headers,
        body: barrada.body,
      }),
    ).toEqual([]);
    void url;
  });

  it('não limita a chamada sem x-forwarded-for, que vem da própria web', async () => {
    const corpo = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} });
    for (let i = 0; i < 4; i++) {
      const resposta = await app.inject({
        method: 'POST',
        url: '/mcp',
        headers: CABECALHOS,
        payload: corpo,
      });
      expect(resposta.statusCode).toBe(200);
    }
  });

  it('o limite do conector não tira a cota do resto da API', async () => {
    const resposta = await app.inject({ method: 'GET', url: '/v1/categorias' });
    expect(resposta.statusCode).toBe(200);
  });
});
