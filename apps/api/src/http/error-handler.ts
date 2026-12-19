import type { FastifyError, FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import {
  ErrorCodes,
  NotFound,
  PROBLEM_CONTENT_TYPE,
  Validation,
  isAppError,
  toProblemDetails,
  type ProblemDetails,
} from '../shared/errors/index.js';
import { ROOT_FIELD } from '../shared/errors/zod.js';

const MAX_INSTANCE_LENGTH = 200;

const NATIVE_MESSAGES: Readonly<Record<string, string>> = {
  FST_ERR_CTP_BODY_TOO_LARGE: 'Corpo da requisição acima do limite de 64 KB',
  FST_ERR_CTP_INVALID_JSON_BODY: 'JSON inválido',
  FST_ERR_CTP_EMPTY_JSON_BODY: 'JSON inválido: corpo vazio',
  FST_ERR_CTP_INVALID_MEDIA_TYPE: 'Tipo de conteúdo não suportado (use application/json)',
  FST_ERR_CTP_INVALID_CONTENT_LENGTH: 'Tamanho do corpo inválido',
  FST_ERR_BAD_URL: 'URL inválida',
};
const GENERIC_BAD_REQUEST = 'Requisição inválida';

export interface MappedError {
  readonly problem: ProblemDetails;
  readonly headers: Readonly<Record<string, string>>;
  readonly expected: boolean;
}

function isNativeClientError(err: unknown): err is FastifyError {
  if (typeof err !== 'object' || err === null) return false;
  const { statusCode, code } = err as { statusCode?: unknown; code?: unknown };
  return (
    typeof statusCode === 'number' &&
    statusCode >= 400 &&
    statusCode < 500 &&
    typeof code === 'string' &&
    code.startsWith('FST_ERR_')
  );
}

export function pathOnly(url: string): string {
  const queryAt = url.indexOf('?');
  const path = queryAt === -1 ? url : url.slice(0, queryAt);
  return path.slice(0, MAX_INSTANCE_LENGTH);
}

function normalize(err: unknown): unknown {
  if (isAppError(err)) return err;
  if (isNativeClientError(err)) {
    return new Validation(
      { [ROOT_FIELD]: [NATIVE_MESSAGES[err.code] ?? GENERIC_BAD_REQUEST] },
      { cause: err },
    );
  }
  return err;
}

export function mapError(err: unknown, requestId: string, instance?: string): MappedError {
  const normalized = normalize(err);
  const problem = toProblemDetails(normalized, requestId, instance);
  const headers: Record<string, string> = {};
  if (isAppError(normalized) && normalized.retryAfter !== undefined) {
    headers['retry-after'] = String(normalized.retryAfter);
  }
  return { problem, headers, expected: problem.status < 500 };
}

function sendProblem(reply: FastifyReply, mapped: MappedError): FastifyReply {
  return reply
    .code(mapped.problem.status)
    .headers(mapped.headers)
    .type(PROBLEM_CONTENT_TYPE)
    .send(mapped.problem);
}

function handleError(err: unknown, request: FastifyRequest, reply: FastifyReply): FastifyReply {
  const mapped = mapError(err, request.id, pathOnly(request.url));
  const fields = {
    errorCode: mapped.problem.code,
    status: mapped.problem.status,
    method: request.method,
    path: pathOnly(request.url),
  };
  if (mapped.expected) request.log.warn(fields, 'request.error');
  else request.log.error({ ...fields, err }, 'request.error');
  return sendProblem(reply, mapped);
}

export function frameworkErrorHandler(
  err: Error,
  request: FastifyRequest,
  reply: FastifyReply,
): void {
  reply.header('x-request-id', request.id);
  handleError(err, request, reply);
}

export function installErrorHandling(app: FastifyInstance): void {
  app.setErrorHandler((err, request, reply) => handleError(err, request, reply));
}

export function notFoundHandler(): never {
  throw new NotFound({ code: ErrorCodes.NotFound, title: 'Rota não encontrada' });
}
