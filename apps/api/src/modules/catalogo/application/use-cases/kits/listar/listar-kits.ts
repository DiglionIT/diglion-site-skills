import { z } from 'zod';
import { defineUseCase, type UseCase } from '../../../../../../shared/use-case/pipeline.js';
import type { FonteDoCatalogo } from '../../../portas/fonte-do-catalogo.js';

export interface KitResumo {
  readonly id: string;
  readonly nome: string;
  readonly descricao: string;
  readonly total: number;
}

export interface KitsListados {
  readonly kits: readonly KitResumo[];
}

export function criarListarKits(deps: { fonte: FonteDoCatalogo }): UseCase<KitsListados> {
  return defineUseCase({
    name: 'listar-kits',
    kind: 'query',
    schema: z.object({}),
    async handler() {
      const catalogo = await deps.fonte.carregar();
      return {
        kits: catalogo.kits.map((kit) => ({
          id: kit.id,
          nome: kit.nome,
          descricao: kit.descricao,
          total: catalogo.itensDoKit(kit).length,
        })),
      };
    },
  });
}
