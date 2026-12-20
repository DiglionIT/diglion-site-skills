import type { Metadata } from 'next';
import { appCopy } from '@/lib/copy/app';
import { tamanhoDaImagem } from '@/lib/imagem-de-compartilhamento';

const IMAGEM_PADRAO = '/opengraph-image';

export function metadadosDaPagina({
  titulo,
  descricao,
  caminho,
  imagem = IMAGEM_PADRAO,
}: {
  titulo: string;
  descricao: string;
  caminho: string;
  imagem?: string;
}): Metadata {
  return {
    title: titulo,
    description: descricao,
    alternates: { canonical: caminho },
    openGraph: {
      type: 'website',
      locale: 'pt_BR',
      siteName: appCopy.name,
      title: `${titulo} · ${appCopy.name}`,
      description: descricao,
      url: caminho,
      images: [{ url: imagem, ...tamanhoDaImagem }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${titulo} · ${appCopy.name}`,
      description: descricao,
    },
  };
}
