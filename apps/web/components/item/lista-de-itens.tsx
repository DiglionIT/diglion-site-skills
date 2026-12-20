import type { ItemResumo } from '@/lib/http/catalogo';
import { LinhaDeItem } from './linha-de-item';

export function ListaDeItens({ itens, rotulo }: { itens: ItemResumo[]; rotulo: string }) {
  return (
    <ul aria-label={rotulo} className="mt-4 border-t border-border">
      {itens.map((item) => (
        <LinhaDeItem key={item.id} item={item} />
      ))}
    </ul>
  );
}
