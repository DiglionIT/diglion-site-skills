const CHAVE = 'skills:meu-kit';
const SEM_ITENS: readonly string[] = Object.freeze([]);

type Ouvinte = () => void;

let guardados: readonly string[] | null = null;
const ouvintes = new Set<Ouvinte>();

function lerDoNavegador(): readonly string[] {
  try {
    const texto = window.localStorage.getItem(CHAVE);
    if (texto === null) return SEM_ITENS;
    const valor: unknown = JSON.parse(texto);
    if (!Array.isArray(valor)) return SEM_ITENS;
    return valor.filter((id): id is string => typeof id === 'string');
  } catch {
    return guardados ?? SEM_ITENS;
  }
}

function gravarNoNavegador(ids: readonly string[]): void {
  try {
    window.localStorage.setItem(CHAVE, JSON.stringify(ids));
  } catch {
    // Navegador sem armazenamento: o kit vale só enquanto a aba estiver aberta.
  }
}

function avisar(): void {
  for (const ouvinte of ouvintes) ouvinte();
}

export function instantaneo(): readonly string[] {
  guardados ??= lerDoNavegador();
  return guardados;
}

export function instantaneoDoServidor(): readonly string[] {
  return SEM_ITENS;
}

export function assinar(ouvinte: Ouvinte): () => void {
  ouvintes.add(ouvinte);
  const aoMudarEmOutraAba = (evento: StorageEvent) => {
    if (evento.key === CHAVE || evento.key === null) {
      guardados = lerDoNavegador();
      ouvinte();
    }
  };
  window.addEventListener('storage', aoMudarEmOutraAba);
  return () => {
    ouvintes.delete(ouvinte);
    window.removeEventListener('storage', aoMudarEmOutraAba);
  };
}

function trocar(proximos: readonly string[]): void {
  guardados = Object.freeze([...proximos]);
  gravarNoNavegador(guardados);
  avisar();
}

export function guardar(ids: readonly string[]): void {
  const atuais = instantaneo();
  const novos = ids.filter((id) => !atuais.includes(id));
  if (novos.length > 0) trocar([...atuais, ...novos]);
}

export function tirar(id: string): void {
  const atuais = instantaneo();
  if (atuais.includes(id)) trocar(atuais.filter((outro) => outro !== id));
}

export function limpar(): void {
  if (instantaneo().length > 0) trocar([]);
}
