import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import type { RequestContext } from '../context.js';
import { Forbidden, NotFound } from '../errors/index.js';
import { defineUseCase, type UseCaseLogger } from './pipeline.js';

const ctx: RequestContext = { requestId: 'req-1', ip: '127.0.0.1' };

function fakeLogger(): UseCaseLogger & { calls: [string, Record<string, unknown>, string][] } {
  const calls: [string, Record<string, unknown>, string][] = [];
  return {
    calls,
    info: (fields, message) => calls.push(['info', fields, message]),
    warn: (fields, message) => calls.push(['warn', fields, message]),
    error: (fields, message) => calls.push(['error', fields, message]),
  };
}

const somar = defineUseCase({
  name: 'teste.numeros.somar',
  kind: 'query',
  schema: z.object({ a: z.number(), b: z.number() }),
  handler: async ({ input }) => input.a + input.b,
});

describe('defineUseCase', () => {
  it('valida o formato, roda o handler e devolve o resultado', async () => {
    const logger = fakeLogger();
    const result = await somar.bind({ logger }).execute({ a: 1, b: 2 }, ctx);
    expect(result).toBe(3);
    expect(logger.calls.map(([, , message]) => message)).toEqual(['use_case.start', 'use_case.ok']);
  });

  it('recusa entrada inválida com 422 sem chamar o handler', async () => {
    const handler = vi.fn(async () => 1);
    const useCase = defineUseCase({
      name: 'teste.validacao',
      kind: 'query',
      schema: z.object({ a: z.number() }),
      handler,
    });
    await expect(
      useCase.bind({ logger: fakeLogger() }).execute({ a: 'x' }, ctx),
    ).rejects.toMatchObject({
      status: 422,
      code: 'validation.failed',
    });
    expect(handler).not.toHaveBeenCalled();
  });

  it('responde 403 quando authorize nega', async () => {
    const handler = vi.fn(async () => 1);
    const useCase = defineUseCase({
      name: 'teste.autorizacao',
      kind: 'command',
      schema: z.object({}),
      authorize: () => false,
      handler,
    });
    await expect(useCase.bind({ logger: fakeLogger() }).execute({}, ctx)).rejects.toBeInstanceOf(
      Forbidden,
    );
    expect(handler).not.toHaveBeenCalled();
  });

  it('relança o erro do handler como veio e loga 4xx como aviso', async () => {
    const logger = fakeLogger();
    const useCase = defineUseCase({
      name: 'teste.erro',
      kind: 'query',
      schema: z.object({}),
      handler: async () => {
        throw new NotFound();
      },
    });
    await expect(useCase.bind({ logger }).execute({}, ctx)).rejects.toBeInstanceOf(NotFound);
    expect(logger.calls.at(-1)).toMatchObject([
      'warn',
      { errorCode: 'not_found', status: 404 },
      'use_case.error',
    ]);
  });

  it('loga erro desconhecido como erro', async () => {
    const logger = fakeLogger();
    const useCase = defineUseCase({
      name: 'teste.desconhecido',
      kind: 'query',
      schema: z.object({}),
      handler: async () => {
        throw new Error('falha');
      },
    });
    await expect(useCase.bind({ logger }).execute({}, ctx)).rejects.toThrow('falha');
    expect(logger.calls.at(-1)?.[0]).toBe('error');
  });

  it('nunca registra o conteúdo da entrada', async () => {
    const logger = fakeLogger();
    await somar.bind({ logger }).execute({ a: 123456, b: 654321 }, ctx);
    expect(JSON.stringify(logger.calls)).not.toContain('123456');
  });

  it('não é derrubado por falha do logger', async () => {
    const logger: UseCaseLogger = {
      info: () => {
        throw new Error('log quebrado');
      },
      warn: () => undefined,
      error: () => undefined,
    };
    await expect(somar.bind({ logger }).execute({ a: 1, b: 1 }, ctx)).resolves.toBe(2);
  });

  it('exige nome na definição', () => {
    expect(() =>
      defineUseCase({
        name: ' ',
        kind: 'query',
        schema: z.object({}),
        handler: async () => 1,
      }),
    ).toThrow();
  });
});
