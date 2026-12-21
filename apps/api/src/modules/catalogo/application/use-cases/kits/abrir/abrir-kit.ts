import { z } from 'zod';
import { defineUseCase, type UseCase } from '../../../../../../shared/use-case/pipeline.js';
import { parecidos } from '../../../../domain/parecidos.js';
import { KitNaoEncontrado } from '../../../erros.js';
import type { FonteDoCatalogo } from '../../../portas/fonte-do-catalogo.js';
import { paraResumo, type ItemResumo } from '../../itens/item-resumo.js';
import type { KitResumo } from '../listar/listar-kits.js';

export interface KitAberto extends KitResumo {
  readonly itens: readonly ItemResumo[];
}

export function criarAbrirKit(deps: { fonte: FonteDoCatalogo }): UseCase<KitAberto> {
  return defineUseCase({
    name: 'abrir-kit',
    kind: 'query',
    schema: z.object({ id: z.string().min(1) }),
    async handler({ input }) {
      const catalogo = await deps.fonte.carregar();
      const kit = catalogo.kit(input.id);
      if (kit === undefined) {
        throw new KitNaoEncontrado(
          parecidos(
            input.id,
            catalogo.kits.map((existente) => existente.id),
          ),
        );
      }
      const itens = catalogo.itensDoKit(kit).map(paraResumo);
      return { id: kit.id, nome: kit.nome, descricao: kit.descricao, total: itens.length, itens };
    },
  });
}
