import { describe, expect, it } from 'vitest';
import {
  HOJE,
  categorias,
  dadosValidos,
  item,
  kit,
} from '../../../../test/support/catalogo-exemplo.js';
import { buscar, normalizar, palavrasDe, sugerir } from './busca.js';
import { Catalogo } from './catalogo.js';

function catalogoDe(...itens: ReturnType<typeof item>[]): Catalogo {
  return Catalogo.montar(
    {
      categorias: categorias(),
      itens,
      kits: [kit('k', [itens[0]?.id ?? 'x'])],
      site: dadosValidos().site,
    },
    HOJE,
  );
}

const catalogo = catalogoDe(
  item('humanizer', {
    usamos: false,
    nome: 'Humanizer',
    categorias: ['conteudo'],
    o_que_faz: 'Reescreve um texto tirando os sinais de escrito por IA.',
    apelidos: ['texto', 'legenda', 'copy'],
  }),
  item('whisperx', {
    usamos: false,
    nome: 'WhisperX',
    tipo: 'repositorio',
    categorias: ['conteudo'],
    o_que_faz: 'Transcreve áudio e gera a legenda de cada vídeo.',
    apelidos: ['transcrição', 'áudio'],
  }),
  item('claude-video', {
    nome: 'Claude Video',
    categorias: ['conteudo'],
    usamos: true,
    o_que_faz: 'Transforma um link de vídeo em quadros com hora marcada.',
    apelidos: ['vídeo', 'youtube'],
  }),
  item('strix', {
    usamos: false,
    nome: 'Strix',
    categorias: ['seguranca'],
    custo: 'freemium',
    o_que_faz: 'Agente que invade o seu app de propósito para achar falhas.',
    apelidos: ['pentest', 'invasão'],
  }),
  item('semgrep', {
    usamos: false,
    nome: 'Semgrep',
    tipo: 'ferramenta',
    categorias: ['seguranca', 'programacao'],
    custo: 'pago',
    o_que_faz: 'Procura padrões de código perigosos.',
    apelidos: ['sast', 'análise'],
  }),
);

const ids = (filtros: Parameters<typeof buscar>[1]) => buscar(catalogo, filtros).map((i) => i.id);

describe('normalizar', () => {
  it('tira acento, caixa e espaços repetidos', () => {
    expect(normalizar('  Segurança   E Vídeo ')).toBe('seguranca e video');
  });

  it('separa em palavras e aceita texto ausente', () => {
    expect(palavrasDe('Vídeo  Legenda')).toEqual(['video', 'legenda']);
    expect(palavrasDe(undefined)).toEqual([]);
  });
});

describe('buscar', () => {
  it('acha "legenda" no apelido e na explicação, com o apelido na frente', () => {
    expect(ids({ texto: 'legenda' })).toEqual(['humanizer', 'whisperx']);
  });

  it('acha "pentest" pelo apelido', () => {
    expect(ids({ texto: 'pentest' })).toEqual(['strix']);
  });

  it('acha "seguranca" sem acento pelo nome da categoria "Segurança e qualidade"', () => {
    expect(ids({ texto: 'seguranca' })).toEqual(['semgrep', 'strix']);
    expect(ids({ texto: 'segurança' })).toEqual(ids({ texto: 'seguranca' }));
  });

  it('acha "vídeo" com e sem acento, o que a Diglion usa primeiro', () => {
    expect(ids({ texto: 'vídeo' })).toEqual(['claude-video', 'whisperx']);
    expect(ids({ texto: 'VIDEO' })).toEqual(['claude-video', 'whisperx']);
  });

  it('exige todas as palavras da busca', () => {
    expect(ids({ texto: 'video legenda' })).toEqual(['whisperx']);
    expect(ids({ texto: 'video pentest' })).toEqual([]);
  });

  it('o nome pesa mais que o apelido, que pesa mais que a explicação', () => {
    const base = catalogoDe(
      item('a-explica', { nome: 'Zeta', o_que_faz: 'Cuida do foco.', apelidos: [] }),
      item('b-apelido', { nome: 'Beta', o_que_faz: 'Outra coisa.', apelidos: ['foco'] }),
      item('c-nome', { nome: 'Foco', o_que_faz: 'Outra coisa ainda.', apelidos: [] }),
    );
    expect(buscar(base, { texto: 'foco' }).map((i) => i.id)).toEqual([
      'c-nome',
      'b-apelido',
      'a-explica',
    ]);
  });

  it('"Usamos na Diglion" desempata e depois vale a ordem alfabética', () => {
    const base = catalogoDe(
      item('b', { nome: 'Beta', usamos: false }),
      item('a', { nome: 'Alfa', usamos: false }),
      item('z', { nome: 'Zeta', usamos: true }),
    );
    expect(buscar(base, {}).map((i) => i.id)).toEqual(['z', 'a', 'b']);
  });

  it('sem texto lista tudo, com os que a Diglion usa primeiro', () => {
    const resultado = ids({});
    expect(resultado).toHaveLength(5);
    expect(resultado[0]).toBe('claude-video');
  });

  it('filtra por custo', () => {
    expect(ids({ custo: 'pago' })).toEqual(['semgrep']);
    expect(ids({ custo: 'freemium' })).toEqual(['strix']);
    expect(ids({ texto: 'seguranca', custo: 'gratis' })).toEqual([]);
  });

  it('filtra por tipo, por "usamos" e por categoria (item em duas aparece nas duas)', () => {
    expect(ids({ tipo: 'repositorio' })).toEqual(['whisperx']);
    expect(ids({ usamos: true })).toEqual(['claude-video']);
    expect(ids({ usamos: false })).toHaveLength(4);
    expect(ids({ categoria: 'programacao' })).toEqual(['semgrep']);
    expect(ids({ categoria: 'seguranca' })).toEqual(['semgrep', 'strix']);
  });

  it('combina texto com filtros', () => {
    expect(ids({ texto: 'seguranca', tipo: 'ferramenta' })).toEqual(['semgrep']);
  });

  it('não devolve item escondido por falta de link https', () => {
    const base = catalogoDe(
      item('ok', { nome: 'Ok' }),
      item('oculto', { nome: 'Oculto', link: 'http://x.com' }),
    );
    expect(buscar(base, { texto: 'oculto' })).toEqual([]);
  });
});

describe('sugerir', () => {
  it('sem busca não sugere nada', () => {
    expect(sugerir(catalogo, undefined)).toEqual({ categorias: [], termos: [] });
  });

  it('sugere apelidos parecidos pelo começo da palavra', () => {
    expect(sugerir(catalogo, 'pentesting').termos).toEqual(['pentest']);
  });

  it('sugere as categorias em que alguma palavra aparece', () => {
    expect(sugerir(catalogo, 'video inexistente').categorias).toEqual(['conteudo']);
  });

  it('sugere a categoria do item cujo apelido se parece com a busca', () => {
    expect(sugerir(catalogo, 'pentesting').categorias).toEqual(['seguranca']);
  });

  it('devolve vazio quando nada se parece', () => {
    expect(sugerir(catalogo, 'zzzz')).toEqual({ categorias: [], termos: [] });
  });
});
