import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { CAMINHO_DO_SIMBOLO } from '@/components/brand/simbolo';
import { appCopy } from '@/lib/copy/app';

export const tamanhoDaImagem = { width: 1200, height: 630 };
export const tipoDaImagem = 'image/png';

const FUNDO = '#0b1b32';
const AZUL = '#0c67f0';
const CIANO = '#82e0f9';
const CLARO = '#f5f7f7';
const SUAVE = '#bed7ff';

export const arquivoDaFonte = './app/fonts/HankenGrotesk-700.woff';

async function carregarFonte(): Promise<Buffer> {
  return readFile(join(process.cwd(), arquivoDaFonte));
}

export async function imagemDeCompartilhamento({
  etiqueta,
  titulo,
  texto,
}: {
  etiqueta: string;
  titulo: string;
  texto: string;
}): Promise<ImageResponse> {
  const fonte = await carregarFonte();
  const tamanhoDoTitulo = titulo.length > 28 ? 68 : 88;
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 72,
        background: FUNDO,
        color: CLARO,
        fontFamily: 'Hanken Grotesk',
        position: 'relative',
      }}
    >
      <svg
        width="560"
        height="560"
        viewBox="-446 -446 892 892"
        style={{ position: 'absolute', right: -80, top: -60, opacity: 0.16 }}
      >
        <path fill={AZUL} d={CAMINHO_DO_SIMBOLO} />
      </svg>
      <div style={{ display: 'flex', fontSize: 30, color: CIANO, letterSpacing: 4 }}>
        {etiqueta.toUpperCase()}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 940 }}>
        <div style={{ display: 'flex', fontSize: tamanhoDoTitulo, lineHeight: 1.05 }}>{titulo}</div>
        <div
          style={{ display: 'flex', fontSize: 34, lineHeight: 1.3, color: SUAVE, marginTop: 28 }}
        >
          {texto.length > 130 ? `${texto.slice(0, 127)}...` : texto}
        </div>
      </div>
      <div style={{ display: 'flex', fontSize: 30 }}>{appCopy.name}</div>
    </div>,
    { ...tamanhoDaImagem, fonts: [{ name: 'Hanken Grotesk', data: fonte, weight: 700, style: 'normal' }] },
  );
}
