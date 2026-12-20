import { NextResponse } from 'next/server';
import { lerLinkDaComunidade, listarCategorias } from '@/lib/http/catalogo';
import { api } from '@/lib/http/client';

export const dynamic = 'force-dynamic';

const LIMITE_DE_TEXTO = 80;
const RESULTADOS = 8;

export async function GET(request: Request) {
  const texto = new URL(request.url).searchParams.get('q')?.trim().slice(0, LIMITE_DE_TEXTO) ?? '';
  if (texto === '') return NextResponse.json({ itens: [], total: 0, sugestoes: null });

  const resposta = await api.GET('/v1/itens', {
    params: { query: { busca: texto, por_pagina: RESULTADOS } },
  });
  if (resposta.data === undefined) return NextResponse.json({ erro: true }, { status: 502 });

  const { itens, total, sugestoes } = resposta.data;
  if (sugestoes === undefined) return NextResponse.json({ itens, total, sugestoes: null });

  const [categorias, comunidade] = await Promise.all([
    listarCategorias().catch(() => []),
    lerLinkDaComunidade(),
  ]);
  return NextResponse.json({
    itens,
    total,
    comunidade,
    sugestoes: {
      termos: sugestoes.termos,
      categorias: sugestoes.categorias.map((id) => ({
        id,
        nome: categorias.find((c) => c.id === id)?.nome ?? id,
      })),
    },
  });
}
