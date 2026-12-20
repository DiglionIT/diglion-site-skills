import {
  idValido,
  lerLista,
  lerTexto,
  type Bruto,
  type ProblemaDeConferencia,
  type Resultado,
} from './conferencia.js';

export interface Kit {
  readonly id: string;
  readonly nome: string;
  readonly descricao: string;
  readonly itens: readonly string[];
  readonly sinais: readonly string[];
}

export function conferirKit(bruto: Bruto): Resultado<Kit> {
  const { origem, campos } = bruto;
  const problemas: ProblemaDeConferencia[] = [];
  if (!idValido(bruto.id)) {
    problemas.push({ origem, campo: 'id', mensagem: 'use minúsculas, números e hífen' });
  }
  const nome = lerTexto(campos, 'nome', problemas, origem);
  const descricao = lerTexto(campos, 'descricao', problemas, origem);
  const itens = lerLista(campos, 'itens', problemas, origem);
  if (itens.length === 0 && !problemas.some((p) => p.campo === 'itens')) {
    problemas.push({ origem, campo: 'itens', mensagem: 'informe ao menos um item' });
  }
  if (new Set(itens).size !== itens.length) {
    problemas.push({ origem, campo: 'itens', mensagem: 'item repetido no kit' });
  }
  const sinais = lerLista(campos, 'sinais', problemas, origem);
  if (problemas.length > 0) return { ok: false, problemas };
  return { ok: true, valor: { id: bruto.id, nome, descricao, itens, sinais } };
}
