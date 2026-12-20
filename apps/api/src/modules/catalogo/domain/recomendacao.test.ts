import { describe, expect, it } from 'vitest';
import {
  HOJE,
  categorias,
  dadosValidos,
  item,
  kit,
} from '../../../../test/support/catalogo-exemplo.js';
import { Catalogo } from './catalogo.js';
import {
  MAXIMO_DE_ITENS,
  PERGUNTA_DA_LINGUAGEM,
  PERGUNTA_DE_CONTEUDO_OU_CODIGO,
  PERGUNTA_DE_DETALHE,
  PERGUNTA_DO_TIPO,
  recomendar,
} from './recomendacao.js';

const catalogo = Catalogo.montar(
  {
    categorias: categorias(),
    itens: [
      item('spec', { nome: 'Spec' }),
      item('testes', { nome: 'Testes', quando_usar: 'Antes de publicar.' }),
      item('video', { nome: 'Video', apelidos: ['reels'], quando_usar: 'Para editar.' }),
      item('strix', { nome: 'Strix', apelidos: ['pentest'], quando_usar: 'Para achar falhas.' }),
    ],
    kits: [
      kit('sistema', ['spec', 'testes'], { sinais: ['sistema', 'app'] }),
      kit('conteudo', ['video'], { sinais: ['reels', 'post'] }),
    ],
    site: dadosValidos().site,
  },
  HOJE,
);

const ids = (projeto: string, jaTenho?: string[]) =>
  recomendar(catalogo, { projeto, ...(jaTenho && { jaTenho }) }).recomendacoes.map(
    (r) => r.item.id,
  );

describe('recomendar', () => {
  it('traz os itens do kit na ordem de uso, com o motivo e o kit', () => {
    const { recomendacoes } = recomendar(catalogo, {
      projeto: 'um sistema para a clínica em Python',
    });
    expect(recomendacoes.map((r) => [r.item.id, r.kit?.id])).toEqual([
      ['spec', 'sistema'],
      ['testes', 'sistema'],
    ]);
    expect(recomendacoes[1]?.motivo).toBe(
      'Você falou de "sistema", e este item faz parte do kit "Kit sistema". Quando usar: Antes de publicar.',
    );
  });

  it('casa o plural e a caixa com o sinal do kit', () => {
    expect(ids('Meus SISTEMAS em Python')).toEqual(['spec', 'testes']);
  });

  it('tira o que a pessoa já tem, e ignora id que não existe', () => {
    expect(ids('um sistema em Python', ['spec', 'fantasma'])).toEqual(['testes']);
  });

  it('põe na frente o item que bateu direto por um apelido fora dos sinais', () => {
    const { recomendacoes } = recomendar(catalogo, {
      projeto: 'quero fazer pentest no meu app em Python',
    });
    expect(recomendacoes.map((r) => r.item.id)).toEqual(['strix', 'spec', 'testes']);
    expect(recomendacoes[0]).toMatchObject({ kit: null });
    expect(recomendacoes[0]?.motivo).toBe(
      'Você falou de "pentest", que é o que este item faz. Quando usar: Para achar falhas.',
    );
  });

  it('não repete o item que está em dois kits e não passa do máximo', () => {
    const muitos = Array.from({ length: 20 }, (_, i) => item(`i${String(i).padStart(2, '0')}`));
    const grande = Catalogo.montar(
      {
        categorias: categorias(),
        itens: muitos,
        kits: [
          kit(
            'um',
            muitos.slice(0, 10).map((m) => m.id),
            { sinais: ['alfa'] },
          ),
          kit(
            'dois',
            muitos.slice(5, 20).map((m) => m.id),
            { sinais: ['beta'] },
          ),
        ],
        site: dadosValidos().site,
      },
      HOJE,
    );
    const lista = recomendar(grande, { projeto: 'alfa e beta' }).recomendacoes.map(
      (r) => r.item.id,
    );
    expect(lista).toHaveLength(MAXIMO_DE_ITENS);
    expect(new Set(lista).size).toBe(lista.length);
  });

  describe('perguntas pendentes', () => {
    it('pergunta o tipo quando nada foi entendido', () => {
      expect(recomendar(catalogo, { projeto: 'preciso de ajuda' })).toMatchObject({
        recomendacoes: [],
        perguntasPendentes: [PERGUNTA_DO_TIPO],
        nadaServe: true,
      });
    });

    it('pergunta a linguagem quando é sistema e a linguagem não foi dita', () => {
      expect(
        recomendar(catalogo, { projeto: 'vou criar um sistema novo' }).perguntasPendentes,
      ).toEqual([PERGUNTA_DA_LINGUAGEM]);
      expect(
        recomendar(catalogo, { projeto: 'vou criar um sistema novo em Python' }).perguntasPendentes,
      ).toEqual([]);
    });

    it('pergunta se é conteúdo ou código quando os dois aparecem', () => {
      const catalogoComSite = Catalogo.montar(
        {
          categorias: categorias(),
          itens: [item('a'), item('b')],
          kits: [
            kit('conteudo', ['a'], { sinais: ['reels'] }),
            kit('site', ['b'], { sinais: ['loja'] }),
          ],
          site: dadosValidos().site,
        },
        HOJE,
      );
      expect(
        recomendar(catalogoComSite, { projeto: 'reels para divulgar a loja' }).perguntasPendentes,
      ).toEqual([PERGUNTA_DE_CONTEUDO_OU_CODIGO]);
    });

    it('pede mais detalhe quando a descrição é curta demais, mesmo que algo tenha batido', () => {
      expect(recomendar(catalogo, { projeto: 'reels' }).perguntasPendentes).toEqual([
        PERGUNTA_DE_DETALHE,
      ]);
    });
  });

  it('só diz que nada serve quando nada bateu, e não quando a pessoa já tem tudo', () => {
    expect(recomendar(catalogo, { projeto: 'plano de dieta' }).nadaServe).toBe(true);
    const todos = recomendar(catalogo, {
      projeto: 'um sistema em Python',
      jaTenho: ['spec', 'testes'],
    });
    expect(todos).toMatchObject({ recomendacoes: [], nadaServe: false });
  });

  it('não mostra item escondido por falta de link', () => {
    const base = Catalogo.montar(
      {
        categorias: categorias(),
        itens: [item('ok'), item('oculto', { link: undefined })],
        kits: [kit('sistema', ['oculto', 'ok'], { sinais: ['sistema'] })],
        site: dadosValidos().site,
      },
      HOJE,
    );
    expect(recomendar(base, { projeto: 'um sistema' }).recomendacoes.map((r) => r.item.id)).toEqual(
      ['ok'],
    );
  });
});
