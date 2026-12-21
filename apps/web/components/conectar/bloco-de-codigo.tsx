import { CopiarBotao } from '@/components/copiar-botao';

export function BlocoDeCodigo({
  texto,
  rotulo,
  copiado,
}: {
  texto: string;
  rotulo: string;
  copiado: string;
}) {
  return (
    <div className="flex flex-col gap-3">
      <pre className="superficie overflow-x-auto rounded-2xl border border-border p-6 font-mono text-sm leading-relaxed whitespace-pre-wrap break-words">
        <code>{texto}</code>
      </pre>
      <div className="flex flex-wrap items-center gap-3">
        <CopiarBotao texto={texto} rotulo={rotulo} copiado={copiado} variante="marca" />
      </div>
    </div>
  );
}
