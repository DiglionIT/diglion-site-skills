import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ListaDeItens } from '@/components/item/lista-de-itens';
import { AcoesDoKit } from '@/components/kit/acoes-do-kit';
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
    <div className="mx-auto w-full max-w-7xl px-5 py-10 md:px-8 md:py-16">
      <nav
        aria-label={kitsCopy.breadcrumb}
        className="mb-5 flex gap-2 text-sm text-muted-foreground"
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
      <h1 className="max-w-3xl text-4xl leading-tight font-semibold tracking-tight text-balance md:text-5xl">
        {kit.nome}
      </h1>
      <p className="mt-3 max-w-xl text-lg text-muted-foreground">{kit.descricao}</p>
      <p className="label-mono mt-4 text-xs text-accent-cyan">{itemCopy.total(kit.total)}</p>

      <div className="mt-8">
        <AcoesDoKit itens={kit.itens} />
      </div>

      {kit.itens.length === 0 ? (
        <p className="mt-8 text-muted-foreground">{kitsCopy.empty}</p>
      ) : (
        <ListaDeItens itens={kit.itens} rotulo={kitsCopy.stepsLabel} ordenada />
      )}
    </div>
  );
}
