import { z } from 'zod';
import { defineUseCase, type UseCase } from '../../../../../../shared/use-case/pipeline.js';
import { buscar, sugerir, type Sugestoes } from '../../../../domain/busca.js';
import { CATEGORIA_IDS } from '../../../../domain/categoria.js';
import { CUSTOS, TIPOS } from '../../../../domain/item.js';
import type { FonteDoCatalogo } from '../../../portas/fonte-do-catalogo.js';
import { paraResumo, type ItemResumo } from '../item-resumo.js';

export const POR_PAGINA_PADRAO = 20;
export const POR_PAGINA_MAXIMO = 100;

export const buscarItensSchema = z.object({
  busca: z.string().trim().min(1).max(100).optional(),
  tipo: z.enum(TIPOS).optional(),
  custo: z.enum(CUSTOS).optional(),
  usamos: z.stringbool().optional(),
  categoria: z.enum(CATEGORIA_IDS).optional(),
  pagina: z.coerce.number().int().min(1).default(1),
  por_pagina: z.coerce.number().int().min(1).max(POR_PAGINA_MAXIMO).default(POR_PAGINA_PADRAO),
});

export interface ItensEncontrados {
  readonly itens: readonly ItemResumo[];
  readonly pagina: number;
  readonly por_pagina: number;
  readonly total: number;
  readonly sugestoes?: Sugestoes;
}

export function criarBuscarItens(deps: { fonte: FonteDoCatalogo }): UseCase<ItensEncontrados> {
  return defineUseCase({
    name: 'buscar-itens',
    kind: 'query',
    schema: buscarItensSchema,
    async handler({ input }) {
      const catalogo = await deps.fonte.carregar();
      const achados = buscar(catalogo, {
        ...(input.busca !== undefined && { texto: input.busca }),
        ...(input.tipo !== undefined && { tipo: input.tipo }),
        ...(input.custo !== undefined && { custo: input.custo }),
        ...(input.usamos !== undefined && { usamos: input.usamos }),
        ...(input.categoria !== undefined && { categoria: input.categoria }),
      });
      const inicio = (input.pagina - 1) * input.por_pagina;
      const pagina = {
        itens: achados.slice(inicio, inicio + input.por_pagina).map(paraResumo),
        pagina: input.pagina,
        por_pagina: input.por_pagina,
        total: achados.length,
      };
      return achados.length === 0
        ? { ...pagina, sugestoes: sugerir(catalogo, input.busca) }
        : pagina;
    },
  });
}
