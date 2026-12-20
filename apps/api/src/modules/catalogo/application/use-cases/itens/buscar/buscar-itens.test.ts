import { describe, expect, it } from 'vitest';
import {
  HOJE,
  camposDeItem,
  bruto,
  dadosValidos,
} from '../../../../../../../test/support/catalogo-exemplo.js';
import { AppError } from '../../../../../../shared/errors/index.js';
import { Catalogo } from '../../../../domain/catalogo.js';
import { criarBuscarItens } from './buscar-itens.js';

const logger = { info: () => undefined, warn: () => undefined, error: () => undefined };
const ctx = { requestId: 'req-1', ip: null };

function casoDeUso(quantidade = 130) {
  const base = dadosValidos();
  const itens = Array.from({ length: quantidade }, (_, indice) =>
    bruto(
      `item-${String(indice).padStart(3, '0')}`,
      camposDeItem({
        nome: `Item ${String(indice).padStart(3, '0')}`,
        categorias: ['design'],
        combina: [],
      }),
    ),
  );
  const catalogo = Catalogo.montar(
    {
      ...base,
      itens,
      kits: [{ ...base.kits[0]!, campos: { ...base.kits[0]!.campos, itens: ['item-000'] } }],
    },
    HOJE,
  );
  return criarBuscarItens({ fonte: { carregar: async () => catalogo } }).bind({ logger });
}

describe('buscar-itens', () => {
  it('devolve a primeira página com 20 itens por padrão e o total', async () => {
    const resposta = await casoDeUso().execute({}, ctx);
    expect(resposta.itens).toHaveLength(20);
    expect(resposta).toMatchObject({ pagina: 1, por_pagina: 20, total: 130 });
    expect(resposta.sugestoes).toBeUndefined();
  });

  it('respeita o máximo de 100 por página', async () => {
    const resposta = await casoDeUso().execute({ por_pagina: '100' }, ctx);
    expect(resposta.itens).toHaveLength(100);
    await expect(casoDeUso().execute({ por_pagina: '101' }, ctx)).rejects.toBeInstanceOf(AppError);
    await expect(casoDeUso().execute({ por_pagina: '0' }, ctx)).rejects.toBeInstanceOf(AppError);
  });

  it('pagina até o fim e devolve lista vazia depois dele, sem sugestões', async () => {
    const ultima = await casoDeUso().execute({ pagina: '2', por_pagina: '100' }, ctx);
    expect(ultima.itens).toHaveLength(30);
    const alem = await casoDeUso().execute({ pagina: '9', por_pagina: '100' }, ctx);
    expect(alem).toMatchObject({ itens: [], total: 130 });
    expect(alem.sugestoes).toBeUndefined();
  });

  it('aceita os filtros como chegam na URL (texto) e traz o resumo do item', async () => {
    const resposta = await casoDeUso().execute(
      { busca: 'item 007', categoria: 'design', usamos: 'true', tipo: 'skill', custo: 'gratis' },
      ctx,
    );
    expect(resposta.total).toBe(1);
    expect(resposta.itens[0]).toEqual({
      id: 'item-007',
      nome: 'Item 007',
      tipo: 'skill',
      categorias: ['design'],
      custo: 'gratis',
      usamos: true,
      o_que_faz: 'Comandos de design e um detector de cara de IA.',
      link: 'https://github.com/pbakaus/impeccable',
      instalar: 'npx skills add pbakaus/impeccable',
    });
  });

  it('quando nada é achado, devolve sugestões', async () => {
    const resposta = await casoDeUso(5).execute({ busca: 'desig xyz' }, ctx);
    expect(resposta.total).toBe(0);
    expect(resposta.sugestoes).toEqual({ categorias: ['design'], termos: [] });
  });

  it('recusa filtros fora do contrato com erro de validação', async () => {
    for (const entrada of [
      { tipo: 'plugin' },
      { custo: 'barato' },
      { categoria: 'x' },
      { pagina: '0' },
      { busca: '' },
      { busca: 'a'.repeat(101) },
      { usamos: 'talvez' },
    ]) {
      await expect(casoDeUso(3).execute(entrada, ctx)).rejects.toMatchObject({ status: 422 });
    }
  });
});
