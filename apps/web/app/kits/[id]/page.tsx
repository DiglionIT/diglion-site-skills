import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ListaDeItens } from '@/components/item/lista-de-itens';
import { AcoesDoKit } from '@/components/kit/acoes-do-kit';
import { LuzDaMarca } from '@/components/marca/luz-da-marca';
import { RotuloDeSecao } from '@/components/ui/rotulo-de-secao';
import { itemCopy, kitsCopy } from '@/lib/copy/catalogo';
import { abrirKit } from '@/lib/http/catalogo';
import { metadadosDaPagina } from '@/lib/metadata';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const kit = await abrirKit(id);
  if (kit === null) return {};
  return metadadosDaPagina({ titulo: kit.nome, descricao: kit.descricao, caminho: `/kits/${id}` });
}

export default async function PaginaDoKit({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const kit = await abrirKit(id);
  if (kit === null) notFound();

  return (
    <>
    <section className="relative overflow-hidden border-b border-border">
      <LuzDaMarca />
      <div className="relative mx-auto w-full max-w-7xl px-5 pt-10 pb-14 md:px-8 md:pt-16 md:pb-20">
      <nav
        aria-label={kitsCopy.breadcrumb}
        className="mb-12 flex gap-2 text-sm text-muted-foreground"
      >
        <Link href="/" className="hover:text-foreground">
          {kitsCopy.home}
        </Link>
        <span aria-hidden>/</span>
        <Link href="/kits" className="hover:text-foreground">
          {kitsCopy.kits}
        </Link>
        <span aria-hidden>/</span>
        <span aria-current="page">{kit.nome}</span>
      </nav>
      <RotuloDeSecao>{`${kitsCopy.kitLabel} · ${itemCopy.total(kit.total)}`}</RotuloDeSecao>
      <h1 className="titulo-display mt-6 max-w-4xl text-5xl md:text-7xl">{kit.nome}</h1>
      <p className="mt-6 max-w-xl text-xl leading-relaxed text-lead">{kit.descricao}</p>

      <div className="mt-10">
        <AcoesDoKit itens={kit.itens} />
      </div>
      </div>
    </section>
    <div className="mx-auto w-full max-w-7xl px-5 py-14 md:px-8 md:py-20">
      <h2 className="titulo-display text-3xl md:text-4xl">{kitsCopy.stepsLabel}</h2>

      {kit.itens.length === 0 ? (
        <p className="mt-8 text-muted-foreground">{kitsCopy.empty}</p>
      ) : (
        <ListaDeItens itens={kit.itens} rotulo={kitsCopy.stepsLabel} ordenada />
      )}
    </div>
    </>
  );
}
