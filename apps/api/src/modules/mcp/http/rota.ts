import { createMcpHandler } from '@modelcontextprotocol/server';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import { BadRequest, TooManyRequests } from '../../../shared/errors/index.js';
import { criarServidorMcp, type CasosDoConector } from '../application/servidor.js';

const CABECALHOS_DO_TRANSPORTE = new Set(['content-length', 'connection', 'transfer-encoding']);
const TENTE_EM_INSTANTES = 'Tente em instantes.';
const UMA_MENSAGEM_POR_VEZ = 'Envie uma mensagem JSON-RPC por chamada, sem lote.';

interface Limite {
  readonly max: number;
  readonly windowMs: number;
}

function comoRequisicaoWeb(request: FastifyRequest): Request {
  const cabecalhos = new Headers();
  for (const [nome, valor] of Object.entries(request.headers)) {
    if (valor === undefined) continue;
    for (const item of [valor].flat()) cabecalhos.append(nome, item);
  }
  cabecalhos.delete('content-length');
  return new Request(`${request.protocol}://${request.hostname}${request.url}`, {
    method: 'POST',
    headers: cabecalhos,
    body: JSON.stringify(request.body ?? null),
  });
}

export function registrarRotaDoConector(
  app: FastifyInstance,
  casos: CasosDoConector,
  limite: Limite,
): void {
  app.post(
    '/mcp',
    {
      config: {
        rateLimit: {
          max: limite.max,
          timeWindow: limite.windowMs,
          errorResponseBuilder: (_request: unknown, contexto: { ttl: number }) =>
            new TooManyRequests(contexto.ttl / 1000, { detail: TENTE_EM_INSTANTES }),
        },
      },
    },
    async (request, reply) => {
      if (Array.isArray(request.body)) throw new BadRequest({ detail: UMA_MENSAGEM_POR_VEZ });
      const handler = createMcpHandler(() => criarServidorMcp(casos, request.ctx), {
        maxSubscriptions: 0,
      });
      const resposta = await handler.fetch(comoRequisicaoWeb(request));
      for (const [nome, valor] of resposta.headers) {
        if (!CABECALHOS_DO_TRANSPORTE.has(nome)) reply.header(nome, valor);
      }
      return reply.code(resposta.status).send(await resposta.text());
    },
  );
}
