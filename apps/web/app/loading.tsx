import { inicioCopy } from '@/lib/copy/inicio';

export default function Carregando() {
  return (
    <div role="status" aria-live="polite" className="mx-auto w-full max-w-7xl px-5 py-16 md:px-8">
      <p className="label-mono text-xs text-muted-foreground">{inicioCopy.loading}</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
        {Array.from({ length: 6 }, (_, indice) => (
          <div key={indice} className="h-32 animate-pulse rounded-lg bg-card" />
        ))}
      </div>
    </div>
  );
}
