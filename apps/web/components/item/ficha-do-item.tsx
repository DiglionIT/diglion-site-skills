import { ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { LinkMedido } from '@/components/metricas/link-medido';
import { buttonVariants } from '@/components/ui/button';
import { custos, itemPagina, tipos } from '@/lib/copy/catalogo';
import type { Categoria, ItemDetalhado } from '@/lib/http/catalogo';

function dataBr(iso: string): string {
  const [ano, mes, dia] = iso.split('-');
  return `${dia}/${mes}/${ano}`;
}

export function FichaDoItem({
  item,
  categorias,
}: {
  item: ItemDetalhado;
  categorias: Categoria[];
}) {
  const nomes = item.categorias.map((id) => categorias.find((c) => c.id === id));
  return (
    <section aria-labelledby="ficha" className="superficie rounded-2xl border border-border p-6">
      <h2 id="ficha" className="label-marca mb-5 text-xs text-muted-foreground">
        {itemPagina.fact}
      </h2>
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] text-sm [&>*]:border-t [&>*]:border-border [&>*]:py-3 [&>dt]:pr-6">
        <dt className="text-muted-foreground">{itemPagina.type}</dt>
        <dd>{tipos[item.tipo]}</dd>
        <dt className="text-muted-foreground">{itemPagina.cost}</dt>
        <dd>{custos[item.custo]}</dd>
        <dt className="text-muted-foreground">{itemPagina.categories}</dt>
        <dd className="flex flex-wrap gap-x-3 gap-y-1">
          {nomes.map((categoria) =>
            categoria ? (
              <Link
                key={categoria.id}
                href={`/categorias/${categoria.id}`}
                className="text-accent-cyan underline underline-offset-4"
              >
                {categoria.nome}
              </Link>
            ) : null,
          )}
        </dd>
        <dt className="text-muted-foreground">{itemPagina.checkedAt}</dt>
        <dd>{dataBr(item.conferido_em)}</dd>
      </dl>
      <LinkMedido
        medicao={{ evento: 'abrir_link', alvo: item.id }}
        href={item.link}
        rel="noopener noreferrer"
        target="_blank"
        className={`${buttonVariants({ variant: 'contorno' })} mt-6 w-full`}
      >
        {itemPagina.open[item.tipo]}
        <ExternalLink aria-hidden />
      </LinkMedido>
    </section>
  );
}
