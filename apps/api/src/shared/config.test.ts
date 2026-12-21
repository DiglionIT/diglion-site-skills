import { describe, expect, it } from 'vitest';
import { ConfigError, DEFAULT_CONTEUDO_DIR, DEFAULT_TRUST_PROXY, loadConfig } from './config.js';

describe('loadConfig', () => {
  it('aplica os valores padrão quando só NODE_ENV é informado', () => {
    const config = loadConfig({ NODE_ENV: 'production' });
    expect(config).toEqual({
      NODE_ENV: 'production',
      PORT: 8080,
      LOG_LEVEL: 'info',
      TRUST_PROXY: DEFAULT_TRUST_PROXY,
      CONTEUDO_DIR: DEFAULT_CONTEUDO_DIR,
      RATE_LIMIT_MAX: 120,
      MCP_RATE_LIMIT_MAX: 60,
    });
  });

  it('trata variável vazia como ausente', () => {
    const config = loadConfig({ NODE_ENV: 'test', PORT: '', RATE_LIMIT_MAX: '' });
    expect(config.PORT).toBe(8080);
    expect(config.RATE_LIMIT_MAX).toBe(120);
  });

  it('lista o nome da variável faltante sem valores', () => {
    expect(() => loadConfig({})).toThrow(ConfigError);
    try {
      loadConfig({});
    } catch (error) {
      expect((error as ConfigError).issues).toEqual([{ name: 'NODE_ENV', reason: 'ausente' }]);
    }
  });

  it('lista todas as variáveis inválidas e nunca ecoa o valor recebido', () => {
    const secret = 'valor-que-nao-pode-vazar';
    try {
      loadConfig({ NODE_ENV: secret, PORT: secret, TRUST_PROXY: secret });
      expect.unreachable();
    } catch (error) {
      const message = (error as ConfigError).message;
      expect(message).toContain('NODE_ENV');
      expect(message).toContain('PORT');
      expect(message).toContain('TRUST_PROXY');
      expect(message).not.toContain(secret);
    }
  });

  it('aceita TRUST_PROXY com nomes, IPs e CIDRs, e recusa true', () => {
    expect(loadConfig({ NODE_ENV: 'test', TRUST_PROXY: 'false' }).TRUST_PROXY).toBe('false');
    expect(loadConfig({ NODE_ENV: 'test', TRUST_PROXY: '10.0.0.0/8, loopback' }).TRUST_PROXY).toBe(
      '10.0.0.0/8, loopback',
    );
    expect(() => loadConfig({ NODE_ENV: 'test', TRUST_PROXY: 'true' })).toThrow(ConfigError);
  });

  it('aponta o conteúdo por padrão para a pasta conteudo na raiz do repositório', () => {
    expect(DEFAULT_CONTEUDO_DIR.endsWith('/conteudo')).toBe(true);
    expect(loadConfig({ NODE_ENV: 'test', CONTEUDO_DIR: '/dados/conteudo' }).CONTEUDO_DIR).toBe(
      '/dados/conteudo',
    );
  });

  it('recusa limite de chamadas menor que 1', () => {
    expect(() => loadConfig({ NODE_ENV: 'test', RATE_LIMIT_MAX: '0' })).toThrow(ConfigError);
  });
});
