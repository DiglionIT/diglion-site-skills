import { describe, expect, it } from 'vitest';
import {
  HOJE,
  bruto,
  camposDeItem,
  categorias,
  dadosValidos,
  item,
  kit,
} from '../../../../test/support/catalogo-exemplo.js';
import { Catalogo } from './catalogo.js';
import { CatalogoInvalido } from './conferencia.js';

function problemasDe(dados: ReturnType<typeof dadosValidos>) {
  try {
    Catalogo.montar(dados, HOJE);
  } catch (error) {
    if (error instanceof CatalogoInvalido) return error.problemas;
    throw error;
  }
  throw new Error('era esperado um catálogo inválido');
}

describe('Catalogo.montar', () => {
  it('monta o catálogo válido', () => {
    const catalogo = Catalogo.montar(dadosValidos(), HOJE);
    expect(catalogo.itens.map((i) => i.id)).toEqual(['alfa', 'beta', 'gama']);
    expect(catalogo.categorias).toHaveLength(9);
    expect(catalogo.kits).toHaveLength(1);
    expect(catalogo.site.comunidadeUrl).toBe('https://chat.whatsapp.com/exemplo');
    expect(catalogo.avisosDeVencimento).toEqual([]);
  });

  it('mostra o item em todas as categorias a que pertence e conta nas duas', () => {
    const catalogo = Catalogo.montar(dadosValidos(), HOJE);
    expect(catalogo.itensDaCategoria('design').map((i) => i.id)).toEqual(['alfa', 'beta']);
    expect(catalogo.itensDaCategoria('conteudo').map((i) => i.id)).toEqual(['alfa']);
    const totais = Object.fromEntries(
      catalogo.categoriasComTotal().map((c) => [c.categoria.id, c.total]),
    );
    expect(totais).toMatchObject({ design: 2, conteudo: 1, seguranca: 1, noar: 0 });
  });

  it('entrega os kits na ordem de uso e os kits de cada item', () => {
    const catalogo = Catalogo.montar(dadosValidos(), HOJE);
    const kitSite = catalogo.kit('site');
    expect(kitSite && catalogo.itensDoKit(kitSite).map((i) => i.id)).toEqual(['beta', 'alfa']);
    expect(catalogo.kitsDoItem('alfa').map((k) => k.id)).toEqual(['site']);
    expect(catalogo.kitsDoItem('gama')).toEqual([]);
  });

  it('entrega o "combina com" como itens existentes', () => {
    const catalogo = Catalogo.montar(dadosValidos(), HOJE);
    const alfa = catalogo.item('alfa');
    expect(alfa && catalogo.combinaCom(alfa).map((i) => i.id)).toEqual(['beta']);
  });

  it('esconde o item sem link https de toda consulta, sem derrubar o catálogo', () => {
    const dados = dadosValidos();
    const catalogo = Catalogo.montar(
      {
        ...dados,
        itens: [...dados.itens, item('sem-link', { link: 'http://x.com', categorias: ['design'] })],
      },
      HOJE,
    );
    expect(catalogo.item('sem-link')).toBeUndefined();
    expect(catalogo.itens.map((i) => i.id)).not.toContain('sem-link');
    expect(catalogo.itensDaCategoria('design').map((i) => i.id)).not.toContain('sem-link');
    expect(catalogo.escondidos.map((i) => i.id)).toEqual(['sem-link']);
  });

  it('não lista o kit cujos itens estão todos escondidos', () => {
    const dados = dadosValidos();
    const catalogo = Catalogo.montar(
      {
        ...dados,
        itens: [...dados.itens, item('oculto', { link: undefined })],
        kits: [...dados.kits, kit('so-oculto', ['oculto'])],
      },
      HOJE,
    );
    expect(catalogo.kits.map((k) => k.id)).toEqual(['site']);
    expect(catalogo.kit('so-oculto')).toBeUndefined();
  });

  it('não mostra o item escondido em kits nem em "combina com"', () => {
    const dados = dadosValidos();
    const catalogo = Catalogo.montar(
      {
        ...dados,
        itens: [item('alfa', { combina: ['oculto'] }), item('oculto', { link: undefined })],
        kits: [kit('site', ['oculto', 'alfa'])],
      },
      HOJE,
    );
    const alfa = catalogo.item('alfa');
    expect(alfa && catalogo.combinaCom(alfa)).toEqual([]);
    const kitSite = catalogo.kit('site');
    expect(kitSite && catalogo.itensDoKit(kitSite).map((i) => i.id)).toEqual(['alfa']);
  });

  it('só avisa do item vencido (mais de 90 dias) e continua subindo', () => {
    const dados = dadosValidos();
    const catalogo = Catalogo.montar(
      { ...dados, itens: [item('velho', { conferido_em: '2026-01-10' }), ...dados.itens] },
      HOJE,
    );
    expect(catalogo.item('velho')).toBeDefined();
    expect(catalogo.avisosDeVencimento).toEqual([
      { itemId: 'velho', origem: 'conteudo/itens/velho.md', conferidoEm: '2026-01-10', dias: 343 },
    ]);
  });

  it('recusa "combina com" que aponta para item inexistente, dizendo o arquivo', () => {
    const dados = dadosValidos();
    const problemas = problemasDe({
      ...dados,
      itens: [item('alfa', { combina: ['fantasma'] }), ...dados.itens.slice(1)],
    });
    expect(problemas).toContainEqual({
      origem: 'conteudo/itens/alfa.md',
      campo: 'combina',
      mensagem: 'aponta para um item que não existe: fantasma',
    });
  });

  it('recusa kit que aponta para item inexistente', () => {
    const problemas = problemasDe(dadosValidos({ kits: [kit('site', ['fantasma'])] }));
    expect(problemas).toContainEqual(
      expect.objectContaining({ origem: 'conteudo/kits.md#site', campo: 'itens' }),
    );
  });

  it('recusa id repetido e diz onde está o outro', () => {
    const dados = dadosValidos();
    const problemas = problemasDe({
      ...dados,
      itens: [...dados.itens, bruto('alfa', camposDeItem(), 'conteudo/itens/copia/alfa.md')],
    });
    expect(problemas).toContainEqual(
      expect.objectContaining({
        origem: 'conteudo/itens/copia/alfa.md',
        mensagem: 'item repetido, já existe em conteudo/itens/alfa.md',
      }),
    );
  });

  it('exige as nove categorias e recusa categoria desconhecida', () => {
    const faltando = problemasDe(dadosValidos({ categorias: categorias().slice(1) }));
    expect(faltando).toContainEqual(
      expect.objectContaining({ campo: 'conteudo', mensagem: 'categoria prevista não encontrada' }),
    );
    const desconhecida = problemasDe(
      dadosValidos({
        categorias: [
          ...categorias(),
          bruto('culinaria', { nome: 'C', descricao: 'D' }, 'conteudo/categorias.md#culinaria'),
        ],
      }),
    );
    expect(desconhecida).toContainEqual(
      expect.objectContaining({ campo: 'id', origem: 'conteudo/categorias.md#culinaria' }),
    );
  });

  it('recusa catálogo sem kits e link de comunidade que não é https', () => {
    expect(problemasDe(dadosValidos({ kits: [] }))).toContainEqual(
      expect.objectContaining({ campo: 'kits' }),
    );
    expect(
      problemasDe(
        dadosValidos({
          site: bruto('site', { comunidade_url: 'http://x.com' }, 'conteudo/site.md'),
        }),
      ),
    ).toContainEqual(
      expect.objectContaining({ origem: 'conteudo/site.md', campo: 'comunidade_url' }),
    );
  });

  it('junta os problemas de todos os arquivos numa mensagem só', () => {
    const dados = dadosValidos();
    try {
      Catalogo.montar(
        {
          ...dados,
          itens: [item('a', { nome: '' }), item('b', { tipo: 'x' })],
          kits: [kit('k', ['fantasma'])],
        },
        HOJE,
      );
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(CatalogoInvalido);
      const mensagem = (error as CatalogoInvalido).message;
      expect(mensagem).toContain('conteudo/itens/a.md: nome');
      expect(mensagem).toContain('conteudo/itens/b.md: tipo');
      expect(mensagem).toContain('conteudo/kits.md#k: itens');
    }
  });
});
