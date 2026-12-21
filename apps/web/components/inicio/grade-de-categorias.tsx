import Link from 'next/link';
import { inicioCopy } from '@/lib/copy/inicio';
import type { Categoria } from '@/lib/http/catalogo';

export function GradeDeCategorias({ categorias }: { categorias: Categoria[] }) {
  return (
    <ul className="grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
      {categorias.map((categoria) => (
        <li key={categoria.id} className="bg-background">
          <Link
            href={`/categorias/${categoria.id}`}
            className="flex h-full min-h-32 flex-col gap-1.5 p-5 transition-colors hover:bg-card"
          >
            <span className="flex items-baseline justify-between gap-2 text-lg font-semibold">
              {categoria.nome}
              <span className="label-mono text-xs font-normal text-accent-cyan">
                {inicioCopy.categories.items(categoria.total)}
              </span>
            </span>
            <span className="text-sm text-muted-foreground">{categoria.descricao}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
