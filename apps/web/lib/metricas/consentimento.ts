export type Escolha = 'aceito' | 'recusado' | 'pendente';

const CHAVE = 'skills:metricas';

type Ouvinte = () => void;

let atual: Escolha | null = null;
const ouvintes = new Set<Ouvinte>();

function lerDoNavegador(): Escolha {
  try {
    const valor = window.localStorage.getItem(CHAVE);
    return valor === 'aceito' || valor === 'recusado' ? valor : 'pendente';
  } catch {
    return atual ?? 'pendente';
  }
}

export function escolhaAtual(): Escolha {
  atual ??= lerDoNavegador();
  return atual;
}

export function escolhaNoServidor(): null {
  return null;
}

export function assinarEscolha(ouvinte: Ouvinte): () => void {
  ouvintes.add(ouvinte);
  const aoMudarEmOutraAba = (evento: StorageEvent) => {
    if (evento.key === CHAVE || evento.key === null) {
      atual = lerDoNavegador();
      ouvinte();
    }
  };
  window.addEventListener('storage', aoMudarEmOutraAba);
  return () => {
    ouvintes.delete(ouvinte);
    window.removeEventListener('storage', aoMudarEmOutraAba);
  };
}

export function escolher(escolha: Exclude<Escolha, 'pendente'>): void {
  atual = escolha;
  try {
    window.localStorage.setItem(CHAVE, escolha);
  } catch {
    // Navegador sem armazenamento: a escolha vale só enquanto a aba estiver aberta.
  }
  for (const ouvinte of ouvintes) ouvinte();
}
