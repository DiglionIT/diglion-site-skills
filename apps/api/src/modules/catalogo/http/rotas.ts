import type { FastifyInstance } from 'fastify';
import type { CasosDoCatalogo } from '../application/casos-do-catalogo.js';

interface ComId {
  readonly id: string;
}

export function registrarRotasDoCatalogo(app: FastifyInstance, casos: CasosDoCatalogo): void {
  app.get('/v1/categorias', async (request) => casos.listarCategorias.execute({}, request.ctx));

  app.get('/v1/itens', async (request) => casos.buscarItens.execute(request.query, request.ctx));

  app.get<{ Params: ComId }>('/v1/itens/:id', async (request) =>
    casos.detalharItem.execute({ id: request.params.id }, request.ctx),
  );

  app.get('/v1/kits', async (request) => casos.listarKits.execute({}, request.ctx));

  app.get<{ Params: ComId }>('/v1/kits/:id', async (request) =>
    casos.abrirKit.execute({ id: request.params.id }, request.ctx),
  );

  app.post('/v1/recomendar', async (request) =>
    casos.recomendar.execute(request.body, request.ctx),
  );

  app.get('/v1/site', async (request) => casos.lerSite.execute({}, request.ctx));
}
