import { NotFound } from '../../../shared/errors/index.js';

export const CodigosDoCatalogo = {
  ItemNaoEncontrado: 'catalogo.item_nao_encontrado',
  KitNaoEncontrado: 'catalogo.kit_nao_encontrado',
} as const;

export class ItemNaoEncontrado extends NotFound {
  constructor(parecidos: readonly string[]) {
    super({
      code: CodigosDoCatalogo.ItemNaoEncontrado,
      title: 'Item não encontrado',
      extensions: { parecidos },
    });
  }
}

export class KitNaoEncontrado extends NotFound {
  constructor(parecidos: readonly string[]) {
    super({
      code: CodigosDoCatalogo.KitNaoEncontrado,
      title: 'Kit não encontrado',
      extensions: { parecidos },
    });
  }
}
