import {
  idValido,
  lerTexto,
  type Bruto,
  type ProblemaDeConferencia,
  type Resultado,
} from './conferencia.js';

export const CATEGORIA_IDS = [
  'conteudo',
  'programacao',
  'design',
  'seguranca',
  'automacao',
  'negocios',
  'documentos',
  'noar',
  'economia',
] as const;

export type CategoriaId = (typeof CATEGORIA_IDS)[number];

export function ehCategoriaId(valor: unknown): valor is CategoriaId {
  return typeof valor === 'string' && (CATEGORIA_IDS as readonly string[]).includes(valor);
}

export interface Categoria {
  readonly id: CategoriaId;
  readonly nome: string;
  readonly descricao: string;
}

export function conferirCategoria(bruto: Bruto): Resultado<Categoria> {
  const problemas: ProblemaDeConferencia[] = [];
  if (!idValido(bruto.id) || !ehCategoriaId(bruto.id)) {
    problemas.push({
      origem: bruto.origem,
      campo: 'id',
      mensagem: `categoria fora das nove previstas (${CATEGORIA_IDS.join(', ')})`,
    });
  }
  const nome = lerTexto(bruto.campos, 'nome', problemas, bruto.origem);
  const descricao = lerTexto(bruto.campos, 'descricao', problemas, bruto.origem);
  if (problemas.length > 0) return { ok: false, problemas };
  return { ok: true, valor: { id: bruto.id as CategoriaId, nome, descricao } };
}
