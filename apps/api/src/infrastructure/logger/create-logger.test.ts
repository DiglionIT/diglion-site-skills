import { Writable } from 'node:stream';
import { describe, expect, it } from 'vitest';
import { REDACTED, TRUNCATED, createLogger } from './create-logger.js';

function capture(): { lines: () => Record<string, unknown>[]; stream: Writable } {
  const chunks: string[] = [];
  const stream = new Writable({
    write(chunk: Buffer, _encoding, callback) {
      chunks.push(chunk.toString());
      callback();
    },
  });
  return {
    stream,
    lines: () =>
      chunks
        .join('')
        .split('\n')
        .filter(Boolean)
        .map((line) => JSON.parse(line) as Record<string, unknown>),
  };
}

describe('createLogger', () => {
  it('escreve JSON com o serviço e o nível por extenso', () => {
    const { stream, lines } = capture();
    createLogger({ LOG_LEVEL: 'info' }, stream).info({ rota: '/x' }, 'ola');
    expect(lines()[0]).toMatchObject({
      level: 'info',
      service: 'skills-api',
      rota: '/x',
      msg: 'ola',
    });
  });

  it('redige authorization, senhas, chaves e tokens em qualquer nível', () => {
    const { stream, lines } = capture();
    createLogger({ LOG_LEVEL: 'info' }, stream).info(
      {
        authorization: 'Bearer abc',
        aninhado: { password: 'p', RESEND_API_KEY: 'k', apiKey: 'k2', accessToken: 't' },
        req: { headers: { authorization: 'Bearer abc', cookie: 'sid=1' } },
      },
      'x',
    );
    const line = lines()[0];
    expect(JSON.stringify(line)).not.toMatch(/Bearer abc|sid=1|"p"|"k"|"k2"|"t"/);
    expect(line?.['authorization']).toBe(REDACTED);
  });

  it('não redige campos comuns como idempotency_key em minúsculas', () => {
    const { stream, lines } = capture();
    createLogger({ LOG_LEVEL: 'info' }, stream).info({ idempotency_key: 'abc' }, 'x');
    expect(lines()[0]?.['idempotency_key']).toBe('abc');
  });

  it('trunca objetos muito profundos em vez de gravar o valor cru', () => {
    const { stream, lines } = capture();
    let deep: Record<string, unknown> = { fim: 'cru' };
    for (let i = 0; i < 10; i++) deep = { n: deep };
    createLogger({ LOG_LEVEL: 'info' }, stream).info({ deep }, 'x');
    expect(JSON.stringify(lines()[0])).toContain(TRUNCATED);
    expect(JSON.stringify(lines()[0])).not.toContain('cru');
  });

  it('respeita o nível configurado', () => {
    const { stream, lines } = capture();
    const logger = createLogger({ LOG_LEVEL: 'warn' }, stream);
    logger.info('nao');
    logger.warn('sim');
    expect(lines()).toHaveLength(1);
  });
});
