import { McpServer } from '@modelcontextprotocol/server';
import type { RequestContext } from '../../../shared/context.js';
import type { CasosDoCatalogo } from '../../catalogo/application/casos-do-catalogo.js';
import { registrarListarCategorias } from './ferramentas/listar-categorias.js';

export type CasosDoConector = CasosDoCatalogo;

export const NOME_DO_CONECTOR = 'diglion-skills';
export const VERSAO_DO_CONECTOR = '1.0.0';

export function criarServidorMcp(casos: CasosDoCatalogo, ctx: RequestContext): McpServer {
  const servidor = new McpServer({ name: NOME_DO_CONECTOR, version: VERSAO_DO_CONECTOR });
  registrarListarCategorias(servidor, casos, ctx);
  return servidor;
}
