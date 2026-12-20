import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import {
  ErrorCodes,
  Forbidden,
  NotFound,
  ServiceUnavailable,
  TooManyRequests,
  Validation,
  isAppError,
  toProblemDetails,
} from './index.js';
import { ROOT_FIELD, fromZodError } from './zod.js';

describe('toProblemDetails', () => {
  it('leva os campos de extensão do erro, sem deixar que sobrescrevam os padrões', () => {
    const problem = toProblemDetails(
      new NotFound({
        code: 'catalogo.item_nao_encontrado',
        extensions: { parecidos: ['impeccable'], status: 200, code: 'outro' },
      }),
      'req-1',
    );
    expect(problem).toMatchObject({
      parecidos: ['impeccable'],
      status: 404,
      code: 'catalogo.item_nao_encontrado',
    });
  });

  it('traduz um erro do catálogo com código, título e requestId', () => {
    const problem = toProblemDetails(
      new NotFound({ detail: 'Item inexistente' }),
      'req-1',
      '/v1/x',
    );
    expect(problem).toEqual({
      type: '/errors/not_found',
      title: 'Recurso não encontrado',
      status: 404,
      detail: 'Item inexistente',
      code: 'not_found',
      instance: '/v1/x',
      requestId: 'req-1',
    });
  });

  it('inclui os campos de um erro de validação', () => {
    const problem = toProblemDetails(new Validation({ email: ['Formato inválido'] }), 'req-2');
    expect(problem.status).toBe(422);
    expect(problem.fields).toEqual({ email: ['Formato inválido'] });
  });

  it('transforma erro desconhecido em 500 genérico, sem mensagem nem pilha', () => {
    const problem = toProblemDetails(new Error('senha=abc na linha 3'), 'req-3');
    expect(problem).toMatchObject({
      status: 500,
      code: ErrorCodes.Internal,
      title: 'Erro interno',
    });
    expect(JSON.stringify(problem)).not.toContain('senha');
  });

  it('esconde detalhe e campos de erros 5xx', () => {
    const problem = toProblemDetails(
      new ServiceUnavailable({ detail: 'host interno 10.0.0.5' }),
      'r',
    );
    expect(problem.status).toBe(503);
    expect(problem.detail).toBeUndefined();
  });
});

describe('classes de erro', () => {
  it('arredonda o tempo de espera do 429 para cima', () => {
    const error = new TooManyRequests(1.2);
    expect(error.retryAfter).toBe(2);
    expect(error.code).toBe(ErrorCodes.RateLimitExceeded);
    expect(error.status).toBe(429);
  });

  it('reconhece só erros do catálogo', () => {
    expect(isAppError(new Forbidden())).toBe(true);
    expect(isAppError(new Error('x'))).toBe(false);
  });
});

describe('fromZodError', () => {
  it('agrupa mensagens fixas por caminho e nunca ecoa o valor recebido', () => {
    const schema = z.object({ email: z.email(), nome: z.string().min(3) });
    const result = schema.safeParse({ email: 'segredo', nome: 'a' });
    if (result.success) expect.unreachable();
    const error = fromZodError(result.error);
    expect(error.status).toBe(422);
    expect(error.fields).toEqual({
      email: ['Formato inválido'],
      nome: ['Valor abaixo do mínimo'],
    });
    expect(JSON.stringify(error.fields)).not.toContain('segredo');
  });

  it('usa a chave raiz quando o erro não tem caminho', () => {
    const result = z.string().safeParse(1);
    if (result.success) expect.unreachable();
    expect(fromZodError(result.error).fields).toEqual({ [ROOT_FIELD]: ['Valor inválido'] });
  });

  it('não contamina o protótipo com chaves perigosas', () => {
    const error = new z.ZodError([
      { code: 'custom', path: ['__proto__', 'x'], message: 'm' },
      { code: 'custom', path: ['constructor'], message: 'm' },
    ]);
    const fields = fromZodError(error).fields ?? {};
    expect(Object.getPrototypeOf(fields)).toBe(Object.prototype);
    expect(Object.keys(fields)).toEqual(['__proto__.x', 'constructor']);
  });
});
