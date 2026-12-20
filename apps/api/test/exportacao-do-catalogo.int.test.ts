import { fileURLToPath } from 'node:url';
import type { FastifyInstance } from 'fastify';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';
import { FonteEmArquivos } from '../src/modules/catalogo/infrastructure/fonte-em-arquivos.js';
import { depsDeTeste } from './support/app.js';
import { loadContract } from './support/contract.js';

const pasta = fileURLToPath(new URL('../../../conteudo', import.meta.url));
const contract = loadContract();
const MAXIMO_DE_PALAVRAS = 5000;

describe('catálogo para a IA ler, com o conteúdo do repositório', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    const fonte = new FonteEmArquivos({ pasta, hoje: () => new Date('2026-12-19T12:00:00Z') });
    app = await buildApp(depsDeTeste({ fonte, rateLimit: { max: 100_000, windowMs: 60_000 } }));
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  const validar = (operationId: string, response: Awaited<ReturnType<FastifyInstance['inject']>>) =>
    contract.validateResponse({
      operationId,
      status: response.statusCode,
      headers: response.headers,
      body: response.body,
    });

  it('/catalogo.json traz as categorias, os kits e todos os itens visíveis', async () => {
    const response = await app.inject({ method: 'GET', url: '/catalogo.json' });
    expect(response.statusCode).toBe(200);
    expect(validar('lerCatalogoJson', response)).toEqual([]);
    expect(response.headers['cache-control']).toBe('public, max-age=300');
    const corpo = response.json();
    expect(corpo.itens).toHaveLength(72);
    expect(corpo.categorias).toHaveLength(9);
    expect(corpo.kits).toHaveLength(5);
    expect(corpo.kits[0]).toMatchObject({
      id: 'site',
      total: 6,
      itens: expect.arrayContaining(['impeccable']),
    });
    const impeccable = corpo.itens.find((i: { id: string }) => i.id === 'impeccable');
    expect(impeccable.kits).toEqual([{ id: 'site', nome: 'Vou criar um site' }]);
    expect(corpo.itens.every((i: { link: string }) => i.link.startsWith('https://'))).toBe(true);
  });

  it('/llms.txt é texto, lista cada item uma vez e cabe em poucos milhares de palavras', async () => {
    const response = await app.inject({ method: 'GET', url: '/llms.txt' });
    expect(response.statusCode).toBe(200);
    expect(validar('lerLlmsTxt', response)).toEqual([]);
    expect(response.headers['content-type']).toBe('text/plain; charset=utf-8');
    const texto = response.body;

    const todos = (await app.inject({ method: 'GET', url: '/catalogo.json' })).json();
    for (const item of todos.itens as { id: string; link: string }[]) {
      const ocorrencias = texto.split(`(id: ${item.id})`).length - 1;
      const kitsDoItem = todos.kits.filter((kit: { itens: string[] }) =>
        kit.itens.includes(item.id),
      );
      expect(ocorrencias, item.id).toBe(1 + kitsDoItem.length);
      expect(texto).toContain(`](${item.link})`);
    }

    const palavras = texto.split(/\s+/).filter(Boolean).length;
    expect(palavras).toBeLessThan(MAXIMO_DE_PALAVRAS);
    expect(palavras).toBeGreaterThan(1000);
  });

  it('/llms.txt começa pelo título e pelos kits, e traz o comando de instalar', async () => {
    const texto = (await app.inject({ method: 'GET', url: '/llms.txt' })).body;
    expect(texto.startsWith('# Diglion Skills\n')).toBe(true);
    expect(texto).toContain('## Kits prontos');
    expect(texto).toContain('### Vou criar um site');
    expect(texto).toContain('Instalar: `npx skills add pbakaus/impeccable`');
    expect(texto).toContain('Usamos na Diglion');
    expect(texto).not.toContain('Founder Pack');
    expect(texto.endsWith('\n')).toBe(true);
  });
});
