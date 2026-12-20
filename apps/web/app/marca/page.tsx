import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Logo } from '@/components/brand/logo';
import { Logotipo } from '@/components/brand/logotipo';
import { Simbolo } from '@/components/brand/simbolo';
import { ThemeToggle } from '@/components/theme-toggle';
import { marcaCopy } from '@/lib/copy/marca';

export const metadata: Metadata = { title: marcaCopy.title, robots: { index: false } };

const WEIGHTS = [
  { className: 'font-normal', label: '400' },
  { className: 'font-medium', label: '500' },
  { className: 'font-semibold', label: '600' },
  { className: 'font-bold', label: '700' },
] as const;

const SWATCH_CLASS: Record<string, string> = {
  background: 'bg-background',
  card: 'bg-card',
  secondary: 'bg-secondary',
  foreground: 'bg-foreground',
  'muted-foreground': 'bg-muted-foreground',
  border: 'bg-border',
  primary: 'bg-primary',
  'accent-cyan': 'bg-accent-cyan',
  navy: 'bg-navy',
  deep: 'bg-deep',
};

export default function MarcaPage() {
  if (process.env.NODE_ENV === 'production') notFound();
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-12 px-6 py-10">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <Logo />
        <ThemeToggle />
      </header>

      <section className="flex flex-col gap-3">
        <p className="label-mono text-xs text-accent-cyan">{marcaCopy.title}</p>
        <h1 className="text-4xl font-semibold tracking-tight">{marcaCopy.lead}</h1>
      </section>

      <section aria-labelledby="cores" className="flex flex-col gap-4">
        <h2 id="cores" className="text-2xl font-semibold">
          {marcaCopy.colors}
        </h2>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-5">
          {marcaCopy.swatches.map((swatch) => (
            <li key={swatch.token} className="rounded-lg border border-border bg-card p-3">
              <div
                className={`h-12 rounded-md border border-border ${SWATCH_CLASS[swatch.token]}`}
              />
              <p className="mt-2 text-sm">{swatch.label}</p>
              <p className="label-mono text-xs text-muted-foreground">{swatch.token}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="fontes" className="flex flex-col gap-4">
        <h2 id="fontes" className="text-2xl font-semibold">
          {marcaCopy.fonts}
        </h2>
        <div className="rounded-xl border border-border bg-card p-6">
          <p className="mb-3 text-sm text-muted-foreground">{marcaCopy.sample}</p>
          {WEIGHTS.map((weight) => (
            <p key={weight.label} className={`text-3xl ${weight.className}`}>
              Skills para o seu projeto <span className="label-mono text-xs">{weight.label}</span>
            </p>
          ))}
          <p className="label-mono mt-6 text-sm text-accent-cyan">{marcaCopy.mono}</p>
        </div>
      </section>

      <section aria-labelledby="logo" className="flex flex-col gap-4">
        <h2 id="logo" className="text-2xl font-semibold">
          {marcaCopy.logo}
        </h2>
        <div className="flex flex-wrap items-center gap-10 rounded-xl border border-border bg-card p-6">
          <Simbolo className="size-16" />
          <Logotipo className="h-8 w-48" />
          <Logo />
        </div>
      </section>
    </main>
  );
}
