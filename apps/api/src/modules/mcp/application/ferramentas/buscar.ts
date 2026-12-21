import type { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import type { RequestContext } from '../../../../shared/context.js';
import type { CasosDoCatalogo } from '../../../catalogo/application/casos-do-catalogo.js';
import { buscarItensSchema } from '../../../catalogo/application/use-cases/itens/buscar/buscar-itens.js';
import { executarFerramenta } from './resposta.js';

export const MAXIMO_DE_ITENS_NA_BUSCA = 10;

export function registrarBuscar(
  servidor: McpServer,
  casos: CasosDoCatalogo,
  ctx: RequestContext,
): void {
  servidor.registerTool(
    'buscar',
    {
      description:
        'Busca itens do catálogo (skills, repositórios, conectores MCP, sites e ferramentas) pelo nome, apelido, explicação ou categoria. Devolve no máximo 10 itens resumidos; se nada servir, devolve sugestões e o link da comunidade para pedir o item.',
      inputSchema: z.object({
        texto: z
          .string()
          .trim()
          .min(1)
          .max(100)
          .describe('O que a pessoa quer fazer ou o nome do item'),
        categoria: buscarItensSchema.shape.categoria.describe(
          'Filtra por categoria (veja listar_categorias)',
        ),
        tipo: buscarItensSchema.shape.tipo.describe('Filtra por tipo de item'),
        custo: buscarItensSchema.shape.custo.describe('Filtra por custo'),
      }),
    },
    ({ texto, categoria, tipo, custo }) =>
      executarFerramenta(async () => {
        const achados = await casos.buscarItens.execute(
          {
            busca: texto,
            por_pagina: MAXIMO_DE_ITENS_NA_BUSCA,
            ...(categoria !== undefined && { categoria }),
            ...(tipo !== undefined && { tipo }),
            ...(custo !== undefined && { custo }),
          },
          ctx,
        );
        if (achados.total > 0) return { itens: achados.itens, total: achados.total };
        const site = await casos.lerSite.execute({}, ctx);
        return {
          itens: [],
          total: 0,
          sugestoes: achados.sugestoes,
          comunidade_url: site.comunidade_url,
        };
      }),
  );
}
