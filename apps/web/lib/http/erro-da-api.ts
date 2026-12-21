import type { components } from '@skills/contract';

export type Problema = components['schemas']['ProblemDetails'];

export class ErroDaApi extends Error {
  readonly status: number;
  readonly code: string;
  readonly parecidos: readonly string[];

  constructor(
    status: number,
    problema: (Partial<Problema> & { parecidos?: string[] }) | undefined,
  ) {
    super(problema?.title ?? 'A API não respondeu');
    this.name = 'ErroDaApi';
    this.status = status;
    this.code = problema?.code ?? 'sem_resposta';
    this.parecidos = problema?.parecidos ?? [];
  }
}

export interface Resposta<T> {
  data?: T;
  error?: unknown;
  response: Response;
}

export function lerOuFalhar<T>(resposta: Resposta<T>): T {
  if (resposta.data !== undefined) return resposta.data;
  throw new ErroDaApi(
    resposta.response.status,
    resposta.error as (Partial<Problema> & { parecidos?: string[] }) | undefined,
  );
}
