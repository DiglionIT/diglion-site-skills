import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Filtros, type FiltrosAtivos } from '@/components/categoria/filtros';
import { ListaDeItens } from '@/components/item/lista-de-itens';
import { categoriaCopy, custos, itemCopy, tipos } from '@/lib/copy/catalogo';
import { buscarItens, listarCategorias, type Custo, type Tipo } from '@/lib/http/catalogo';
import { metadadosDaPagina } from '@/lib/metadata';

export const dynamic = 'force-dynamic';

type Parametros = { id: string };
type Consulta = Record<string, string | string[] | undefined>;

function um(valor: string | string[] | undefined): string | undefined {
  return Array.isArray(valor) ? valor[0] : valor;
}

function filtrosDaConsulta(consulta: Consulta): FiltrosAtivos {
  const tipo = um(consulta['tipo']);
  const custo = um(consulta['custo']);
  return {
    ...(tipo !== undefined && tipo in tipos && { tipo: tipo as Tipo }),
    ...(custo !== undefined && custo in custos && { custo: custo as Custo }),
    ...(um(consulta['usamos']) === 'true' && { usamos: true }),
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Parametros>;
}): Promise<Metadata> {
  const { id } = await params;
  const categoria = (await listarCategorias()).find((c) => c.id === id);
  if (categoria === undefined) return {};
  return metadadosDaPagina({
    titulo: categoria.nome,
    descricao: categoria.descricao,
    caminho: `/categorias/${id}`,
  });
}

export default async function Categoria({
  params,
  searchParams,
}: {
  params: Promise<Parametros>;
  searchParams: Promise<Consulta>;
}) {
  const { id } = await params;
  const ativos = filtrosDaConsulta(await searchParams);

  const categorias = await listarCategorias();
  const categoria = categorias.find((c) => c.id === id);
  if (categoria === undefined) notFound();
  const resultado = await buscarItens({ categoria: categoria.id, ...ativos, por_pagina: 100 });

  const algumFiltro = Object.keys(ativos).length > 0;
  const base = `/categorias/${id}`;

  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-10 md:px-8 md:py-16">
      <nav
        aria-label={categoriaCopy.breadcrumb}
        className="mb-5 flex gap-2 text-sm text-muted-foreground"
      >
        <Link href="/" className="hover:text-foreground">
          {categoriaCopy.home}
        </Link>
        <span aria-hidden>/</span>
        <span aria-current="page">{categoria.nome}</span>
      </nav>
      <h1 className="max-w-3xl text-4xl leading-tight font-semibold tracking-tight text-balance md:text-5xl">
        {categoria.nome}
      </h1>
      <p className="mt-3 max-w-xl text-lg text-muted-foreground">{categoria.descricao}</p>

      <div className="mt-8">
        <Filtros base={base} ativos={ativos} />
      </div>

      <p role="status" className="mt-6 text-sm text-muted-foreground">
        {itemCopy.total(resultado.total)}
      </p>

      {resultado.total === 0 ? (
        <div className="mt-4 rounded-lg border border-border bg-card p-6">
          <p className="font-medium">
            {algumFiltro ? categoriaCopy.noMatch.title : categoriaCopy.empty.title}
          </p>
          <p className="mt-1 text-muted-foreground">
            {algumFiltro ? categoriaCopy.noMatch.text : categoriaCopy.empty.text}
          </p>
          {algumFiltro ? (
            <Link
              href={base}
              className="mt-3 inline-block text-accent-cyan underline underline-offset-4"
            >
              {categoriaCopy.clear}
            </Link>
          ) : null}
        </div>
      ) : (
        <ListaDeItens itens={resultado.itens} rotulo={categoriaCopy.list} />
      )}
    </div>
  );
}
