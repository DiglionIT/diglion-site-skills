import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import Fastify, { LogController, type FastifyBaseLogger, type FastifyInstance } from 'fastify';
import type { Logger as PinoLogger } from 'pino';
import {
  frameworkErrorHandler,
  installErrorHandling,
  notFoundHandler,
} from './http/error-handler.js';
import { registerHealthRoutes } from './http/health-routes.js';
import { generateRequestId } from './http/request-id.js';
import { installRequestHooks } from './http/request-hooks.js';
import type { RegisteredRoute } from './http/types.js';
import type { FonteDoCatalogo } from './modules/catalogo/application/portas/fonte-do-catalogo.js';
import { criarCasosDoCatalogo } from './modules/catalogo/application/casos-do-catalogo.js';
import { registrarRotaDoConector } from './modules/mcp/http/rota.js';
import { registrarRotasDoCatalogo } from './modules/catalogo/http/rotas.js';
import { FonteEmArquivos } from './modules/catalogo/infrastructure/fonte-em-arquivos.js';
import type { Config } from './shared/config.js';
import { TooManyRequests } from './shared/errors/index.js';

export const BODY_LIMIT_BYTES = 65_536;
const REQUEST_TIMEOUT_MS = 30_000;
const RATE_LIMIT_WINDOW_MS = 60_000;

export interface AppDeps {
  readonly logger: PinoLogger;
  readonly fonte: FonteDoCatalogo;
  readonly trustProxy: boolean | string;
  readonly rateLimit: { readonly max: number; readonly windowMs: number };
  readonly mcpRateLimit: { readonly max: number; readonly windowMs: number };
}

export function depsFromConfig(config: Config, logger: PinoLogger): AppDeps {
  return {
    logger,
    fonte: new FonteEmArquivos({ pasta: config.CONTEUDO_DIR }),
    trustProxy: config.TRUST_PROXY === 'false' ? false : config.TRUST_PROXY,
    rateLimit: { max: config.RATE_LIMIT_MAX, windowMs: RATE_LIMIT_WINDOW_MS },
    mcpRateLimit: { max: config.MCP_RATE_LIMIT_MAX, windowMs: RATE_LIMIT_WINDOW_MS },
  };
}

export async function buildApp(deps: AppDeps): Promise<FastifyInstance> {
  await deps.fonte.carregar();

  const baseLogger: FastifyBaseLogger = deps.logger;
  const app = Fastify({
    loggerInstance: baseLogger,
    logController: new LogController({
      disableRequestLogging: true,
      requestIdLogLabel: 'requestId',
    }),
    requestIdHeader: false,
    genReqId: generateRequestId,
    trustProxy: deps.trustProxy,
    bodyLimit: BODY_LIMIT_BYTES,
    requestTimeout: REQUEST_TIMEOUT_MS,
    frameworkErrors: frameworkErrorHandler,
    exposeHeadRoutes: false,
  });

  const routeRegistry: RegisteredRoute[] = [];
  app.decorate('routeRegistry', routeRegistry);
  app.addHook('onRoute', (route) => {
    for (const method of [route.method].flat()) {
      if (method !== 'HEAD' && method !== 'OPTIONS') routeRegistry.push({ method, url: route.url });
    }
  });

  installRequestHooks(app);
  installErrorHandling(app);

  await app.register(helmet, {
    contentSecurityPolicy: { directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"] } },
  });
  await app.register(rateLimit, {
    global: true,
    max: deps.rateLimit.max,
    timeWindow: deps.rateLimit.windowMs,
    allowList: (request) => request.headers['x-forwarded-for'] === undefined,
    errorResponseBuilder: (_request, context) => new TooManyRequests(context.ttl / 1000),
  });

  app.setNotFoundHandler({ preHandler: app.rateLimit() }, notFoundHandler);
  registerHealthRoutes(app);
  const casosDoCatalogo = criarCasosDoCatalogo({
    fonte: deps.fonte,
    pipeline: { logger: deps.logger },
  });
  registrarRotasDoCatalogo(app, casosDoCatalogo);
  registrarRotaDoConector(app, casosDoCatalogo, deps.mcpRateLimit);

  return app;
}
