'use client';

import { Command } from 'cmdk';
import { Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { EVENTO_ABRIR_BUSCA } from '@/components/moldura/abrir-busca';
import { tipos } from '@/lib/copy/catalogo';
import { comunidadeCopy } from '@/lib/copy/comunidade';
import { moldura } from '@/lib/copy/moldura';
import type { ItemResumo } from '@/lib/http/catalogo';
import { medir } from '@/lib/metricas/eventos';

const ESPERA_AO_DIGITAR_MS = 120;
const copy = moldura.searchDialog;

interface Resposta {
  itens: ItemResumo[];
  total: number;
  comunidade?: string | null;
  sugestoes?: { categorias: { id: string; nome: string }[]; termos: string[] } | null;
}

type Desfecho = { texto: string; resposta: Resposta } | { texto: string; erro: true };

function ehCampoDeTexto(alvo: EventTarget | null): boolean {
  if (!(alvo instanceof HTMLElement)) return false;
  return alvo.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(alvo.tagName);
}

export function JanelaDeBusca() {
  const router = useRouter();
  const [aberta, setAberta] = useState(false);
  const [texto, setTexto] = useState('');
  const [desfecho, setDesfecho] = useState<Desfecho | null>(null);
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    const abrir = () => setAberta(true);
    const aoApertar = (evento: KeyboardEvent) => {
      if (evento.key !== '/' || evento.metaKey || evento.ctrlKey || evento.altKey) return;
      if (ehCampoDeTexto(evento.target)) return;
      evento.preventDefault();
      setAberta(true);
    };
    window.addEventListener(EVENTO_ABRIR_BUSCA, abrir);
    window.addEventListener('keydown', aoApertar);
    return () => {
      window.removeEventListener(EVENTO_ABRIR_BUSCA, abrir);
      window.removeEventListener('keydown', aoApertar);
    };
  }, []);

  const busca = texto.trim();

  useEffect(() => {
    if (!aberta || busca === '') return;
    const controle = new AbortController();
    const relogio = setTimeout(async () => {
      try {
        const resposta = await fetch(`/api/busca?q=${encodeURIComponent(busca)}`, {
          signal: controle.signal,
        });
        if (!resposta.ok) throw new Error('busca falhou');
        const dados = (await resposta.json()) as Resposta;
        setDesfecho({ texto: busca, resposta: dados });
        setAviso(dados.total === 0 ? copy.noResults(busca) : `${dados.total} resultados`);
      } catch (erro) {
        if (erro instanceof DOMException && erro.name === 'AbortError') return;
        setDesfecho({ texto: busca, erro: true });
      }
    }, ESPERA_AO_DIGITAR_MS);
    return () => {
      clearTimeout(relogio);
      controle.abort();
    };
  }, [busca, aberta]);

  const atual = busca !== '' && desfecho?.texto === busca ? desfecho : null;
  const pronto = atual !== null && 'resposta' in atual ? atual : null;
  const falhou = atual !== null && 'erro' in atual;
  const buscando = busca !== '' && atual === null;
  const parado = busca === '';

  function fechar() {
    if (pronto !== null) medir({ evento: 'busca', resultados: pronto.resposta.total });
    setAberta(false);
    setTexto('');
    setAviso('');
  }

  function ir(caminho: string) {
    fechar();
    router.push(caminho);
  }

  return (
    <Command.Dialog
      open={aberta}
      onOpenChange={(valor) => (valor ? setAberta(true) : fechar())}
      label={copy.label}
      shouldFilter={false}
      loop
      overlayClassName="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm"
      contentClassName="fixed inset-x-4 top-24 z-50 mx-auto max-w-2xl overflow-hidden rounded-xl border border-border bg-card text-foreground shadow-2xl"
    >
      <div className="flex items-center gap-3 border-b border-border px-4">
        <Search aria-hidden className="size-5 shrink-0 text-muted-foreground" />
        <Command.Input
          value={texto}
          onValueChange={setTexto}
          placeholder={copy.placeholder}
          className="h-14 w-full bg-transparent text-lg outline-none placeholder:text-muted-foreground"
        />
        <kbd className="label-mono rounded-sm border border-border px-1.5 text-xs text-muted-foreground max-sm:hidden">
          {copy.closeKey}
        </kbd>
      </div>

      <Command.List label={copy.results} className="max-h-96 overflow-y-auto p-2">
        {parado ? <p className="px-3 py-6 text-sm text-muted-foreground">{copy.hint}</p> : null}
        {buscando ? (
          <p className="px-3 py-6 text-sm text-muted-foreground">{copy.loading}</p>
        ) : null}
        {falhou ? (
          <p role="alert" className="px-3 py-6 text-sm text-destructive">
            {copy.error}
          </p>
        ) : null}

        {pronto?.resposta.itens.map((item) => (
          <Command.Item
            key={item.id}
            value={item.id}
            onSelect={() => ir(`/itens/${item.id}`)}
            className="flex cursor-pointer flex-col gap-0.5 rounded-md px-3 py-2.5 data-[selected=true]:bg-primary data-[selected=true]:text-primary-foreground"
          >
            <span className="flex items-baseline gap-2 font-medium">
              {item.nome}
              <span className="label-mono text-xs font-normal opacity-80">{tipos[item.tipo]}</span>
            </span>
            <span className="line-clamp-1 text-sm opacity-80">{item.o_que_faz}</span>
          </Command.Item>
        ))}

        {pronto !== null && pronto.resposta.total === 0 ? (
          <div className="px-3 py-4">
            <p className="text-sm">{copy.noResults(pronto.texto)}</p>
            {pronto.resposta.sugestoes?.categorias.length ? (
              <p className="label-mono mt-4 text-xs text-muted-foreground">{copy.tryCategories}</p>
            ) : null}
          </div>
        ) : null}
        {pronto?.resposta.total === 0
          ? pronto.resposta.sugestoes?.categorias.map(({ id, nome }) => (
              <Command.Item
                key={id}
                value={`categoria-${id}`}
                onSelect={() => ir(`/categorias/${id}`)}
                className="cursor-pointer rounded-md px-3 py-2.5 data-[selected=true]:bg-primary data-[selected=true]:text-primary-foreground"
              >
                {nome}
              </Command.Item>
            ))
          : null}
        {pronto?.resposta.total === 0 && pronto.resposta.sugestoes?.termos.length ? (
          <>
            <p className="label-mono mt-3 px-3 text-xs text-muted-foreground">{copy.tryTerms}</p>
            {pronto.resposta.sugestoes.termos.map((termo) => (
              <Command.Item
                key={termo}
                value={`termo-${termo}`}
                onSelect={() => setTexto(termo)}
                className="cursor-pointer rounded-md px-3 py-2.5 data-[selected=true]:bg-primary data-[selected=true]:text-primary-foreground"
              >
                {termo}
              </Command.Item>
            ))}
          </>
        ) : null}
        {pronto?.resposta.total === 0 && pronto.resposta.comunidade ? (
          <Command.Item
            value="comunidade"
            onSelect={() => {
              medir({ evento: 'entrar_comunidade', origem: 'busca' });
              window.open(pronto.resposta.comunidade ?? '', '_blank', 'noopener,noreferrer');
            }}
            className="mt-3 flex cursor-pointer flex-col gap-0.5 rounded-md border border-border px-3 py-2.5 data-[selected=true]:bg-primary data-[selected=true]:text-primary-foreground"
          >
            <span className="font-medium">{comunidadeCopy.busca.title}</span>
            <span className="text-sm opacity-80">{comunidadeCopy.busca.text}</span>
          </Command.Item>
        ) : null}
      </Command.List>
      <span role="status" className="sr-only">
        {aviso}
      </span>
    </Command.Dialog>
  );
}
