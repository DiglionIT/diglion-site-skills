import { z } from 'zod';
import { defineUseCase, type UseCase } from '../../../../../../shared/use-case/pipeline.js';
import type { CategoriaId } from '../../../../domain/categoria.js';
import type { FonteDoCatalogo } from '../../../portas/fonte-do-catalogo.js';

export interface CategoriaComContagem {
  readonly id: CategoriaId;
  readonly nome: string;
  readonly descricao: string;
  readonly total: number;
}

export interface CategoriasListadas {
  readonly categorias: readonly CategoriaComContagem[];
}

export function criarListarCategorias(deps: {
  fonte: FonteDoCatalogo;
}): UseCase<CategoriasListadas> {
  return defineUseCase({
    name: 'listar-categorias',
    kind: 'query',
    schema: z.object({}),
    async handler() {
      const catalogo = await deps.fonte.carregar();
      return {
        categorias: catalogo.categoriasComTotal().map(({ categoria, total }) => ({
          id: categoria.id,
          nome: categoria.nome,
          descricao: categoria.descricao,
          total,
        })),
      };
    },
  });
}
