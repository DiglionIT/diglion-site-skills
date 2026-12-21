import type { RequestContext } from '../shared/context.js';

export interface RegisteredRoute {
  readonly method: string;
  readonly url: string;
}

declare module 'fastify' {
  interface FastifyRequest {
    ctx: RequestContext;
  }
  interface FastifyInstance {
    routeRegistry: readonly RegisteredRoute[];
  }
}
