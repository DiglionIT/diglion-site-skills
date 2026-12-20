import { fileURLToPath } from 'node:url';
import type { FastifyInstance } from 'fastify';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';
import { FonteEmArquivos } from '../src/modules/catalogo/infrastructure/fonte-em-arquivos.js';
import { depsDeTeste } from './support/app.js';
import { loadContract } from './support/contract.js';

const pasta = fileURLToPath(new URL('../../../conteudo', import.meta.url));
const contract = loadContract();

describe('rotas do catálogo com o conteúdo do repositório', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    const fonte = new FonteEmArquivos({ pasta, hoje: () => new Date('2026-12-19T12:00:00Z') });
    app = await buildApp(depsDeTeste({ fonte, rateLimit: { max: 100_000, windowMs: 60_000 } }));
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  const ler = async (operationId: string, url: string) => {
    const response = await app.inject({ method: 'GET', url });
    expect(
      contract.validateResponse({
        operationId,
        status: response.statusCode,
        headers: response.headers,
        body: response.body,
      }),
    ).toEqual([]);
    return response;
  };

  it('lista as nove categorias na ordem fixa, com a contagem de cada uma', async () => {
    const { categorias } = (await ler('listarCategorias', '/v1/categorias')).json();
    expect(categorias.map((c: { id: string }) => c.id)).toEqual([
      'conteudo',
      'programacao',
      'design',
      'seguranca',
      'automacao',
      'negocios',
      'documentos',
      'noar',
      'economia',
    ]);
    expect(categorias.find((c: { id: string }) => c.id === 'design')).toMatchObject({ total: 19 });
  });

  it('busca por apelido e pagina pelo máximo de 100', async () => {
    const achado = (await ler('buscarItens', '/v1/itens?busca=pentest')).json();
    expect(achado.itens.map((i: { id: string }) => i.id)).toEqual(['strix']);

    const pagina = (await ler('buscarItens', '/v1/itens?por_pagina=100')).json();
    expect(pagina).toMatchObject({ pagina: 1, por_pagina: 100, total: 71 });
    expect(pagina.itens).toHaveLength(71);

    const segunda = (await ler('buscarItens', '/v1/itens?por_pagina=50&pagina=2')).json();
    expect(segunda.itens).toHaveLength(21);
  });

  it('devolve sugestões quando nada é achado', async () => {
    const vazio = (await ler('buscarItens', '/v1/itens?busca=pentesting&custo=pago')).json();
    expect(vazio.total).toBe(0);
    expect(vazio.sugestoes).toEqual({ categorias: ['seguranca'], termos: ['pentest'] });
  });

  it('abre a ficha do item com "combina com" e os kits em que está', async () => {
    const item = (await ler('detalharItem', '/v1/itens/impeccable')).json();
    expect(item.combina.map((i: { id: string }) => i.id)).toEqual([
      'taste-skill',
      'web-design-guidelines',
    ]);
    expect(item.kits).toEqual([{ id: 'site', nome: 'Vou criar um site' }]);
    expect(item.conferido_em).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('não mostra o item em conferência: 404 com os parecidos', async () => {
    const response = await ler('detalharItem', '/v1/itens/founder-pack');
    expect(response.statusCode).toBe(404);
    expect(response.json().code).toBe('catalogo.item_nao_encontrado');
  });

  it('lista os cinco kits e abre um com os itens em ordem de uso', async () => {
    const { kits } = (await ler('listarKits', '/v1/kits')).json();
    expect(kits).toHaveLength(5);
    const site = (await ler('abrirKit', '/v1/kits/site')).json();
    expect(site.itens.map((i: { id: string }) => i.id)).toEqual([
      'frontend-design',
      'taste-skill',
      'design-extract',
      'gsap-skills',
      'impeccable',
      'playwright',
    ]);
    expect(site.total).toBe(6);
  });

  it('o kit de ideia de negócio aparece sem o item em conferência', async () => {
    const kit = (await ler('abrirKit', '/v1/kits/ideia')).json();
    expect(kit.itens.map((i: { id: string }) => i.id)).toEqual([
      'roast-room',
      'open-seo',
      'deck-gallery',
    ]);
    expect(kit.total).toBe(3);
  });

  it('lê o site, sem link de comunidade por enquanto', async () => {
    const site = (await ler('lerSite', '/v1/site')).json();
    expect(site).toEqual({ comunidade_url: null });
  });

  it('recomenda e devolve o link da comunidade só quando nada serve', async () => {
    const serve = await app.inject({
      method: 'POST',
      url: '/v1/recomendar',
      payload: { projeto: 'Vou fazer um site para uma clínica', ja_tenho: ['playwright'] },
    });
    expect(serve.statusCode).toBe(200);
    expect(serve.json().itens.map((r: { item: { id: string } }) => r.item.id)).toEqual([
      'frontend-design',
      'taste-skill',
      'design-extract',
      'gsap-skills',
      'impeccable',
    ]);
    expect(serve.json().comunidade_url).toBeNull();

    const nada = await app.inject({
      method: 'POST',
      url: '/v1/recomendar',
      payload: { projeto: 'Quero um plano de dieta' },
    });
    expect(nada.json()).toMatchObject({ itens: [], comunidade_url: null });
    expect(nada.json().perguntas_pendentes).toHaveLength(1);
  });
});
