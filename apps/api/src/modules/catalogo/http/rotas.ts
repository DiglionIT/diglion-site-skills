import type { FastifyInstance } from 'fastify';
import type { CasosDoCatalogo } from '../application/casos-do-catalogo.js';

const CACHE_DO_CATALOGO = 'public, max-age=300';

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

  app.get('/llms.txt', async (request, reply) => {
    const texto = await casos.exportarLlms.execute({}, request.ctx);
    return reply
      .header('cache-control', CACHE_DO_CATALOGO)
      .type('text/plain; charset=utf-8')
      .send(texto);
  });

  app.get('/catalogo.json', async (request, reply) => {
    const catalogo = await casos.exportarJson.execute({}, request.ctx);
    return reply.header('cache-control', CACHE_DO_CATALOGO).send(catalogo);
  });
}
