import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CaixaDaComunidade } from '@/components/comunidade/caixa-da-comunidade';
import { CopiarBotao } from '@/components/copiar-botao';
import { GuardarBotao } from '@/components/meu-kit/guardar-botao';
import { FichaDoItem } from '@/components/item/ficha-do-item';
import { ListaDeItens } from '@/components/item/lista-de-itens';
import { itemCopy, itemPagina, tipos } from '@/lib/copy/catalogo';
import { comunidadeCopy } from '@/lib/copy/comunidade';
import { detalharItem, lerLinkDaComunidade, listarCategorias } from '@/lib/http/catalogo';
import { metadadosDaPagina } from '@/lib/metadata';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const item = await detalharItem(id);
  if (item === null) return {};
  return metadadosDaPagina({
    titulo: item.nome,
    descricao: item.o_que_faz,
    caminho: `/itens/${id}`,
    imagem: `/itens/${id}/opengraph-image`,
  });
}

export default async function PaginaDoItem({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [item, categorias, comunidade] = await Promise.all([
    detalharItem(id),
    listarCategorias(),
    lerLinkDaComunidade(),
  ]);
  if (item === null) notFound();
  const principal = categorias.find((c) => c.id === item.categorias[0]);

  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-10 md:px-8 md:py-16">
      <nav
        aria-label={itemPagina.breadcrumb}
        className="mb-5 flex flex-wrap gap-2 text-sm text-muted-foreground"
      >
        <Link href="/" className="hover:text-foreground">
          {itemPagina.home}
        </Link>
        {principal ? (
          <>
            <span aria-hidden>/</span>
            <Link href={`/categorias/${principal.id}`} className="hover:text-foreground">
              {principal.nome}
            </Link>
          </>
        ) : null}
        <span aria-hidden>/</span>
        <span aria-current="page">{item.nome}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-16">
        <article>
          <p className="label-mono flex items-center gap-3 text-xs text-accent-cyan">
            {tipos[item.tipo]}
            {item.usamos ? (
              <span className="rounded-sm bg-primary px-2 py-0.5 text-xs font-medium normal-case text-primary-foreground">
                {itemCopy.usamos}
              </span>
            ) : null}
          </p>
          <h1 className="mt-3 text-4xl leading-tight font-semibold tracking-tight text-balance md:text-5xl">
            {item.nome}
          </h1>

          <h2 className="mt-10 text-sm font-medium text-muted-foreground">{itemPagina.what}</h2>
          <p className="mt-2 max-w-2xl text-lg">{item.o_que_faz}</p>

          <h2 className="mt-8 text-sm font-medium text-muted-foreground">{itemPagina.when}</h2>
          <p className="mt-2 max-w-2xl text-lg">{item.quando_usar}</p>

          <div className="mt-10">
            {item.instalar !== null ? (
              <>
                <h2 className="text-sm font-medium text-muted-foreground">{itemPagina.install}</h2>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <code className="min-w-0 flex-1 rounded-md border border-border bg-card px-4 py-3 text-sm break-all">
                    {item.instalar}
                  </code>
                  <CopiarBotao texto={item.instalar} />
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{itemPagina.installHint}</p>
              </>
            ) : (
              <p className="max-w-2xl text-muted-foreground">{itemPagina.noCommand}</p>
            )}
          </div>
        </article>

        <aside className="flex flex-col gap-4">
          <GuardarBotao id={item.id} nome={item.nome} />
          <FichaDoItem item={item} categorias={categorias} />
        </aside>
      </div>

      {item.combina.length > 0 ? (
        <section aria-labelledby="combina" className="mt-14">
          <h2 id="combina" className="text-2xl font-semibold tracking-tight">
            {itemPagina.combines}
          </h2>
          <ListaDeItens itens={item.combina} rotulo={itemPagina.combines} />
        </section>
      ) : null}

      {item.kits.length > 0 ? (
        <section aria-labelledby="kits" className="mt-14">
          <h2 id="kits" className="text-2xl font-semibold tracking-tight">
            {itemPagina.inKits}
          </h2>
          <ul className="mt-4 flex flex-wrap gap-3">
            {item.kits.map((kit) => (
              <li key={kit.id}>
                <Link
                  href={`/kits/${kit.id}`}
                  className="inline-flex h-10 items-center rounded-full border border-border px-4 text-sm transition-colors hover:border-primary/60"
                >
                  {kit.nome}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <CaixaDaComunidade
        url={comunidade}
        titulo={comunidadeCopy.item.title}
        texto={comunidadeCopy.item.text}
      />
    </div>
  );
}
