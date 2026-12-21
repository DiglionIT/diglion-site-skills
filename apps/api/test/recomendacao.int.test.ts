import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { recomendar } from '../src/modules/catalogo/domain/recomendacao.js';
import { FonteEmArquivos } from '../src/modules/catalogo/infrastructure/fonte-em-arquivos.js';
import { CASOS_DE_RECOMENDACAO } from './support/casos-de-recomendacao.js';

const pasta = fileURLToPath(new URL('../../../conteudo', import.meta.url));
const carregar = () =>
  new FonteEmArquivos({ pasta, hoje: () => new Date('2026-12-19T12:00:00Z') }).carregar();

describe('recomendação sobre o conteúdo do repositório', () => {
  it.each(CASOS_DE_RECOMENDACAO)('$nome', async ({ projeto, jaTenho, itens, perguntas }) => {
    const catalogo = await carregar();
    const resultado = recomendar(catalogo, { projeto, ...(jaTenho && { jaTenho }) });
    expect(resultado.recomendacoes.map((r) => r.item.id)).toEqual(itens);
    expect(resultado.perguntasPendentes).toEqual(perguntas);
    expect(resultado.recomendacoes.every((r) => r.motivo.length > 0)).toBe(true);
  });

  it('quando nada serve, avisa que nada serve', async () => {
    const catalogo = await carregar();
    expect(recomendar(catalogo, { projeto: 'Quero um plano de dieta' })).toMatchObject({
      recomendacoes: [],
      nadaServe: true,
    });
  });
});
