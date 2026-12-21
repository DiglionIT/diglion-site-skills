import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { inicioCopy } from '@/lib/copy/inicio';
import type { KitResumo } from '@/lib/http/catalogo';

export function ListaDeKits({ kits }: { kits: KitResumo[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {kits.map((kit) => (
        <li key={kit.id}>
          <Link
            href={`/kits/${kit.id}`}
            className="superficie group flex h-full flex-col gap-3 rounded-xl border border-border p-6 transition-colors hover:border-border-strong"
          >
            <span className="label-marca text-xs text-accent-cyan">
              {inicioCopy.kits.items(kit.total)}
            </span>
            <span className="text-xl leading-snug font-medium tracking-tight">{kit.nome}</span>
            <span className="mb-3 text-muted-foreground">{kit.descricao}</span>
            <ArrowRight
              aria-hidden
              className="mt-auto size-5 shrink-0 text-muted-foreground transition-all duration-300 ease-out group-hover:translate-x-1 group-hover:text-accent-cyan"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
