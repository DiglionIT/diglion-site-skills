export interface ProblemaDeConferencia {
  readonly origem: string;
  readonly campo: string;
  readonly mensagem: string;
}

export type Resultado<T> =
  | { readonly ok: true; readonly valor: T }
  | { readonly ok: false; readonly problemas: readonly ProblemaDeConferencia[] };

export class CatalogoInvalido extends Error {
  readonly problemas: readonly ProblemaDeConferencia[];

  constructor(problemas: readonly ProblemaDeConferencia[]) {
    const linhas = problemas.map((p) => `- ${p.origem}: ${p.campo}: ${p.mensagem}`);
    super(`Catálogo inválido (${problemas.length}):\n${linhas.join('\n')}`);
    this.name = 'CatalogoInvalido';
    this.problemas = problemas;
  }
}

export interface Bruto {
  readonly origem: string;
  readonly id: string;
  readonly campos: Readonly<Record<string, unknown>>;
}

export const ID_VALIDO = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export const ID_TAMANHO_MAXIMO = 80;

export function idValido(valor: unknown): valor is string {
  return typeof valor === 'string' && valor.length <= ID_TAMANHO_MAXIMO && ID_VALIDO.test(valor);
}

export function lerTexto(
  campos: Readonly<Record<string, unknown>>,
  campo: string,
  problemas: ProblemaDeConferencia[],
  origem: string,
): string {
  const valor = campos[campo];
  if (typeof valor === 'string' && valor.trim() !== '') return valor.trim();
  problemas.push({
    origem,
    campo,
    mensagem:
      valor === undefined || valor === null
        ? 'campo obrigatório ausente'
        : 'texto vazio ou inválido',
  });
  return '';
}

export function lerLista(
  campos: Readonly<Record<string, unknown>>,
  campo: string,
  problemas: ProblemaDeConferencia[],
  origem: string,
): string[] {
  const valor = campos[campo];
  if (valor === undefined || valor === null) return [];
  if (
    !Array.isArray(valor) ||
    valor.some((item) => typeof item !== 'string' || item.trim() === '')
  ) {
    problemas.push({ origem, campo, mensagem: 'deve ser uma lista de textos' });
    return [];
  }
  return valor.map((item: string) => item.trim());
}

export function linkHttps(valor: unknown): string | null {
  if (typeof valor !== 'string') return null;
  try {
    const url = new URL(valor.trim());
    return url.protocol === 'https:' && url.hostname !== '' ? url.href : null;
  } catch {
    return null;
  }
}
