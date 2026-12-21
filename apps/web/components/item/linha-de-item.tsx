import Link from 'next/link';
import type { ReactNode } from 'react';
import { SeloUsamos } from '@/components/marca/selo-usamos';
import { custos, tipos } from '@/lib/copy/catalogo';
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
    <li className="group relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-1.5 border-b border-border py-6 transition-colors">
      <div className="flex min-w-0 gap-6 md:gap-10">
        {numero === undefined ? null : (
          <span className="w-10 shrink-0 pt-0.5 font-mono text-2xl text-accent-cyan tabular-nums md:w-14 md:text-3xl">
            {String(numero).padStart(2, '0')}
          </span>
        )}
        <div className="min-w-0">
        <h3 className="flex flex-wrap items-baseline gap-x-4 gap-y-1.5 text-xl font-medium tracking-tight">
          <Link
            href={`/itens/${item.id}`}
            className="transition-colors group-hover:text-accent-cyan after:absolute after:inset-0 focus-visible:underline"
          >
            {item.nome}
          </Link>
          <span className="label-marca text-xs font-normal text-muted-foreground">
            {tipos[item.tipo]}
          </span>
          {item.usamos ? <SeloUsamos /> : null}
        </h3>
        <p className="mt-1 max-w-3xl text-muted-foreground">{item.o_que_faz}</p>
        <p className="label-marca mt-3 text-xs text-muted-foreground">{custos[item.custo]}</p>
        </div>
      </div>
      <div className="relative z-10">{acao}</div>
    </li>
  );
}
