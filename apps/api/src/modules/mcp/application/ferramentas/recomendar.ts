import type { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import type { RequestContext } from '../../../../shared/context.js';
import type { CasosDoCatalogo } from '../../../catalogo/application/casos-do-catalogo.js';
import { recomendarSchema } from '../../../catalogo/application/use-cases/recomendar/recomendar.js';
import { executarFerramenta } from './resposta.js';

export function registrarRecomendar(
  servidor: McpServer,
  casos: CasosDoCatalogo,
  ctx: RequestContext,
): void {
  servidor.registerTool(
    'recomendar',
    {
      description:
        'A partir da descrição do projeto da pessoa, devolve a lista ordenada de itens do catálogo que servem, com o motivo de cada um e os comandos. Se a descrição for vaga, devolve perguntas_pendentes: faça essas perguntas à pessoa e chame de novo com as respostas no texto do projeto. Se nada servir, devolve o link da comunidade para a pessoa sugerir o item.',
      inputSchema: z.object({
        projeto: recomendarSchema.shape.projeto.describe(
          'O que a pessoa vai construir, com as palavras dela; inclua linguagem e tipo de projeto se souber',
        ),
        ja_tenho: z
          .array(z.string().trim().min(1).max(80))
          .max(50)
          .optional()
          .describe('Nomes ou ids de itens que a pessoa já tem instalados; saem da lista'),
      }),
    },
    ({ projeto, ja_tenho }) =>
      executarFerramenta(() =>
        casos.recomendar.execute({ projeto, ...(ja_tenho !== undefined && { ja_tenho }) }, ctx),
      ),
  );
}
