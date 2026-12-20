import { z } from 'zod';
import { defineUseCase, type UseCase } from '../../../../../shared/use-case/pipeline.js';
import type { FonteDoCatalogo } from '../../portas/fonte-do-catalogo.js';
import { paraDetalhe, type ItemDetalhado } from '../itens/item-detalhado.js';
import type { CategoriaComContagem } from '../categorias/listar/listar-categorias.js';
import type { KitResumo } from '../kits/listar/listar-kits.js';

export interface CatalogoCompleto {
  readonly categorias: readonly CategoriaComContagem[];
  readonly kits: readonly (KitResumo & { readonly itens: readonly string[] })[];
  readonly itens: readonly ItemDetalhado[];
}

export function criarExportarJson(deps: { fonte: FonteDoCatalogo }): UseCase<CatalogoCompleto> {
  return defineUseCase({
    name: 'exportar-json',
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
        kits: catalogo.kits.map((kit) => {
          const itens = catalogo.itensDoKit(kit);
          return {
            id: kit.id,
            nome: kit.nome,
            descricao: kit.descricao,
            total: itens.length,
            itens: itens.map((item) => item.id),
          };
        }),
        itens: catalogo.itens.map((item) => paraDetalhe(catalogo, item)),
      };
    },
  });
}
