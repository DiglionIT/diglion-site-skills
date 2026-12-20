import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { buscar } from '../src/modules/catalogo/domain/busca.js';
import { FonteEmArquivos } from '../src/modules/catalogo/infrastructure/fonte-em-arquivos.js';

const pasta = fileURLToPath(new URL('../../../conteudo', import.meta.url));
const hoje = new Date('2026-12-19T12:00:00Z');

const carregar = () => new FonteEmArquivos({ pasta, hoje: () => hoje }).carregar();

describe('conteúdo do repositório', () => {
  it('sobe com 73 itens, 9 categorias e 5 kits, sem nenhum erro', async () => {
    const catalogo = await carregar();
    expect(catalogo.itens.length + catalogo.escondidos.length).toBe(73);
    expect(catalogo.categorias).toHaveLength(9);
    expect(catalogo.kits).toHaveLength(5);
    expect(catalogo.avisosDeVencimento).toEqual([]);
  });

  it('mostra só os itens com link https; o que está em conferência fica de fora', async () => {
    const catalogo = await carregar();
    expect(catalogo.escondidos.map((item) => item.id)).toEqual(['founder-pack', 'mermaid']);
    expect(catalogo.itens.every((item) => item.link?.startsWith('https://'))).toBe(true);
  });

  it('conta os itens de cada categoria (um item em duas categorias conta nas duas)', async () => {
    const catalogo = await carregar();
    const totais = Object.fromEntries(
      catalogo.categoriasComTotal().map(({ categoria, total }) => [categoria.id, total]),
    );
    expect(totais).toEqual({
      conteudo: 15,
      programacao: 13,
      design: 19,
      seguranca: 11,
      automacao: 12,
      negocios: 9,
      documentos: 5,
      noar: 5,
      economia: 7,
    });
  });

  it('entrega cada kit com os itens em ordem de uso e com sinais', async () => {
    const catalogo = await carregar();
    const site = catalogo.kit('site');
    expect(site && catalogo.itensDoKit(site).map((item) => item.id)).toEqual([
      'frontend-design',
      'taste-skill',
      'design-extract',
      'gsap-skills',
      'impeccable',
      'playwright',
    ]);
    expect(catalogo.kits.every((kit) => kit.sinais.length > 0)).toBe(true);
  });

  it('começa sem link de comunidade, até o dono informar o grupo', async () => {
    const catalogo = await carregar();
    expect(catalogo.site.comunidadeUrl).toBeNull();
  });

  it('acha o que a pessoa procura, com e sem acento', async () => {
    const catalogo = await carregar();
    const achar = (texto: string) => buscar(catalogo, { texto }).map((item) => item.id);
    for (const texto of ['legenda', 'pentest', 'seguranca', 'segurança', 'vídeo', 'video']) {
      expect(achar(texto).length, texto).toBeGreaterThan(0);
    }
    expect(achar('seguranca')).toEqual(achar('segurança'));
    expect(achar('vídeo')).toEqual(achar('video'));
    expect(buscar(catalogo, { custo: 'pago' }).every((item) => item.custo === 'pago')).toBe(true);
    expect(buscar(catalogo, { custo: 'pago' }).length).toBeGreaterThan(0);
  });
});
