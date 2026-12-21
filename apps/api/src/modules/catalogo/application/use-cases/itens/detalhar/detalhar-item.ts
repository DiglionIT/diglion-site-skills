import { z } from 'zod';
import { defineUseCase, type UseCase } from '../../../../../../shared/use-case/pipeline.js';
import { parecidos } from '../../../../domain/parecidos.js';
import { ItemNaoEncontrado } from '../../../erros.js';
import type { FonteDoCatalogo } from '../../../portas/fonte-do-catalogo.js';
import { paraDetalhe, type ItemDetalhado } from '../item-detalhado.js';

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
      return paraDetalhe(catalogo, item);
    },
  });
}
