import type { Catalogo } from '../../../domain/catalogo.js';
import type { Item } from '../../../domain/item.js';
import { paraResumo, type ItemResumo } from './item-resumo.js';

export interface ItemDetalhado extends ItemResumo {
  readonly quando_usar: string;
  readonly conferido_em: string;
  readonly combina: readonly ItemResumo[];
  readonly kits: readonly { readonly id: string; readonly nome: string }[];
}

export function paraDetalhe(catalogo: Catalogo, item: Item): ItemDetalhado {
  return {
    ...paraResumo(item),
    quando_usar: item.quandoUsar,
    conferido_em: item.conferidoEm,
    combina: catalogo.combinaCom(item).map(paraResumo),
    kits: catalogo.kitsDoItem(item.id).map((kit) => ({ id: kit.id, nome: kit.nome })),
  };
}
