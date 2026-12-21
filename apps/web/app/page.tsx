import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Simbolo } from '@/components/brand/simbolo';
import { LuzDaMarca } from '@/components/marca/luz-da-marca';
import { BuscaGrande } from '@/components/busca-grande';
import { GradeDeCategorias } from '@/components/inicio/grade-de-categorias';
import { ListaDeKits } from '@/components/inicio/lista-de-kits';
import { buttonVariants } from '@/components/ui/button';
import { RotuloDeSecao } from '@/components/ui/rotulo-de-secao';
import { ConversaDeExemplo } from '@/components/conectar/conversa-de-exemplo';
import { RolarParaAncora } from '@/components/moldura/rolar-para-ancora';
import { inicioCopy } from '@/lib/copy/inicio';
import { cn } from '@/lib/utils';
import { listarCategorias, listarKits } from '@/lib/http/catalogo';

export const dynamic = 'force-dynamic';

export default async function Inicio() {
  const [categorias, kits] = await Promise.all([listarCategorias(), listarKits()]);

  return (
    <>
      <RolarParaAncora />
      <section className="relative overflow-hidden border-b border-border">
        <LuzDaMarca />
        <Simbolo className="pointer-events-none absolute -top-16 -right-24 w-xl opacity-10 max-sm:w-96" />
        <div className="relative mx-auto flex w-full max-w-7xl flex-col px-5 pt-20 pb-16 md:px-8 md:pt-32 md:pb-24">
          <RotuloDeSecao className="animate-surgir">{inicioCopy.kicker}</RotuloDeSecao>
          <h1 className="titulo-display animate-surgir mt-6 max-w-4xl text-5xl [--ordem:1] md:text-7xl">
            {inicioCopy.title}
          </h1>
          <p className="animate-surgir mt-6 max-w-xl text-lg leading-relaxed text-lead [--ordem:2] md:text-xl">
            {inicioCopy.lead}
          </p>
          <div className="animate-surgir mt-10 [--ordem:3]">
            <BuscaGrande />
          </div>
          <div id="categorias" className="mt-16 scroll-mt-24">
            <h2 className="label-mono mb-4 text-xs text-accent-cyan">
              {inicioCopy.categories.label}
            </h2>
            <GradeDeCategorias categorias={categorias} />
          </div>
        </div>
      </section>

      <section className="border-b border-border">
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-16 md:px-8 md:py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)] lg:gap-16">
          <div>
            <h2 className="titulo-display text-4xl md:text-5xl">{inicioCopy.kits.title}</h2>
            <p className="mt-4 max-w-xs text-muted-foreground">{inicioCopy.kits.lead}</p>
            <Link
              href="/kits"
              className="label-marca mt-8 inline-flex items-center gap-2 text-accent-cyan underline-offset-8 hover:underline"
            >
              {inicioCopy.kits.all}
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
          <ListaDeKits kits={kits} />
        </div>
      </section>

      <section className="relative overflow-hidden border-b border-border bg-navy text-on-navy">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-brilho-deep opacity-70"
        />
        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-5 py-14 md:px-8 md:py-24 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col items-start gap-6">
            <RotuloDeSecao tom="navy">{inicioCopy.claude.label}</RotuloDeSecao>
            <h2 className="titulo-display max-w-xl text-5xl md:text-6xl">
              {inicioCopy.claude.title}
            </h2>
            <p className="max-w-lg text-lg text-subtitle">{inicioCopy.claude.text}</p>
            <ol className="mt-2 grid w-full max-w-xl gap-x-6 gap-y-5 sm:grid-cols-3">
              {inicioCopy.claude.steps.map((passo, indice) => (
                <li
                  key={passo.title}
                  className="flex flex-col gap-1.5 border-t border-cyan-on-navy/25 pt-4"
                >
                  <span className="label-marca text-cyan-on-navy">
                    {String(indice + 1).padStart(2, '0')}
                  </span>
                  <span className="font-medium">{passo.title}</span>
                  <span className="text-sm text-subtitle">{passo.text}</span>
                </li>
              ))}
            </ol>
            <Link href="/conectar" className={cn(buttonVariants({ variant: 'marca' }), 'mt-4')}>
              {inicioCopy.claude.action}
              <ArrowRight aria-hidden />
            </Link>
          </div>
          <ConversaDeExemplo className="border border-cyan-on-navy/20 bg-deep/40 shadow-2xl" />
        </div>
      </section>

    </>
  );
}
