import { tipos } from '@/lib/copy/catalogo';
import type { ItemResumo } from '@/lib/http/catalogo';

export function promptDoMeuKit(itens: readonly ItemResumo[]): string {
  const linhas = itens.map((item, indice) => {
    const como = item.instalar ?? `sem comando, abra ${item.link} e siga o passo a passo do autor`;
    return `${indice + 1}. ${item.nome} (${tipos[item.tipo]}): ${como}`;
  });
  return [
    'Quero montar o meu kit com itens do catálogo da Diglion (https://skills.diglion.com.br).',
    'Instale um por vez: diga o que cada um faz antes, rode o comando e confirme se deu certo.',
    'Se algum item não se instala por comando, explique o que fazer em vez de inventar um comando.',
    '',
    ...linhas,
  ].join('\n');
}
