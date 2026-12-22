import { ehCategoriaId, type CategoriaId } from './categoria.js';
import {
  idValido,
  linkHttps,
  lerLista,
  lerTexto,
  type Bruto,
  type ProblemaDeConferencia,
  type Resultado,
} from './conferencia.js';

export const TIPOS = ['skill', 'repositorio', 'mcp', 'site', 'ferramenta'] as const;
export const CUSTOS = ['gratis', 'freemium', 'pago'] as const;

export type Tipo = (typeof TIPOS)[number];
export type Custo = (typeof CUSTOS)[number];

export const DIAS_ATE_VENCER = 90;
const MS_POR_DIA = 86_400_000;
const DATA = /^\d{4}-\d{2}-\d{2}$/;
const CONTROLE_OU_INVISIVEL = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u;

export interface Item {
  readonly id: string;
  readonly nome: string;
  readonly tipo: Tipo;
  readonly categorias: readonly CategoriaId[];
  readonly custo: Custo;
  readonly link: string | null;
  readonly instalar: string | null;
  readonly usamos: boolean;
  readonly combina: readonly string[];
  readonly apelidos: readonly string[];
  readonly conferidoEm: string;
  readonly oQueFaz: string;
  readonly quandoUsar: string;
  readonly emConferencia: boolean;
}

export interface ItemVencido {
  readonly itemId: string;
  readonly origem: string;
  readonly conferidoEm: string;
  readonly dias: number;
}

function diaDe(data: Date): string {
  return data.toISOString().slice(0, 10);
}

function lerData(valor: unknown): string | null {
  const texto = valor instanceof Date ? diaDe(valor) : valor;
  if (typeof texto !== 'string' || !DATA.test(texto)) return null;
  const data = new Date(`${texto}T00:00:00Z`);
  return Number.isNaN(data.getTime()) || diaDe(data) !== texto ? null : texto;
}

function lerEscolha<T extends string>(
  valor: unknown,
  opcoes: readonly T[],
  campo: string,
  origem: string,
  problemas: ProblemaDeConferencia[],
): T | null {
  if (typeof valor === 'string' && (opcoes as readonly string[]).includes(valor)) return valor as T;
  problemas.push({
    origem,
    campo,
    mensagem:
      valor === undefined || valor === null
        ? 'campo obrigatório ausente'
        : `valor inválido, use um de: ${opcoes.join(', ')}`,
  });
  return null;
}

export function conferirItem(bruto: Bruto, hoje: Date): Resultado<Item> {
  const { origem, campos } = bruto;
  const problemas: ProblemaDeConferencia[] = [];

  if (!idValido(bruto.id)) {
    problemas.push({
      origem,
      campo: 'id',
      mensagem: 'use minúsculas, números e hífen (nome do arquivo)',
    });
  }
  const nome = lerTexto(campos, 'nome', problemas, origem);
  const tipo = lerEscolha(campos['tipo'], TIPOS, 'tipo', origem, problemas);
  const custo = lerEscolha(campos['custo'], CUSTOS, 'custo', origem, problemas);
  const oQueFaz = lerTexto(campos, 'o_que_faz', problemas, origem);
  const quandoUsar = lerTexto(campos, 'quando_usar', problemas, origem);

  const categoriasBrutas = lerLista(campos, 'categorias', problemas, origem);
  if (categoriasBrutas.length === 0 && !problemas.some((p) => p.campo === 'categorias')) {
    problemas.push({ origem, campo: 'categorias', mensagem: 'informe ao menos uma categoria' });
  }
  const categorias: CategoriaId[] = [];
  for (const categoria of new Set(categoriasBrutas)) {
    if (ehCategoriaId(categoria)) categorias.push(categoria);
    else
      problemas.push({
        origem,
        campo: 'categorias',
        mensagem: `categoria inexistente: ${categoria}`,
      });
  }

  const combina = [...new Set(lerLista(campos, 'combina', problemas, origem))];
  if (combina.includes(bruto.id)) {
    problemas.push({ origem, campo: 'combina', mensagem: 'o item não combina consigo mesmo' });
  }
  const apelidos = lerLista(campos, 'apelidos', problemas, origem);

  if (campos['usamos'] !== undefined && typeof campos['usamos'] !== 'boolean') {
    problemas.push({ origem, campo: 'usamos', mensagem: 'deve ser true ou false' });
  }
  const instalar = campos['instalar'];
  if (
    instalar !== undefined &&
    instalar !== null &&
    (typeof instalar !== 'string' || instalar.trim() === '')
  ) {
    problemas.push({ origem, campo: 'instalar', mensagem: 'texto vazio ou inválido' });
  } else if (typeof instalar === 'string' && CONTROLE_OU_INVISIVEL.test(instalar.trim())) {
    problemas.push({
      origem,
      campo: 'instalar',
      mensagem: 'use uma única linha, sem caracteres de controle ou invisíveis',
    });
  }

  const conferidoEm = lerData(campos['conferido_em']);
  if (conferidoEm === null) {
    problemas.push({
      origem,
      campo: 'conferido_em',
      mensagem:
        campos['conferido_em'] === undefined
          ? 'campo obrigatório ausente'
          : 'use uma data válida no formato AAAA-MM-DD',
    });
  } else if (conferidoEm > diaDe(hoje)) {
    problemas.push({
      origem,
      campo: 'conferido_em',
      mensagem: 'a data de conferência está no futuro',
    });
  }

  if (problemas.length > 0 || tipo === null || custo === null || conferidoEm === null) {
    return { ok: false, problemas };
  }

  const link = linkHttps(campos['link']);
  return {
    ok: true,
    valor: {
      id: bruto.id,
      nome,
      tipo,
      categorias,
      custo,
      link,
      instalar: typeof instalar === 'string' ? instalar.trim() : null,
      usamos: campos['usamos'] === true,
      combina,
      apelidos,
      conferidoEm,
      oQueFaz,
      quandoUsar,
      emConferencia: link === null,
    },
  };
}

export function diasDesdeConferencia(item: Item, hoje: Date): number {
  const conferido = new Date(`${item.conferidoEm}T00:00:00Z`).getTime();
  const dia = new Date(`${diaDe(hoje)}T00:00:00Z`).getTime();
  return Math.round((dia - conferido) / MS_POR_DIA);
}

export function estaVencido(item: Item, hoje: Date): boolean {
  return diasDesdeConferencia(item, hoje) > DIAS_ATE_VENCER;
}
