import { normalizar, palavrasDe } from './busca.js';
import type { Catalogo } from './catalogo.js';
import type { Item } from './item.js';
import type { Kit } from './kit.js';

export interface Recomendacao {
  readonly item: Item;
  readonly motivo: string;
  readonly kit: Kit | null;
}

export interface PedidoDeRecomendacao {
  readonly projeto: string;
  readonly jaTenho?: readonly string[];
}

export interface ResultadoDaRecomendacao {
  readonly recomendacoes: readonly Recomendacao[];
  readonly perguntasPendentes: readonly string[];
  readonly nadaServe: boolean;
}

export const MAXIMO_DE_ITENS = 12;
export const KIT_DE_SISTEMA = 'sistema';
export const KITS_DE_CONTEUDO = ['conteudo'] as const;
export const KITS_DE_CODIGO = ['sistema', 'site'] as const;

export const PERGUNTA_DO_TIPO =
  'Que tipo de projeto é: um site, conteúdo para as redes, um sistema, a validação de uma ideia de negócio ou uma automação?';
export const PERGUNTA_DA_LINGUAGEM = 'Qual a linguagem ou o framework principal do projeto?';
export const PERGUNTA_DE_CONTEUDO_OU_CODIGO =
  'O projeto é de conteúdo (texto, vídeo, imagem) ou de código?';
export const PERGUNTA_DE_DETALHE = 'Conte um pouco mais: o que o projeto faz e para quem?';

const MINIMO_DE_PALAVRAS = 3;
const TAMANHO_MINIMO_DO_TERMO = 4;

const PALAVRAS_SEM_VALOR = new Set([
  'para',
  'uma',
  'umas',
  'uns',
  'quero',
  'vou',
  'fazer',
  'criar',
  'preciso',
  'projeto',
  'algo',
  'coisa',
  'com',
  'sobre',
  'como',
  'minha',
  'meu',
  'meus',
  'minhas',
  'ajuda',
  'estou',
  'tenho',
  'queria',
  'gostaria',
  'montar',
  'seria',
  'esse',
  'essa',
  'isso',
  'novo',
  'nova',
  'pode',
  'poderia',
  'desse',
  'dessa',
  'dele',
  'dela',
  'ficar',
  'tenha',
  'seja',
  'claude',
]);

const LINGUAGENS = new Set([
  'typescript',
  'javascript',
  'python',
  'java',
  'kotlin',
  'swift',
  'dart',
  'flutter',
  'php',
  'ruby',
  'rails',
  'go',
  'golang',
  'rust',
  'csharp',
  'dotnet',
  'net',
  'react',
  'next',
  'nextjs',
  'node',
  'nodejs',
  'vue',
  'angular',
  'django',
  'laravel',
  'c',
]);

interface KitAchado {
  readonly kit: Kit;
  readonly sinais: readonly string[];
}

function sinalBate(palavra: string, sinal: string): boolean {
  if (palavra === sinal) return true;
  return sinal.length >= TAMANHO_MINIMO_DO_TERMO && palavra.startsWith(sinal);
}

function kitsAchados(catalogo: Catalogo, palavras: readonly string[]): KitAchado[] {
  const achados: KitAchado[] = [];
  for (const kit of catalogo.kits) {
    const sinais = new Map<string, string>();
    for (const sinal of kit.sinais) {
      const normal = normalizar(sinal);
      if (!sinais.has(normal) && palavras.some((palavra) => sinalBate(palavra, normal)))
        sinais.set(normal, sinal);
    }
    if (sinais.size > 0) achados.push({ kit, sinais: [...sinais.values()] });
  }
  return achados.sort((a, b) => b.sinais.length - a.sinais.length);
}

function termosDoItem(item: Item): string[] {
  return palavrasDe([item.nome, ...item.apelidos].join(' '));
}

function achadosDiretos(
  catalogo: Catalogo,
  palavras: readonly string[],
): { item: Item; termo: string }[] {
  const termos = [...new Set(palavras)].filter(
    (palavra) => palavra.length >= TAMANHO_MINIMO_DO_TERMO && !PALAVRAS_SEM_VALOR.has(palavra),
  );
  const achados: { item: Item; termo: string }[] = [];
  for (const item of catalogo.itens) {
    const doItem = termosDoItem(item);
    const termo = termos.find((candidato) => doItem.includes(candidato));
    if (termo !== undefined) achados.push({ item, termo });
  }
  return achados.sort(
    (a, b) =>
      Number(b.item.usamos) - Number(a.item.usamos) ||
      a.item.nome.localeCompare(b.item.nome, 'pt-BR'),
  );
}

function motivoDoKit(achado: KitAchado, item: Item): string {
  const falou = achado.sinais.map((sinal) => `"${sinal}"`).join(', ');
  return `Você falou de ${falou}, e este item faz parte do kit "${achado.kit.nome}". Quando usar: ${item.quandoUsar}`;
}

function motivoDireto(termo: string, item: Item): string {
  return `Você falou de "${termo}", que é o que este item faz. Quando usar: ${item.quandoUsar}`;
}

function perguntasFaltantes(
  achados: readonly KitAchado[],
  palavras: readonly string[],
  temAchadoDireto: boolean,
): string[] {
  const perguntas: string[] = [];
  const ids = new Set(achados.map((achado) => achado.kit.id));
  if (achados.length === 0 && !temAchadoDireto) perguntas.push(PERGUNTA_DO_TIPO);
  if (KITS_DE_CONTEUDO.some((id) => ids.has(id)) && KITS_DE_CODIGO.some((id) => ids.has(id))) {
    perguntas.push(PERGUNTA_DE_CONTEUDO_OU_CODIGO);
  }
  if (ids.has(KIT_DE_SISTEMA) && !palavras.some((palavra) => LINGUAGENS.has(palavra))) {
    perguntas.push(PERGUNTA_DA_LINGUAGEM);
  }
  if (palavras.length < MINIMO_DE_PALAVRAS && perguntas.length === 0)
    perguntas.push(PERGUNTA_DE_DETALHE);
  return perguntas;
}

export function recomendar(
  catalogo: Catalogo,
  pedido: PedidoDeRecomendacao,
): ResultadoDaRecomendacao {
  const palavras = palavrasDe(pedido.projeto);
  const achados = kitsAchados(catalogo, palavras);
  const diretos = achadosDiretos(catalogo, palavras);
  const jaTem = new Set(pedido.jaTenho ?? []);

  const sinaisDosKits = achados.flatMap((achado) => achado.kit.sinais.map(normalizar));
  const ehSinal = (termo: string): boolean =>
    sinaisDosKits.some((sinal) => sinalBate(termo, sinal));
  const doKit = achados.flatMap((achado) =>
    catalogo.itensDoKit(achado.kit).map((item) => ({ item, achado })),
  );
  const idsDoKit = new Set(doKit.map(({ item }) => item.id));
  const especificos = diretos.filter(
    ({ item, termo }) => !idsDoKit.has(item.id) && !ehSinal(termo),
  );
  const genericos = diretos.filter(({ item, termo }) => !idsDoKit.has(item.id) && ehSinal(termo));

  const lista = new Map<string, Recomendacao>();
  for (const { item, termo } of especificos) {
    lista.set(item.id, { item, motivo: motivoDireto(termo, item), kit: null });
  }
  for (const { item, achado } of doKit) {
    if (!lista.has(item.id))
      lista.set(item.id, { item, motivo: motivoDoKit(achado, item), kit: achado.kit });
  }
  for (const { item, termo } of genericos) {
    lista.set(item.id, { item, motivo: motivoDireto(termo, item), kit: null });
  }

  const recomendacoes = [...lista.values()]
    .filter(({ item }) => !jaTem.has(item.id))
    .slice(0, MAXIMO_DE_ITENS);

  return {
    recomendacoes,
    perguntasPendentes: perguntasFaltantes(achados, palavras, diretos.length > 0),
    nadaServe: lista.size === 0,
  };
}
