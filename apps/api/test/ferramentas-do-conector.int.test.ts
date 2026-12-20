import { fileURLToPath } from 'node:url';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import type { FastifyInstance } from 'fastify';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';
import { FonteEmArquivos } from '../src/modules/catalogo/infrastructure/fonte-em-arquivos.js';
import { depsDeTeste } from './support/app.js';
import { CASOS_DE_RECOMENDACAO } from './support/casos-de-recomendacao.js';

const pasta = fileURLToPath(new URL('../../../conteudo', import.meta.url));
const HOJE = new Date('2026-12-19T12:00:00Z');

interface Chamada {
  readonly isError?: boolean | undefined;
  readonly structuredContent?: Record<string, unknown> | undefined;
}

async function subir(conteudoReal: boolean): Promise<{ app: FastifyInstance; cliente: Client }> {
  const base = depsDeTeste({ rateLimit: { max: 100_000, windowMs: 60_000 } });
  const app = await buildApp(
    conteudoReal ? { ...base, fonte: new FonteEmArquivos({ pasta, hoje: () => HOJE }) } : base,
  );
  await app.listen({ host: '127.0.0.1', port: 0 });
  const { port } = app.server.address() as { port: number };
  const cliente = new Client({ name: 'teste', version: '1.0.0' });
  await cliente.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${port}/mcp`)));
  return { app, cliente };
}

const chamar = (cliente: Client, name: string, args: Record<string, unknown> = {}) =>
  cliente.callTool({ name, arguments: args }) as Promise<Chamada>;

describe('ferramentas do conector com o conteúdo do repositório', () => {
  let app: FastifyInstance;
  let cliente: Client;

  beforeAll(async () => {
    ({ app, cliente } = await subir(true));
  });

  afterAll(async () => {
    await cliente.close();
    await app.close();
  });

  it('listar_categorias devolve as nove categorias com a contagem de cada uma', async () => {
    const resposta = await chamar(cliente, 'listar_categorias');
    const categorias = resposta.structuredContent?.['categorias'] as {
      id: string;
      total: number;
    }[];
    expect(categorias).toHaveLength(9);
    expect(categorias.every((c) => c.total >= 0)).toBe(true);
    expect(categorias.reduce((soma, c) => soma + c.total, 0)).toBeGreaterThanOrEqual(71);
  });

  it('buscar devolve no máximo 10 itens, mesmo com muito mais resultados', async () => {
    const resposta = await chamar(cliente, 'buscar', { texto: 'claude' });
    const itens = resposta.structuredContent?.['itens'] as unknown[];
    expect(itens).toHaveLength(10);
    expect(resposta.structuredContent?.['total']).toBeGreaterThan(10);
  });

  it('buscar respeita os filtros de categoria, tipo e custo', async () => {
    const resposta = await chamar(cliente, 'buscar', {
      texto: 'design',
      categoria: 'design',
      tipo: 'skill',
      custo: 'gratis',
    });
    const itens = resposta.structuredContent?.['itens'] as {
      tipo: string;
      custo: string;
      categorias: string[];
    }[];
    expect(itens.length).toBeGreaterThan(0);
    for (const item of itens) {
      expect(item.tipo).toBe('skill');
      expect(item.custo).toBe('gratis');
      expect(item.categorias).toContain('design');
    }
  });

  it('buscar sem resultado traz sugestões e o campo da comunidade', async () => {
    const resposta = await chamar(cliente, 'buscar', { texto: 'zzzzqq' });
    expect(resposta.isError).toBeFalsy();
    expect(resposta.structuredContent?.['total']).toBe(0);
    expect(resposta.structuredContent).toHaveProperty('sugestoes');
    expect(resposta.structuredContent).toHaveProperty('comunidade_url');
  });

  it('buscar recusa filtro inválido sem derrubar a conexão', async () => {
    const resposta = await chamar(cliente, 'buscar', { texto: 'x', tipo: 'plugin' }).catch(
      (erro: unknown) => erro,
    );
    const recusou = resposta instanceof Error || (resposta as Chamada).isError === true;
    expect(recusou).toBe(true);
    const depois = await chamar(cliente, 'listar_categorias');
    expect(depois.isError).toBeFalsy();
  });

  it('detalhar devolve o item completo', async () => {
    const resposta = await chamar(cliente, 'detalhar', { id: 'impeccable' });
    expect(resposta.isError).toBeFalsy();
    expect(resposta.structuredContent).toMatchObject({
      id: 'impeccable',
      tipo: 'skill',
      instalar: 'npx skills add pbakaus/impeccable',
    });
    expect(resposta.structuredContent).toHaveProperty('o_que_faz');
    expect(resposta.structuredContent).toHaveProperty('quando_usar');
    expect(resposta.structuredContent).toHaveProperty('combina');
  });

  it('detalhar com id que não existe devolve ids parecidos', async () => {
    const resposta = await chamar(cliente, 'detalhar', { id: 'impecable' });
    expect(resposta.isError).toBe(true);
    expect(resposta.structuredContent?.['codigo']).toBe('catalogo.item_nao_encontrado');
    expect(resposta.structuredContent?.['parecidos']).toContain('impeccable');
  });

  it('detalhar não mostra item em conferência', async () => {
    const resposta = await chamar(cliente, 'detalhar', { id: 'founder-pack' });
    expect(resposta.isError).toBe(true);
  });

  it('listar_kits e abrir_kit devolvem os kits e os itens em ordem', async () => {
    const lista = await chamar(cliente, 'listar_kits');
    const kits = lista.structuredContent?.['kits'] as { id: string }[];
    expect(kits.map((k) => k.id)).toEqual(['site', 'conteudo', 'sistema', 'ideia', 'sozinho']);

    const aberto = await chamar(cliente, 'abrir_kit', { id: 'site' });
    const itens = aberto.structuredContent?.['itens'] as { id: string }[];
    expect(itens.slice(0, 3).map((i) => i.id)).toEqual([
      'frontend-design',
      'taste-skill',
      'design-extract',
    ]);
  });

  it('abrir_kit com id que não existe devolve ids parecidos', async () => {
    const resposta = await chamar(cliente, 'abrir_kit', { id: 'sit' });
    expect(resposta.isError).toBe(true);
    expect(resposta.structuredContent?.['parecidos']).toContain('site');
  });
});

describe('ferramentas do conector com o catálogo de exemplo', () => {
  let app: FastifyInstance;
  let cliente: Client;

  beforeAll(async () => {
    ({ app, cliente } = await subir(false));
  });

  afterAll(async () => {
    await cliente.close();
    await app.close();
  });

  it('buscar sem resultado traz o link da comunidade', async () => {
    const resposta = await chamar(cliente, 'buscar', { texto: 'zzzzqq' });
    expect(resposta.structuredContent?.['comunidade_url']).toBe(
      'https://chat.whatsapp.com/exemplo',
    );
  });
});

describe('recomendar pelo conector', () => {
  let app: FastifyInstance;
  let cliente: Client;

  beforeAll(async () => {
    ({ app, cliente } = await subir(true));
  });

  afterAll(async () => {
    await cliente.close();
    await app.close();
  });

  it.each(CASOS_DE_RECOMENDACAO)('$nome', async ({ projeto, jaTenho, itens, perguntas }) => {
    const resposta = await chamar(cliente, 'recomendar', {
      projeto,
      ...(jaTenho && { ja_tenho: jaTenho }),
    });
    expect(resposta.isError).toBeFalsy();
    const recomendados = resposta.structuredContent?.['itens'] as {
      item: { id: string };
      motivo: string;
    }[];
    expect(recomendados.map((r) => r.item.id)).toEqual(itens);
    expect(resposta.structuredContent?.['perguntas_pendentes']).toEqual(perguntas);
    expect(recomendados.every((r) => r.motivo.length > 0)).toBe(true);
  });

  it('descrição vaga devolve perguntas pendentes', async () => {
    const resposta = await chamar(cliente, 'recomendar', { projeto: 'um app' });
    expect(
      (resposta.structuredContent?.['perguntas_pendentes'] as string[]).length,
    ).toBeGreaterThan(0);
  });

  it('o servidor explica ao Claude como usar as ferramentas', () => {
    expect(cliente.getInstructions()).toContain('recomendar');
  });
});

describe('recomendar sem resultado', () => {
  let app: FastifyInstance;
  let cliente: Client;

  beforeAll(async () => {
    ({ app, cliente } = await subir(false));
  });

  afterAll(async () => {
    await cliente.close();
    await app.close();
  });

  it('traz o link da comunidade para a pessoa sugerir o item', async () => {
    const resposta = await chamar(cliente, 'recomendar', { projeto: 'Quero um plano de dieta' });
    expect(resposta.structuredContent?.['itens']).toEqual([]);
    expect(resposta.structuredContent?.['comunidade_url']).toBe(
      'https://chat.whatsapp.com/exemplo',
    );
  });
});
