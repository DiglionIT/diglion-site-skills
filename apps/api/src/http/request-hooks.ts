import type { FastifyInstance } from 'fastify';
import { pathOnly } from './error-handler.js';
import { REQUEST_ID_HEADER } from './request-id.js';

export function installRequestHooks(app: FastifyInstance): void {
  app.decorateRequest('ctx');

  app.addHook('onRequest', async (request) => {
    request.ctx = { requestId: request.id, ip: request.ip };
  });

  app.addHook('onSend', async (request, reply, payload) => {
    reply.header(REQUEST_ID_HEADER, request.id);
    return payload;
  });

  app.addHook('onResponse', async (request, reply) => {
    const path = pathOnly(request.url);
    const fields = {
      method: request.method,
      path,
      route: request.routeOptions.url,
      status: reply.statusCode,
      durationMs: Math.round(reply.elapsedTime),
    };
    if (path === '/health') request.log.debug(fields, 'request.completed');
    else request.log.info(fields, 'request.completed');
  });
}
