import { isAppError } from '../../../../shared/errors/index.js';

export interface RespostaDaFerramenta {
  [campo: string]: unknown;
  readonly content: { type: 'text'; text: string }[];
  readonly structuredContent?: Record<string, unknown>;
  readonly isError?: boolean;
}

export function respostaDaFerramenta(dados: object): RespostaDaFerramenta {
  return {
    content: [{ type: 'text', text: JSON.stringify(dados) }],
    structuredContent: { ...dados },
  };
}

export async function executarFerramenta(
  chamada: () => Promise<object>,
): Promise<RespostaDaFerramenta> {
  try {
    return respostaDaFerramenta(await chamada());
  } catch (erro) {
    if (!isAppError(erro) || erro.status >= 500) {
      return erroDaFerramenta({
        erro: 'Não deu para consultar o catálogo agora. Tente em instantes.',
      });
    }
    return erroDaFerramenta({
      erro: erro.detail ?? erro.title,
      codigo: erro.code,
      ...erro.extensions,
    });
  }
}

function erroDaFerramenta(dados: Record<string, unknown>): RespostaDaFerramenta {
  return {
    content: [{ type: 'text', text: JSON.stringify(dados) }],
    structuredContent: dados,
    isError: true,
  };
}
