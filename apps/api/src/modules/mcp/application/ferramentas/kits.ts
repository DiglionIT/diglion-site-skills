import type { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import type { RequestContext } from '../../../../shared/context.js';
import type { CasosDoCatalogo } from '../../../catalogo/application/casos-do-catalogo.js';
import { executarFerramenta } from './resposta.js';

export function registrarKits(
  servidor: McpServer,
  casos: CasosDoCatalogo,
  ctx: RequestContext,
): void {
  servidor.registerTool(
    'listar_kits',
    {
      description:
        'Lista os kits prontos (pacotes de itens em ordem de uso para uma tarefa, como criar um site) com quantos itens cada um tem.',
      inputSchema: z.object({}),
    },
    () => executarFerramenta(() => casos.listarKits.execute({}, ctx)),
  );

  servidor.registerTool(
    'abrir_kit',
    {
      description:
        'Abre um kit pronto e devolve os itens na ordem em que devem ser instalados. Se o id não existir, devolve ids parecidos.',
      inputSchema: z.object({
        id: z.string().trim().min(1).max(80).describe('O id do kit, como vem em listar_kits'),
      }),
    },
    ({ id }) => executarFerramenta(() => casos.abrirKit.execute({ id }, ctx)),
  );
}
