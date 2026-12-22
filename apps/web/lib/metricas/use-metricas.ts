'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { assinarEscolha, escolhaAtual, escolhaNoServidor, escolher } from './consentimento';

let identificador: Promise<string | null> | null = null;

async function buscarIdentificador(): Promise<string | null> {
  try {
    const resposta = await fetch('/api/config-metricas');
    if (!resposta.ok) return null;
    return ((await resposta.json()) as { id: string | null }).id;
  } catch {
    return null;
  }
}

export function useMetricas() {
  const escolha = useSyncExternalStore(assinarEscolha, escolhaAtual, escolhaNoServidor);
  const [id, setId] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;
    identificador ??= buscarIdentificador();
    void identificador.then((valor) => {
      if (ativo) setId(valor);
    });
    return () => {
      ativo = false;
    };
  }, []);

  return { id, escolha, escolher };
}
