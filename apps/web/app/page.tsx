import Link from 'next/link';
import { Simbolo } from '@/components/brand/simbolo';
import { BuscaGrande } from '@/components/busca-grande';
import { GradeDeCategorias } from '@/components/inicio/grade-de-categorias';
import { ListaDeKits } from '@/components/inicio/lista-de-kits';
import { buttonVariants } from '@/components/ui/button';
import { BotaoComunidade } from '@/components/comunidade/botao-comunidade';
import { RolarParaAncora } from '@/components/moldura/rolar-para-ancora';
import { comunidadeCopy } from '@/lib/copy/comunidade';
import { inicioCopy } from '@/lib/copy/inicio';
import { lerLinkDaComunidade, listarCategorias, listarKits } from '@/lib/http/catalogo';

export const dynamic = 'force-dynamic';

export default async function Inicio() {
  const [categorias, kits, comunidade] = await Promise.all([
    listarCategorias(),
    listarKits(),
    lerLinkDaComunidade(),
  ]);

  return (
    <>
      <RolarParaAncora />
      <section className="relative overflow-hidden border-b border-border">
        <Simbolo className="pointer-events-none absolute -top-16 -right-24 w-xl opacity-10 max-sm:w-96" />
        <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-6 px-5 pt-14 pb-12 md:px-8 md:pt-24">
          <h1 className="max-w-3xl text-4xl leading-tight font-semibold tracking-tight text-balance md:text-6xl">
            {inicioCopy.title}
          </h1>
          <p className="max-w-xl text-lg text-muted-foreground">{inicioCopy.lead}</p>
          <BuscaGrande />
          <div id="categorias" className="mt-10 scroll-mt-24">
            <h2 className="label-mono mb-4 text-xs text-accent-cyan">
              {inicioCopy.categories.label}
            </h2>
            <GradeDeCategorias categorias={categorias} />
          </div>
        </div>
      </section>

      <section className="border-b border-border">
        <div className="mx-auto w-full max-w-7xl px-5 py-14 md:px-8 md:py-20">
          <h2 className="text-3xl font-semibold tracking-tight">{inicioCopy.kits.title}</h2>
          <p className="mt-2 mb-8 max-w-xl text-muted-foreground">{inicioCopy.kits.lead}</p>
          <ListaDeKits kits={kits} />
          <Link
            href="/kits"
            className="mt-6 inline-block text-sm text-accent-cyan underline underline-offset-4"
          >
            {inicioCopy.kits.all}
          </Link>
        </div>
      </section>

      <section className="border-b border-border bg-navy text-on-navy">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-start gap-5 px-5 py-14 md:px-8 md:py-20">
          <p className="label-mono text-xs text-cyan-on-navy">{inicioCopy.claude.label}</p>
          <h2 className="max-w-2xl text-3xl font-semibold tracking-tight">
            {inicioCopy.claude.title}
          </h2>
          <p className="max-w-xl text-subtitle">{inicioCopy.claude.text}</p>
          <Link href="/conectar" className={buttonVariants()}>
            {inicioCopy.claude.action}
          </Link>
        </div>
      </section>

      <section id="comunidade" aria-labelledby="comunidade-titulo" className="scroll-mt-16">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-5 py-14 md:px-8 md:py-20">
          <p className="label-mono text-xs text-accent-cyan">{comunidadeCopy.home.label}</p>
          <h2 id="comunidade-titulo" className="max-w-2xl text-3xl font-semibold tracking-tight">
            {comunidadeCopy.home.title}
          </h2>
          <p className="max-w-xl text-muted-foreground">{comunidadeCopy.home.text}</p>
          <div className="mt-2">
            <BotaoComunidade url={comunidade} />
          </div>
        </div>
      </section>
    </>
  );
}
