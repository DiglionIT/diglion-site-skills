import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

function subir(env: Record<string, string>) {
  return spawnSync(process.execPath, ['--import', 'tsx', 'src/server.ts'], {
    cwd: new URL('..', import.meta.url),
    env: { PATH: process.env['PATH'] ?? '', ...env },
    encoding: 'utf8',
    timeout: 20_000,
  });
}

describe('subida do servidor', () => {
  it('falha listando os nomes das variáveis inválidas e nunca os valores', () => {
    const result = subir({ RATE_LIMIT_MAX: 'valor-secreto-invalido' });
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('NODE_ENV');
    expect(result.stderr).toContain('RATE_LIMIT_MAX');
    expect(result.stderr).not.toContain('valor-secreto-invalido');
    expect(result.stdout).toBe('');
  });
});
