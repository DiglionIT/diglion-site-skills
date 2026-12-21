import type { BoundUseCase, PipelineDeps } from '../../../shared/use-case/pipeline.js';
import type { FonteDoCatalogo } from './portas/fonte-do-catalogo.js';
import { criarExportarJson, type CatalogoCompleto } from './use-cases/exportar/exportar-json.js';
import { criarExportarLlms } from './use-cases/exportar/exportar-llms.js';
import {
  criarListarCategorias,
  type CategoriasListadas,
} from './use-cases/categorias/listar/listar-categorias.js';
import { criarBuscarItens, type ItensEncontrados } from './use-cases/itens/buscar/buscar-itens.js';
import { criarDetalharItem } from './use-cases/itens/detalhar/detalhar-item.js';
import type { ItemDetalhado } from './use-cases/itens/item-detalhado.js';
import { criarAbrirKit, type KitAberto } from './use-cases/kits/abrir/abrir-kit.js';
import { criarListarKits, type KitsListados } from './use-cases/kits/listar/listar-kits.js';
import { criarRecomendar, type Recomendados } from './use-cases/recomendar/recomendar.js';
import { criarLerSite, type SiteLido } from './use-cases/site/ler/ler-site.js';

export interface CasosDoCatalogo {
  readonly listarCategorias: BoundUseCase<CategoriasListadas>;
  readonly buscarItens: BoundUseCase<ItensEncontrados>;
  readonly detalharItem: BoundUseCase<ItemDetalhado>;
  readonly listarKits: BoundUseCase<KitsListados>;
  readonly abrirKit: BoundUseCase<KitAberto>;
  readonly recomendar: BoundUseCase<Recomendados>;
  readonly lerSite: BoundUseCase<SiteLido>;
  readonly exportarLlms: BoundUseCase<string>;
  readonly exportarJson: BoundUseCase<CatalogoCompleto>;
}

export function criarCasosDoCatalogo(deps: {
  fonte: FonteDoCatalogo;
  pipeline: PipelineDeps;
}): CasosDoCatalogo {
  const { fonte, pipeline } = deps;
  return {
    listarCategorias: criarListarCategorias({ fonte }).bind(pipeline),
    buscarItens: criarBuscarItens({ fonte }).bind(pipeline),
    detalharItem: criarDetalharItem({ fonte }).bind(pipeline),
    listarKits: criarListarKits({ fonte }).bind(pipeline),
    abrirKit: criarAbrirKit({ fonte }).bind(pipeline),
    recomendar: criarRecomendar({ fonte }).bind(pipeline),
    lerSite: criarLerSite({ fonte }).bind(pipeline),
    exportarLlms: criarExportarLlms({ fonte }).bind(pipeline),
    exportarJson: criarExportarJson({ fonte }).bind(pipeline),
  };
}
