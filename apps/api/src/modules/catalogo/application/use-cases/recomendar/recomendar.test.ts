import { describe, expect, it } from 'vitest';
import {
  HOJE,
  bruto,
  categorias,
  item,
  kit,
} from '../../../../../../test/support/catalogo-exemplo.js';
import { Catalogo } from '../../../domain/catalogo.js';
import { criarRecomendar } from './recomendar.js';

const logger = { info: () => undefined, warn: () => undefined, error: () => undefined };
const ctx = { requestId: 'req-1', ip: null };

function casoDeUso(comunidade: string | null) {
  const catalogo = Catalogo.montar(
    {
      categorias: categorias(),
      itens: [item('spec'), item('testes')],
      kits: [kit('sistema', ['spec', 'testes'], { sinais: ['sistema'] })],
      site: bruto('site', { comunidade_url: comunidade }, 'conteudo/site.md'),
    },
    HOJE,
  );
  return criarRecomendar({ fonte: { carregar: async () => catalogo } }).bind({ logger });
}

describe('recomendar', () => {
  it('devolve os itens com resumo, motivo e kit, sem o link da comunidade', async () => {
    const resposta = await casoDeUso('https://chat.whatsapp.com/x').execute(
      { projeto: 'um sistema em Python', ja_tenho: ['testes'] },
      ctx,
    );
    expect(resposta.perguntas_pendentes).toEqual([]);
    expect(resposta.comunidade_url).toBeNull();
    expect(resposta.itens).toHaveLength(1);
    expect(resposta.itens[0]).toMatchObject({
      item: { id: 'spec', link: 'https://github.com/pbakaus/impeccable' },
      kit: { id: 'sistema', nome: 'Kit sistema' },
    });
  });

  it('quando nada serve, traz o link da comunidade e a pergunta', async () => {
    const resposta = await casoDeUso('https://chat.whatsapp.com/x').execute(
      { projeto: 'plano de dieta' },
      ctx,
    );
    expect(resposta.itens).toEqual([]);
    expect(resposta.comunidade_url).toBe('https://chat.whatsapp.com/x');
    expect(resposta.perguntas_pendentes).toHaveLength(1);
  });

  it('quando nada serve e não há link da comunidade, devolve nulo', async () => {
    const resposta = await casoDeUso(null).execute({ projeto: 'plano de dieta' }, ctx);
    expect(resposta.comunidade_url).toBeNull();
  });

  it('recusa pedido fora do contrato', async () => {
    for (const entrada of [
      {},
      { projeto: '' },
      { projeto: 'x'.repeat(2001) },
      { projeto: 'a', ja_tenho: 'x' },
      { projeto: 'a', ja_tenho: Array(51).fill('a') },
    ]) {
      await expect(casoDeUso(null).execute(entrada, ctx)).rejects.toMatchObject({ status: 422 });
    }
  });
});
