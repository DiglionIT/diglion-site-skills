import type { FieldErrors } from './app-error.js';
import { AppError } from './app-error.js';
import { ErrorCodes } from './codes.js';

export interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail?: string;
  instance?: string;
  code: string;
  fields?: FieldErrors;
  requestId: string;
  [extension: string]: unknown;
}

export const PROBLEM_CONTENT_TYPE = 'application/problem+json';

export function toProblemDetails(
  err: unknown,
  requestId: string,
  instance?: string,
): ProblemDetails {
  const base =
    err instanceof AppError
      ? {
          ...(err.status < 500 && err.extensions),
          type: `/errors/${err.code}`,
          title: err.title,
          status: err.status,
          ...(err.status < 500 && err.detail !== undefined && { detail: err.detail }),
          code: err.code,
          ...(err.status < 500 && err.fields !== undefined && { fields: err.fields }),
        }
      : {
          type: `/errors/${ErrorCodes.Internal}`,
          title: 'Erro interno',
          status: 500,
          code: ErrorCodes.Internal,
        };

  return {
    ...base,
    ...(instance !== undefined && { instance }),
    requestId,
  };
}
