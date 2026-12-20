import Link from 'next/link';
import type { ReactNode } from 'react';
import { custos, itemCopy, tipos } from '@/lib/copy/catalogo';
import type { ItemResumo } from '@/lib/http/catalogo';

export function LinhaDeItem({
  item,
  acao,
  numero,
}: {
  item: ItemResumo;
  acao?: ReactNode;
  numero?: number;
}) {
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-1.5 border-b border-border px-1 py-5 transition-colors hover:bg-card/70">
      <div className="min-w-0">
        {numero === undefined ? null : (
          <span className="label-mono mb-1 block text-xs text-muted-foreground">
            {String(numero).padStart(2, '0')}
          </span>
        )}
        <h3 className="flex flex-wrap items-baseline gap-x-3 gap-y-1.5 text-lg font-semibold">
          <Link
            href={`/itens/${item.id}`}
            className="underline-offset-4 hover:underline focus-visible:underline"
          >
            {item.nome}
          </Link>
          <span className="label-mono text-xs font-normal text-accent-cyan">
            {tipos[item.tipo]}
          </span>
          {item.usamos ? (
            <span className="rounded-sm bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
              {itemCopy.usamos}
            </span>
          ) : null}
        </h3>
        <p className="mt-1 max-w-3xl text-muted-foreground">{item.o_que_faz}</p>
        <p className="mt-2 text-sm text-muted-foreground">{custos[item.custo]}</p>
      </div>
      {acao}
    </li>
  );
}
