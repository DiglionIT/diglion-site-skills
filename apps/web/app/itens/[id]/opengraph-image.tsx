import { tipos } from '@/lib/copy/catalogo';
import { detalharItem } from '@/lib/http/catalogo';
import {
  imagemDeCompartilhamento,
  tamanhoDaImagem,
  tipoDaImagem,
} from '@/lib/imagem-de-compartilhamento';

export const dynamic = 'force-dynamic';
export const alt = 'Item do catálogo da Diglion Skills';
export const size = tamanhoDaImagem;
export const contentType = tipoDaImagem;

export default async function Imagem({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = await detalharItem(id);
  return imagemDeCompartilhamento({
    etiqueta: item ? tipos[item.tipo] : 'Catálogo',
    titulo: item?.nome ?? 'Diglion Skills',
    texto: item?.o_que_faz ?? 'Skills, repositórios, conectores e sites para usar com o Claude.',
  });
}
