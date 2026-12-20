import Link from 'next/link';
import { inicioCopy } from '@/lib/copy/inicio';
import type { KitResumo } from '@/lib/http/catalogo';

export function ListaDeKits({ kits }: { kits: KitResumo[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {kits.map((kit) => (
        <li key={kit.id}>
          <Link
            href={`/kits/${kit.id}`}
            className="flex h-full flex-col gap-3.5 rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary/60"
          >
            <span className="text-lg leading-snug font-semibold">{kit.nome}</span>
            <span className="text-sm text-muted-foreground">{kit.descricao}</span>
            <span className="label-mono mt-auto text-xs text-accent-cyan">
              {inicioCopy.kits.items(kit.total)}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
