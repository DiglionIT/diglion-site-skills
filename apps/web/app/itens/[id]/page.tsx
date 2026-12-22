import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CaixaDaComunidade } from '@/components/comunidade/caixa-da-comunidade';
import { Terminal } from '@/components/item/terminal';
import { SeloUsamos } from '@/components/marca/selo-usamos';
import { GuardarBotao } from '@/components/meu-kit/guardar-botao';
import { FichaDoItem } from '@/components/item/ficha-do-item';
import { ListaDeItens } from '@/components/item/lista-de-itens';
import { itemPagina, tipos } from '@/lib/copy/catalogo';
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
        className="mb-10 flex flex-wrap gap-2 text-sm text-muted-foreground"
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
          <p className="flex items-center gap-4">
            <span className="label-marca text-xs text-muted-foreground">{tipos[item.tipo]}</span>
            {item.usamos ? <SeloUsamos /> : null}
          </p>
          <h1 className="titulo-display mt-4 text-5xl md:text-7xl">{item.nome}</h1>
          <h2 className="label-marca mt-8 text-xs text-muted-foreground">{itemPagina.what}</h2>
          <p className="mt-3 max-w-2xl text-xl leading-relaxed text-lead">{item.o_que_faz}</p>

          <div className="mt-10">
            {item.instalar !== null ? (
              <Terminal
                comando={item.instalar}
                rotulo={itemPagina.install}
                dica={itemPagina.installHint}
                medicao={{ evento: 'copiar_comando', origem: 'item', alvo: item.id }}
              />
            ) : (
              <p className="max-w-2xl text-muted-foreground">{itemPagina.noCommand}</p>
            )}
          </div>

          <h2 className="label-marca mt-12 text-xs text-muted-foreground">{itemPagina.when}</h2>
          <p className="mt-3 max-w-2xl text-lg">{item.quando_usar}</p>
        </article>

        <aside className="flex flex-col gap-4 lg:pt-10">
          <GuardarBotao id={item.id} nome={item.nome} />
          <FichaDoItem item={item} categorias={categorias} />
        </aside>
      </div>

      {item.combina.length > 0 ? (
        <section aria-labelledby="combina" className="mt-20">
          <h2 id="combina" className="titulo-display text-3xl md:text-4xl">
            {itemPagina.combines}
          </h2>
          <ListaDeItens itens={item.combina} rotulo={itemPagina.combines} />
        </section>
      ) : null}

      {item.kits.length > 0 ? (
        <section aria-labelledby="kits" className="mt-20">
          <h2 id="kits" className="titulo-display text-3xl md:text-4xl">
            {itemPagina.inKits}
          </h2>
          <ul className="mt-4 flex flex-wrap gap-3">
            {item.kits.map((kit) => (
              <li key={kit.id}>
                <Link
                  href={`/kits/${kit.id}`}
                  className="inline-flex h-11 items-center rounded-full border border-border-strong px-5 text-sm transition-colors hover:border-foreground"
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
