import { normalizar } from './busca.js';

export const MAXIMO_DE_PARECIDOS = 5;

function distancia(a: string, b: string): number {
  let anterior = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const atual = [i];
    for (let j = 1; j <= b.length; j++) {
      const troca = a[i - 1] === b[j - 1] ? 0 : 1;
      atual[j] = Math.min(
        (anterior[j] ?? 0) + 1,
        (atual[j - 1] ?? 0) + 1,
        (anterior[j - 1] ?? 0) + troca,
      );
    }
    anterior = atual;
  }
  return anterior[b.length] ?? 0;
}

export function parecidos(pedido: string, existentes: readonly string[]): string[] {
  const alvo = normalizar(pedido).replace(/\s+/g, '-');
  if (alvo === '') return [];
  const limite = Math.max(2, Math.floor(alvo.length / 3));
  return existentes
    .map((id) => {
      const contem = alvo.length >= 3 && (id.includes(alvo) || alvo.includes(id));
      return { id, ponto: contem ? 0 : distancia(alvo, id) };
    })
    .filter(({ ponto }) => ponto <= limite)
    .sort((a, b) => a.ponto - b.ponto || a.id.localeCompare(b.id))
    .slice(0, MAXIMO_DE_PARECIDOS)
    .map(({ id }) => id);
}
