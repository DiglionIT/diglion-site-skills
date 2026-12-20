import { NextResponse } from 'next/server';
import { detalharItem, type ItemResumo } from '@/lib/http/catalogo';

export const dynamic = 'force-dynamic';

const LIMITE_DE_ITENS = 50;
const FORMATO_DO_ID = /^[a-z0-9-]{1,60}$/;

export async function GET(request: Request) {
  const ids = (new URL(request.url).searchParams.get('ids') ?? '')
    .split(',')
    .filter((id) => FORMATO_DO_ID.test(id))
    .slice(0, LIMITE_DE_ITENS);

  const encontrados = await Promise.all(ids.map((id) => detalharItem(id).catch(() => undefined)));
  if (encontrados.includes(undefined)) return NextResponse.json({ erro: true }, { status: 502 });

  const itens = encontrados.flatMap((item): ItemResumo[] =>
    item
      ? [
          {
            id: item.id,
            nome: item.nome,
            tipo: item.tipo,
            categorias: item.categorias,
            custo: item.custo,
            usamos: item.usamos,
            o_que_faz: item.o_que_faz,
            link: item.link,
            instalar: item.instalar,
          },
        ]
      : [],
  );
  return NextResponse.json({ itens });
}
