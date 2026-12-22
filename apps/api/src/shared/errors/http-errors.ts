import { AppError, type FieldErrors } from './app-error.js';
import { ErrorCodes } from './codes.js';

export interface AppErrorOptions {
  code?: string;
  title?: string;
  detail?: string;
  cause?: unknown;
  extensions?: Readonly<Record<string, unknown>>;
}

export interface ServiceUnavailableOptions extends AppErrorOptions {
  retryAfter?: number;
}

export class BadRequest extends AppError {
  constructor(options: AppErrorOptions = {}) {
    super({
      status: 400,
      code: options.code ?? ErrorCodes.BadRequest,
      title: options.title ?? 'Requisição inválida',
      detail: options.detail,
      cause: options.cause,
    });
  }
}

export class NotFound extends AppError {
  constructor(options: AppErrorOptions = {}) {
    super({
      status: 404,
      code: options.code ?? ErrorCodes.NotFound,
      title: options.title ?? 'Recurso não encontrado',
      detail: options.detail,
      cause: options.cause,
      ...(options.extensions !== undefined && { extensions: options.extensions }),
    });
  }
}

export class Forbidden extends AppError {
  constructor(options: AppErrorOptions = {}) {
    super({
      status: 403,
      code: options.code ?? ErrorCodes.Forbidden,
      title: options.title ?? 'Sem permissão',
      detail: options.detail,
      cause: options.cause,
    });
  }
}

export class Validation extends AppError {
  constructor(fields: FieldErrors, options: AppErrorOptions = {}) {
    super({
      status: 422,
      code: options.code ?? ErrorCodes.ValidationFailed,
      title: options.title ?? 'Dados inválidos',
      fields,
      detail: options.detail,
      cause: options.cause,
    });
  }
}

export class Unprocessable extends AppError {
  constructor(options: AppErrorOptions = {}) {
    super({
      status: 422,
      code: options.code ?? ErrorCodes.Unprocessable,
      title: options.title ?? 'Não foi possível processar',
      detail: options.detail,
      cause: options.cause,
    });
  }
}

export class ServiceUnavailable extends AppError {
  constructor(options: ServiceUnavailableOptions = {}) {
    super({
      status: 503,
      code: options.code ?? ErrorCodes.ServiceUnavailable,
      title: options.title ?? 'Serviço indisponível',
      detail: options.detail,
      cause: options.cause,
      ...(options.retryAfter !== undefined && { retryAfter: options.retryAfter }),
    });
  }
}

export class TooManyRequests extends AppError {
  declare readonly retryAfter: number;

  constructor(retryAfter: number, options: AppErrorOptions = {}) {
    super({
      status: 429,
      code: options.code ?? ErrorCodes.RateLimitExceeded,
      title: options.title ?? 'Muitas requisições',
      detail: options.detail,
      cause: options.cause,
      retryAfter,
    });
  }
}
