import Link from 'next/link';
import { categoriaCopy, custos, tipos } from '@/lib/copy/catalogo';
import type { Custo, Tipo } from '@/lib/http/catalogo';
import { cn } from '@/lib/utils';

export interface FiltrosAtivos {
  tipo?: Tipo;
  custo?: Custo;
  usamos?: boolean;
}

function endereco(base: string, filtros: FiltrosAtivos): string {
  const params = new URLSearchParams();
  if (filtros.tipo) params.set('tipo', filtros.tipo);
  if (filtros.custo) params.set('custo', filtros.custo);
  if (filtros.usamos) params.set('usamos', 'true');
  const texto = params.toString();
  return texto === '' ? base : `${base}?${texto}`;
}

function Chip({ href, ativo, children }: { href: string; ativo: boolean; children: string }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={ativo ? 'true' : undefined}
      className={cn(
        'inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm transition-colors',
        ativo
          ? 'border-foreground bg-foreground font-medium text-background'
          : 'border-border text-muted-foreground hover:border-muted-foreground hover:text-foreground',
      )}
    >
      {children}
    </Link>
  );
}

export function Filtros({ base, ativos }: { base: string; ativos: FiltrosAtivos }) {
  const algum = Boolean(ativos.tipo ?? ativos.custo ?? ativos.usamos);
  return (
    <nav aria-label={categoriaCopy.filterBy} className="flex flex-col gap-3">
      <div
        role="group"
        aria-label={categoriaCopy.type}
        className="flex flex-wrap items-center gap-2"
      >
        <span className="label-mono mr-1 text-xs text-muted-foreground">{categoriaCopy.type}</span>
        {(Object.keys(tipos) as Tipo[]).map((tipo) => (
          <Chip
            key={tipo}
            ativo={ativos.tipo === tipo}
            href={endereco(base, { ...ativos, tipo: ativos.tipo === tipo ? undefined : tipo })}
          >
            {tipos[tipo]}
          </Chip>
        ))}
      </div>
      <div
        role="group"
        aria-label={categoriaCopy.cost}
        className="flex flex-wrap items-center gap-2"
      >
        <span className="label-mono mr-1 text-xs text-muted-foreground">{categoriaCopy.cost}</span>
        {(Object.keys(custos) as Custo[]).map((custo) => (
          <Chip
            key={custo}
            ativo={ativos.custo === custo}
            href={endereco(base, { ...ativos, custo: ativos.custo === custo ? undefined : custo })}
          >
            {custos[custo]}
          </Chip>
        ))}
        <Chip
          ativo={Boolean(ativos.usamos)}
          href={endereco(base, { ...ativos, usamos: ativos.usamos ? undefined : true })}
        >
          {categoriaCopy.usamosFilter}
        </Chip>
        {algum ? (
          <Link
            href={base}
            scroll={false}
            className="ml-1 text-sm text-accent-cyan underline underline-offset-4"
          >
            {categoriaCopy.clear}
          </Link>
        ) : null}
      </div>
    </nav>
  );
}
