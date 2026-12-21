import type { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import type { RequestContext } from '../../../../shared/context.js';
import type { CasosDoCatalogo } from '../../../catalogo/application/casos-do-catalogo.js';
import { executarFerramenta } from './resposta.js';

export function registrarDetalhar(
  servidor: McpServer,
  casos: CasosDoCatalogo,
  ctx: RequestContext,
): void {
  servidor.registerTool(
    'detalhar',
    {
      description:
        'Devolve o item completo: o que faz, quando usar, comando de instalação, link, itens que combinam e kits em que está. Se o id não existir, devolve ids parecidos.',
      inputSchema: z.object({
        id: z.string().trim().min(1).max(80).describe('O id do item, como vem em buscar'),
      }),
    },
    ({ id }) => executarFerramenta(() => casos.detalharItem.execute({ id }, ctx)),
  );
}
