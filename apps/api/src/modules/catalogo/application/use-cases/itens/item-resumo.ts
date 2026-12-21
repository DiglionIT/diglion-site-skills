import type { CategoriaId } from '../../../domain/categoria.js';
import type { Custo, Item, Tipo } from '../../../domain/item.js';

export interface ItemResumo {
  readonly id: string;
  readonly nome: string;
  readonly tipo: Tipo;
  readonly categorias: readonly CategoriaId[];
  readonly custo: Custo;
  readonly usamos: boolean;
  readonly o_que_faz: string;
  readonly link: string;
  readonly instalar: string | null;
}

export function paraResumo(item: Item): ItemResumo {
  if (item.link === null) {
    throw new Error(`o item ${item.id} está em conferência e não pode ser listado`);
  }
  return {
    id: item.id,
    nome: item.nome,
    tipo: item.tipo,
    categorias: item.categorias,
    custo: item.custo,
    usamos: item.usamos,
    o_que_faz: item.oQueFaz,
    link: item.link,
    instalar: item.instalar,
  };
}
