import { Writable } from 'node:stream';
import type { AppDeps } from '../../src/app.js';
import { createLogger } from '../../src/infrastructure/logger/create-logger.js';
import { Catalogo } from '../../src/modules/catalogo/domain/catalogo.js';
import { HOJE, dadosValidos } from './catalogo-exemplo.js';

export function logSink(): { stream: Writable; text: () => string } {
  const chunks: string[] = [];
  const stream = new Writable({
    write(chunk: Buffer, _encoding, callback) {
      chunks.push(chunk.toString());
      callback();
    },
  });
  return { stream, text: () => chunks.join('') };
}

export function depsDeTeste(overrides: Partial<AppDeps> = {}, sink = logSink()): AppDeps {
  const catalogo = Catalogo.montar(dadosValidos(), HOJE);
  return {
    logger: createLogger({ LOG_LEVEL: 'info' }, sink.stream),
    fonte: { carregar: async () => catalogo },
    trustProxy: false,
    rateLimit: { max: 100, windowMs: 60_000 },
    mcpRateLimit: { max: 100, windowMs: 60_000 },
    ...overrides,
  };
}
