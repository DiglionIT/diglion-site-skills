import { spawnSync } from 'node:child_process';
import { afterEach, describe, expect, it } from 'vitest';
import { arquivoDeItem, criarPasta, itensBons, limparPastas } from './support/pasta-de-conteudo.js';

afterEach(limparPastas);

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

  it('não sobe com um arquivo de item errado e diz qual arquivo e o que falta', () => {
    const pasta = criarPasta({ itens: { ...itensBons(), ruim: arquivoDeItem({ custo: '' }) } });
    const result = subir({ NODE_ENV: 'test', PORT: '18099', CONTEUDO_DIR: pasta });
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('conteudo/itens/ruim.md: custo: campo obrigatório ausente');
    expect(result.stdout).not.toContain('server.started');
  });
});
