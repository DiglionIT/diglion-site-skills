import { CopiarBotao } from '@/components/copiar-botao';
import type { Medicao } from '@/lib/metricas/eventos';
import { cn } from '@/lib/utils';

export function Terminal({
  comando,
  rotulo,
  dica,
  botao,
  className,
  medicao,
}: {
  comando: string;
  rotulo: string;
  dica?: string;
  botao?: { rotulo: string; copiado: string };
  className?: string;
  medicao?: Medicao;
}) {
  return (
    <figure
      className={cn(
        'relative overflow-hidden rounded-2xl border border-cyan-on-navy/20 bg-terminal text-on-navy shadow-2xl shadow-primary/10',
        className,
      )}
    >
      <div aria-hidden className="bg-brilho-deep pointer-events-none absolute inset-0 opacity-80" />
      <figcaption className="relative flex items-center justify-between border-b border-cyan-on-navy/15 px-5 py-3">
        <span className="label-marca text-xs text-cyan-on-navy">{rotulo}</span>
        <span className="flex gap-1.5" aria-hidden>
          <span className="size-2 rounded-full bg-cyan-on-navy/30" />
          <span className="size-2 rounded-full bg-cyan-on-navy/30" />
          <span className="size-2 rounded-full bg-cyan-on-navy/30" />
        </span>
      </figcaption>
      <div className="relative flex flex-wrap items-center gap-4 px-5 py-6 md:px-6">
        <p className="flex w-full min-w-0 gap-3 font-mono text-base sm:w-auto sm:flex-1 md:text-lg">
          <span aria-hidden className="text-cyan-on-navy select-none">
            $
          </span>
          <code className="min-w-0 wrap-anywhere">{comando}</code>
        </p>
        <CopiarBotao texto={comando} variante="marca" medicao={medicao} {...botao} />
      </div>
      {dica ? (
        <p className="relative border-t border-cyan-on-navy/15 px-5 py-3 text-sm text-subtitle">{dica}</p>
      ) : null}
    </figure>
  );
}
