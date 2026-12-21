import type { ItemResumo } from '@/lib/http/catalogo';

export function comandosDeInstalacao(itens: readonly Pick<ItemResumo, 'instalar'>[]): string {
  const comandos = itens.flatMap((item) => (item.instalar === null ? [] : [item.instalar]));
  return [...new Set(comandos)].join('\n');
}
