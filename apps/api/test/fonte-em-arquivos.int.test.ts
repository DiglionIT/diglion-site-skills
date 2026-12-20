import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { CatalogoInvalido } from '../src/modules/catalogo/domain/conferencia.js';
import { FonteEmArquivos } from '../src/modules/catalogo/infrastructure/fonte-em-arquivos.js';
import { HOJE } from './support/catalogo-exemplo.js';
import {
  arquivoDeItem,
  criarPasta,
  itensBons,
  kitsPadrao,
  limparPastas,
  type Conteudo,
} from './support/pasta-de-conteudo.js';

afterEach(limparPastas);

const fonteDe = (conteudo: Conteudo) =>
  new FonteEmArquivos({ pasta: criarPasta(conteudo), hoje: () => HOJE });

async function erroDe(conteudo: Conteudo): Promise<string> {
  try {
    await fonteDe(conteudo).carregar();
  } catch (erro) {
    expect(erro).toBeInstanceOf(CatalogoInvalido);
    return (erro as CatalogoInvalido).message;
  }
  throw new Error('era esperado um erro de conferência');
}

describe('FonteEmArquivos', () => {
  it('carrega itens, kits, categorias e site de uma pasta válida', async () => {
    const catalogo = await fonteDe({ itens: itensBons() }).carregar();
    expect(catalogo.itens.map((item) => item.id)).toEqual(['alfa', 'beta']);
    expect(catalogo.categorias).toHaveLength(9);
    expect(catalogo.kits.map((kit) => kit.id)).toEqual(['site']);
    expect(catalogo.site.comunidadeUrl).toBe('https://chat.whatsapp.com/exemplo');
  });

  it('lê os campos do corpo ("O que faz" e "Quando usar") e os do front matter', async () => {
    const catalogo = await fonteDe({ itens: itensBons() }).carregar();
    expect(catalogo.item('alfa')).toMatchObject({
      nome: 'Alfa',
      oQueFaz: 'Comandos de design e um detector de cara de IA.',
      quandoUsar: 'Em toda tela antes de entregar.',
      categorias: ['design', 'conteudo'],
      combina: ['beta'],
      apelidos: ['revisão', 'auditoria'],
      conferidoEm: '2026-11-14',
      usamos: true,
    });
  });

  it('ignora arquivos que não são .md dentro de itens', async () => {
    const conteudo = { itens: itensBons(), extras: { 'itens/anotacoes.txt': 'rascunho' } };
    const catalogo = await fonteDe(conteudo).carregar();
    expect(catalogo.itens).toHaveLength(2);
  });

  it('guarda o catálogo em memória: a segunda chamada não lê os arquivos de novo', async () => {
    const pasta = criarPasta({ itens: itensBons() });
    const fonte = new FonteEmArquivos({ pasta, hoje: () => HOJE });
    const primeira = await fonte.carregar();
    writeFileSync(join(pasta, 'itens', 'gama.md'), arquivoDeItem({ nome: 'Gama' }));
    const segunda = await fonte.carregar();
    expect(segunda).toBe(primeira);
    expect(segunda.itens).toHaveLength(2);
  });

  it('tenta de novo depois de uma falha, sem guardar o erro', async () => {
    const pasta = criarPasta({ itens: { ...itensBons(), ruim: arquivoDeItem({ nome: '' }) } });
    const fonte = new FonteEmArquivos({ pasta, hoje: () => HOJE });
    await expect(fonte.carregar()).rejects.toBeInstanceOf(CatalogoInvalido);
    writeFileSync(join(pasta, 'itens', 'ruim.md'), arquivoDeItem({ nome: 'Ruim' }));
    await expect(fonte.carregar()).resolves.toBeDefined();
  });

  describe('o que impede a API de subir, dizendo o arquivo e o que falta', () => {
    it('campo obrigatório faltando', async () => {
      const mensagem = await erroDe({
        itens: { ...itensBons(), ruim: arquivoDeItem({ custo: '' }) },
      });
      expect(mensagem).toContain('conteudo/itens/ruim.md: custo: campo obrigatório ausente');
    });

    it('categoria inexistente', async () => {
      const mensagem = await erroDe({
        itens: { ...itensBons(), ruim: arquivoDeItem({ categorias: '[design, culinaria]' }) },
      });
      expect(mensagem).toContain(
        'conteudo/itens/ruim.md: categorias: categoria inexistente: culinaria',
      );
    });

    it('"combina com" quebrado', async () => {
      const mensagem = await erroDe({
        itens: { ...itensBons(), ruim: arquivoDeItem({ combina: '[fantasma]' }) },
      });
      expect(mensagem).toContain(
        'conteudo/itens/ruim.md: combina: aponta para um item que não existe: fantasma',
      );
    });

    it('item do kit que não existe', async () => {
      const mensagem = await erroDe({ itens: itensBons(), kits: kitsPadrao(['alfa', 'fantasma']) });
      expect(mensagem).toContain(
        'conteudo/kits.md#site: itens: aponta para um item que não existe: fantasma',
      );
    });

    it('front matter com YAML inválido', async () => {
      const mensagem = await erroDe({
        itens: { ...itensBons(), ruim: '---\nnome: [aberto\n---\ncorpo\n' },
      });
      expect(mensagem).toContain('conteudo/itens/ruim.md: front matter');
    });

    it('front matter executável (---js) não roda código', async () => {
      const mensagem = await erroDe({
        itens: { ...itensBons(), ruim: '---js\n({ nome: "x" })\n---\ncorpo\n' },
      });
      expect(mensagem).toContain('conteudo/itens/ruim.md: front matter');
    });

    it('arquivo de apoio ausente', async () => {
      const pasta = criarPasta({ itens: itensBons() });
      const fonte = new FonteEmArquivos({ pasta: join(pasta, 'inexistente'), hoje: () => HOJE });
      const erro = await fonte.carregar().catch((e: unknown) => e);
      expect(erro).toBeInstanceOf(CatalogoInvalido);
      const mensagem = (erro as CatalogoInvalido).message;
      expect(mensagem).toContain('conteudo/itens: pasta: pasta não encontrada');
      expect(mensagem).toContain('conteudo/kits.md: arquivo: arquivo não encontrado');
      expect(mensagem).toContain('conteudo/categorias.md: arquivo: arquivo não encontrado');
      expect(mensagem).toContain('conteudo/site.md: arquivo: arquivo não encontrado');
    });
  });

  describe('o que não impede a API de subir', () => {
    it('esconde o item sem link https ("link em conferência")', async () => {
      const catalogo = await fonteDe({
        itens: {
          ...itensBons(),
          sem: arquivoDeItem({ nome: 'Sem link', link: 'http://exemplo.com' }),
        },
      }).carregar();
      expect(catalogo.item('sem')).toBeUndefined();
      expect(catalogo.escondidos.map((item) => item.id)).toEqual(['sem']);
    });

    it('apenas avisa do item vencido (mais de 90 dias)', async () => {
      const catalogo = await fonteDe({
        itens: {
          ...itensBons(),
          velho: arquivoDeItem({ nome: 'Velho', conferido_em: '2026-01-05' }),
        },
      }).carregar();
      expect(catalogo.item('velho')).toBeDefined();
      expect(catalogo.avisosDeVencimento.map((aviso) => aviso.itemId)).toEqual(['velho']);
    });
  });
});
