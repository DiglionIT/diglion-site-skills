import { z } from 'zod';
import { defineUseCase, type UseCase } from '../../../../../shared/use-case/pipeline.js';
import { recomendar } from '../../../domain/recomendacao.js';
import type { FonteDoCatalogo } from '../../portas/fonte-do-catalogo.js';
import { paraResumo, type ItemResumo } from '../itens/item-resumo.js';

export const recomendarSchema = z.object({
  projeto: z.string().trim().min(1).max(2000),
  ja_tenho: z.array(z.string().min(1).max(80)).max(50).default([]),
});

export interface ItemRecomendado {
  readonly item: ItemResumo;
  readonly motivo: string;
  readonly kit: { readonly id: string; readonly nome: string } | null;
}

export interface Recomendados {
  readonly itens: readonly ItemRecomendado[];
  readonly perguntas_pendentes: readonly string[];
  readonly comunidade_url: string | null;
}

export function criarRecomendar(deps: { fonte: FonteDoCatalogo }): UseCase<Recomendados> {
  return defineUseCase({
    name: 'recomendar',
    kind: 'query',
    schema: recomendarSchema,
    async handler({ input }) {
      const catalogo = await deps.fonte.carregar();
      const resultado = recomendar(catalogo, { projeto: input.projeto, jaTenho: input.ja_tenho });
      return {
        itens: resultado.recomendacoes.map(({ item, motivo, kit }) => ({
          item: paraResumo(item),
          motivo,
          kit: kit === null ? null : { id: kit.id, nome: kit.nome },
        })),
        perguntas_pendentes: resultado.perguntasPendentes,
        comunidade_url: resultado.nadaServe ? catalogo.site.comunidadeUrl : null,
      };
    },
  });
}
