import { linkHttps, type Bruto, type Resultado } from './conferencia.js';

export interface ConfigDoSite {
  readonly comunidadeUrl: string | null;
}

export function conferirSite(bruto: Bruto): Resultado<ConfigDoSite> {
  const valor = bruto.campos['comunidade_url'];
  if (valor === undefined || valor === null || valor === '') {
    return { ok: true, valor: { comunidadeUrl: null } };
  }
  const url = linkHttps(valor);
  if (url === null) {
    return {
      ok: false,
      problemas: [
        {
          origem: bruto.origem,
          campo: 'comunidade_url',
          mensagem: 'use um endereço https válido ou deixe vazio',
        },
      ],
    };
  }
  return { ok: true, valor: { comunidadeUrl: url } };
}
