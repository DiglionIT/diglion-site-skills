import type { DadosBrutos } from '../../src/modules/catalogo/domain/catalogo.js';
import { CATEGORIA_IDS } from '../../src/modules/catalogo/domain/categoria.js';
import type { Bruto } from '../../src/modules/catalogo/domain/conferencia.js';

export const HOJE = new Date('2026-12-19T12:00:00Z');

export function bruto(id: string, campos: Record<string, unknown>, origem?: string): Bruto {
  return { origem: origem ?? `conteudo/itens/${id}.md`, id, campos };
}

export function camposDeItem(sobrescrever: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    nome: 'Impeccable',
    tipo: 'skill',
    categorias: ['design'],
    custo: 'gratis',
    link: 'https://github.com/pbakaus/impeccable',
    instalar: 'npx skills add pbakaus/impeccable',
    usamos: true,
    combina: [],
    apelidos: ['revisão', 'cara de ia'],
    conferido_em: '2026-11-14',
    o_que_faz: 'Comandos de design e um detector de cara de IA.',
    quando_usar: 'Em toda tela antes de entregar.',
    ...sobrescrever,
  };
}

export function item(id: string, sobrescrever: Record<string, unknown> = {}): Bruto {
  return bruto(id, camposDeItem({ nome: id, ...sobrescrever }));
}

export function categorias(): Bruto[] {
  return CATEGORIA_IDS.map((id) =>
    bruto(
      id,
      { nome: `Categoria ${id}`, descricao: `Descrição de ${id}.` },
      `conteudo/categorias.md#${id}`,
    ),
  );
}

export function kit(
  id: string,
  itens: string[],
  sobrescrever: Record<string, unknown> = {},
): Bruto {
  return bruto(
    id,
    {
      nome: `Kit ${id}`,
      descricao: `Descrição do kit ${id}.`,
      itens,
      sinais: ['site'],
      ...sobrescrever,
    },
    `conteudo/kits.md#${id}`,
  );
}

export function dadosValidos(sobrescrever: Partial<DadosBrutos> = {}): DadosBrutos {
  return {
    categorias: categorias(),
    itens: [
      item('alfa', { categorias: ['design', 'conteudo'], combina: ['beta'] }),
      item('beta', { categorias: ['design'] }),
      item('gama', { categorias: ['seguranca'], tipo: 'repositorio', custo: 'pago' }),
    ],
    kits: [kit('site', ['beta', 'alfa'])],
    site: bruto(
      'site',
      { comunidade_url: 'https://chat.whatsapp.com/exemplo' },
      'conteudo/site.md',
    ),
    ...sobrescrever,
  };
}
