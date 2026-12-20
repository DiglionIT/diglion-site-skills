import { describe, expect, it } from 'vitest';
import { bruto, kit } from '../../../../test/support/catalogo-exemplo.js';
import { conferirKit } from './kit.js';

describe('conferirKit', () => {
  it('aceita um kit válido e mantém a ordem de uso', () => {
    expect(conferirKit(kit('site', ['b', 'a']))).toMatchObject({
      ok: true,
      valor: { id: 'site', itens: ['b', 'a'], sinais: ['site'] },
    });
  });

  it('exige nome, descrição e ao menos um item', () => {
    const resultado = conferirKit(bruto('vazio', {}, 'conteudo/kits.md#vazio'));
    if (resultado.ok) throw new Error('era esperado um erro');
    expect(resultado.problemas.map((p) => p.campo).sort()).toEqual(['descricao', 'itens', 'nome']);
  });

  it('recusa item repetido no kit', () => {
    const resultado = conferirKit(kit('site', ['a', 'a']));
    expect(resultado.ok).toBe(false);
  });

  it('aceita kit sem sinais', () => {
    expect(conferirKit(kit('site', ['a'], { sinais: undefined }))).toMatchObject({
      ok: true,
      valor: { sinais: [] },
    });
  });
});
