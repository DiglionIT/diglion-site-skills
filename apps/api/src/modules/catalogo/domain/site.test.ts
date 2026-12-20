import { describe, expect, it } from 'vitest';
import { bruto } from '../../../../test/support/catalogo-exemplo.js';
import { conferirSite } from './site.js';

const site = (campos: Record<string, unknown>) =>
  conferirSite(bruto('site', campos, 'conteudo/site.md'));

describe('conferirSite', () => {
  it('aceita o link https da comunidade', () => {
    expect(site({ comunidade_url: 'https://chat.whatsapp.com/abc' })).toEqual({
      ok: true,
      valor: { comunidadeUrl: 'https://chat.whatsapp.com/abc' },
    });
  });

  it.each([undefined, null, ''])('trata o link ausente (%s) como sem comunidade', (valor) => {
    expect(site({ comunidade_url: valor })).toEqual({ ok: true, valor: { comunidadeUrl: null } });
  });

  it('recusa link que não seja https', () => {
    const resultado = site({ comunidade_url: 'http://chat.whatsapp.com/abc' });
    expect(resultado.ok).toBe(false);
  });
});
