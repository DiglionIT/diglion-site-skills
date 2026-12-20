import type { Catalogo } from './catalogo.js';
import type { CategoriaId } from './categoria.js';
import type { Custo, Item, Tipo } from './item.js';

export interface FiltrosDeBusca {
  readonly texto?: string;
  readonly tipo?: Tipo;
  readonly custo?: Custo;
  readonly usamos?: boolean;
  readonly categoria?: CategoriaId;
}

export interface Sugestoes {
  readonly categorias: readonly CategoriaId[];
  readonly termos: readonly string[];
}

export const PESO_DO_NOME = 5;
export const PESO_DO_APELIDO = 2;
const MAXIMO_DE_SUGESTOES_DE_CATEGORIA = 3;
const MAXIMO_DE_SUGESTOES_DE_TERMO = 5;
const TAMANHO_DO_PREFIXO = 3;

export function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim();
}

export function palavrasDe(texto: string | undefined): string[] {
  return texto === undefined ? [] : normalizar(texto).split(' ').filter(Boolean);
}

interface Indexado {
  readonly item: Item;
  readonly nome: string;
  readonly apelidos: string;
  readonly tudo: string;
}

function indexar(catalogo: Catalogo, item: Item): Indexado {
  const nomesDeCategoria = item.categorias.flatMap((id) => {
    const categoria = catalogo.categorias.find((c) => c.id === id);
    return categoria === undefined ? [] : [categoria.nome];
  });
  const apelidos = normalizar(item.apelidos.join(' '));
  return {
    item,
    nome: normalizar(item.nome),
    apelidos,
    tudo: normalizar(
      [item.nome, item.oQueFaz, item.quandoUsar, item.tipo, apelidos, ...nomesDeCategoria].join(
        ' ',
      ),
    ),
  };
}

function passaNosFiltros(item: Item, filtros: FiltrosDeBusca): boolean {
  return (
    (filtros.tipo === undefined || item.tipo === filtros.tipo) &&
    (filtros.custo === undefined || item.custo === filtros.custo) &&
    (filtros.usamos === undefined || item.usamos === filtros.usamos) &&
    (filtros.categoria === undefined || item.categorias.includes(filtros.categoria))
  );
}

function pontuar(indexado: Indexado, palavras: readonly string[]): number | null {
  let pontos = 0;
  for (const palavra of palavras) {
    if (!indexado.tudo.includes(palavra)) return null;
    if (indexado.nome.includes(palavra)) pontos += PESO_DO_NOME;
    if (indexado.apelidos.includes(palavra)) pontos += PESO_DO_APELIDO;
  }
  return pontos;
}

export function buscar(catalogo: Catalogo, filtros: FiltrosDeBusca): readonly Item[] {
  const palavras = palavrasDe(filtros.texto);
  const achados: { item: Item; pontos: number }[] = [];
  for (const item of catalogo.itens) {
    if (!passaNosFiltros(item, filtros)) continue;
    const pontos = pontuar(indexar(catalogo, item), palavras);
    if (pontos !== null) achados.push({ item, pontos });
  }
  achados.sort(
    (a, b) =>
      b.pontos - a.pontos ||
      Number(b.item.usamos) - Number(a.item.usamos) ||
      a.item.nome.localeCompare(b.item.nome, 'pt-BR'),
  );
  return achados.map((achado) => achado.item);
}

export function sugerir(catalogo: Catalogo, texto: string | undefined): Sugestoes {
  const palavras = palavrasDe(texto);
  if (palavras.length === 0) return { categorias: [], termos: [] };

  const contagem = new Map<CategoriaId, number>();
  const apelidosParecidos = new Set<string>();
  for (const item of catalogo.itens) {
    const indexado = indexar(catalogo, item);
    let parecido = false;
    for (const apelido of item.apelidos) {
      const normal = normalizar(apelido);
      if (palavras.some((palavra) => compartilhaPrefixo(normal, palavra))) {
        apelidosParecidos.add(apelido);
        parecido = true;
      }
    }
    if (parecido || palavras.some((palavra) => indexado.tudo.includes(palavra))) {
      for (const categoria of item.categorias)
        contagem.set(categoria, (contagem.get(categoria) ?? 0) + 1);
    }
  }

  const categorias = [...contagem.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, MAXIMO_DE_SUGESTOES_DE_CATEGORIA)
    .map(([id]) => id);
  const termos = [...apelidosParecidos]
    .sort((a, b) => a.localeCompare(b, 'pt-BR'))
    .slice(0, MAXIMO_DE_SUGESTOES_DE_TERMO);
  return { categorias, termos };
}

function compartilhaPrefixo(a: string, b: string): boolean {
  return (
    a.length >= TAMANHO_DO_PREFIXO &&
    b.length >= TAMANHO_DO_PREFIXO &&
    a.slice(0, TAMANHO_DO_PREFIXO) === b.slice(0, TAMANHO_DO_PREFIXO)
  );
}
