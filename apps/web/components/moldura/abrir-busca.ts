export const EVENTO_ABRIR_BUSCA = 'skills:abrir-busca';

export function abrirBusca(): void {
  window.dispatchEvent(new CustomEvent(EVENTO_ABRIR_BUSCA));
}
