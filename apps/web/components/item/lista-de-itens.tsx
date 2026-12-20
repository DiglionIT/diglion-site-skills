import { GuardarBotao } from '@/components/meu-kit/guardar-botao';
import type { ItemResumo } from '@/lib/http/catalogo';
import { LinhaDeItem } from './linha-de-item';

export function ListaDeItens({
  itens,
  rotulo,
  ordenada = false,
}: {
  itens: ItemResumo[];
  rotulo: string;
  ordenada?: boolean;
}) {
  const Lista = ordenada ? 'ol' : 'ul';
  return (
    <Lista aria-label={rotulo} className="mt-4 border-t border-border">
      {itens.map((item, indice) => (
        <LinhaDeItem
          key={item.id}
          item={item}
          numero={ordenada ? indice + 1 : undefined}
          acao={<GuardarBotao id={item.id} nome={item.nome} />}
        />
      ))}
    </Lista>
  );
}
