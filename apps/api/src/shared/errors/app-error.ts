export type FieldErrors = Record<string, string[]>;

export interface AppErrorInit {
  code: string;
  status: number;
  title: string;
  detail?: string;
  fields?: FieldErrors;
  cause?: unknown;
  retryAfter?: number;
  extensions?: Readonly<Record<string, unknown>>;
}

export class AppError extends Error {
  readonly code: string;
  readonly status: number;
  readonly title: string;
  readonly detail: string | undefined;
  readonly fields: FieldErrors | undefined;
  readonly retryAfter: number | undefined;
  readonly extensions: Readonly<Record<string, unknown>> | undefined;

  constructor(init: AppErrorInit) {
    super(init.detail ?? init.title, init.cause === undefined ? undefined : { cause: init.cause });
    this.name = new.target.name;
    this.code = init.code;
    this.status = init.status;
    this.title = init.title;
    this.detail = init.detail;
    this.fields = init.fields;
    this.extensions = init.extensions;
    this.retryAfter =
      init.retryAfter === undefined ? undefined : Math.max(0, Math.ceil(init.retryAfter));
  }
}

export function isAppError(value: unknown): value is AppError {
  return value instanceof AppError;
}
