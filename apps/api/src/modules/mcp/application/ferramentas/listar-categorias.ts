import type { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import type { RequestContext } from '../../../../shared/context.js';
import type { CasosDoCatalogo } from '../../../catalogo/application/casos-do-catalogo.js';
import { executarFerramenta } from './resposta.js';

export function registrarListarCategorias(
  servidor: McpServer,
  casos: CasosDoCatalogo,
  ctx: RequestContext,
): void {
  servidor.registerTool(
    'listar_categorias',
    {
      description:
        'Lista as nove categorias do catálogo da Diglion (o que a pessoa quer fazer) com quantos itens cada uma tem.',
      inputSchema: z.object({}),
    },
    () => executarFerramenta(() => casos.listarCategorias.execute({}, ctx)),
  );
}
