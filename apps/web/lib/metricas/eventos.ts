export type Medicao =
  | {
      evento: 'copiar_comando';
      origem: 'item' | 'kit' | 'meu_kit' | 'conector' | 'prompt';
      alvo: string;
    }
  | { evento: 'abrir_link'; alvo: string }
  | { evento: 'guardar'; origem: 'item' | 'kit'; alvo: string }
  | { evento: 'entrar_comunidade'; origem: 'convite' | 'caixa' | 'busca' }
  | { evento: 'busca'; resultados: number };

export function medir({ evento, ...parametros }: Medicao): void {
  window.gtag?.('event', evento, parametros);
}
