import { appCopy } from '@/lib/copy/app';
import {
  imagemDeCompartilhamento,
  tamanhoDaImagem,
  tipoDaImagem,
} from '@/lib/imagem-de-compartilhamento';

export const alt = appCopy.name;
export const size = tamanhoDaImagem;
export const contentType = tipoDaImagem;

export default function Imagem() {
  return imagemDeCompartilhamento({
    etiqueta: 'Skills, repositórios e conectores',
    titulo: 'O que você vai fazer?',
    texto: appCopy.description,
  });
}
