import { z } from 'zod';
import { defineUseCase, type UseCase } from '../../../../../../shared/use-case/pipeline.js';
import { parecidos } from '../../../../domain/parecidos.js';
import { ItemNaoEncontrado } from '../../../erros.js';
import type { FonteDoCatalogo } from '../../../portas/fonte-do-catalogo.js';
import { paraResumo, type ItemResumo } from '../item-resumo.js';

export interface ItemDetalhado extends ItemResumo {
  readonly quando_usar: string;
  readonly conferido_em: string;
  readonly combina: readonly ItemResumo[];
  readonly kits: readonly { readonly id: string; readonly nome: string }[];
}

export function criarDetalharItem(deps: { fonte: FonteDoCatalogo }): UseCase<ItemDetalhado> {
  return defineUseCase({
    name: 'detalhar-item',
    kind: 'query',
    schema: z.object({ id: z.string().min(1) }),
    async handler({ input }) {
      const catalogo = await deps.fonte.carregar();
      const item = catalogo.item(input.id);
      if (item === undefined) {
        throw new ItemNaoEncontrado(
          parecidos(
            input.id,
            catalogo.itens.map((existente) => existente.id),
          ),
        );
      }
      return {
        ...paraResumo(item),
        quando_usar: item.quandoUsar,
        conferido_em: item.conferidoEm,
        combina: catalogo.combinaCom(item).map(paraResumo),
        kits: catalogo.kitsDoItem(item.id).map((kit) => ({ id: kit.id, nome: kit.nome })),
      };
    },
  });
}
