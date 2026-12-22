export const ErrorCodes = {
  BadRequest: 'bad_request',
  Forbidden: 'forbidden',
  NotFound: 'not_found',
  ValidationFailed: 'validation.failed',
  Unprocessable: 'unprocessable',
  RateLimitExceeded: 'rate_limit.exceeded',
  ServiceUnavailable: 'service_unavailable',
  Internal: 'internal',
} as const;

export type KnownErrorCode = (typeof ErrorCodes)[keyof typeof ErrorCodes];
