import { describe, expect, it } from 'vitest';
import { Forbidden, TooManyRequests, Validation } from '../shared/errors/index.js';
import { mapError, pathOnly } from './error-handler.js';

describe('mapError', () => {
  it('mapeia erro do catálogo e devolve retry-after no cabeçalho', () => {
    const mapped = mapError(new TooManyRequests(30), 'req-1', '/v1/itens');
    expect(mapped.problem).toMatchObject({ status: 429, code: 'rate_limit.exceeded' });
    expect(mapped.headers).toEqual({ 'retry-after': '30' });
    expect(mapped.expected).toBe(true);
  });

  it('mapeia JSON inválido do Fastify para 422 com mensagem fixa', () => {
    const native = Object.assign(new Error('Unexpected token s in JSON: segredo'), {
      statusCode: 400,
      code: 'FST_ERR_CTP_INVALID_JSON_BODY',
    });
    const mapped = mapError(native, 'req-2');
    expect(mapped.problem.status).toBe(422);
    expect(mapped.problem.fields).toEqual({ _root: ['JSON inválido'] });
    expect(JSON.stringify(mapped.problem)).not.toContain('segredo');
  });

  it('usa mensagem genérica para erro nativo desconhecido', () => {
    const native = Object.assign(new Error('x'), { statusCode: 400, code: 'FST_ERR_OUTRO' });
    expect(mapError(native, 'r').problem.fields).toEqual({ _root: ['Requisição inválida'] });
  });

  it('transforma erro desconhecido em 500 sem detalhe e marca como inesperado', () => {
    const mapped = mapError(new Error('conexão em 10.0.0.9'), 'req-3');
    expect(mapped.problem).toMatchObject({ status: 500, code: 'internal' });
    expect(mapped.problem.detail).toBeUndefined();
    expect(mapped.expected).toBe(false);
  });

  it('não confunde erro de cliente com erro do catálogo', () => {
    expect(mapError(new Forbidden(), 'r').problem.status).toBe(403);
    expect(mapError(new Validation({ a: ['x'] }), 'r').problem.status).toBe(422);
  });
});

describe('pathOnly', () => {
  it('descarta a query string e limita o tamanho', () => {
    expect(pathOnly('/v1/itens?busca=maria@exemplo.com')).toBe('/v1/itens');
    expect(pathOnly(`/${'a'.repeat(500)}`)).toHaveLength(200);
  });
});
