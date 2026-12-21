import { describe, expect, it } from 'vitest';
import { parecidos } from './parecidos.js';

const ids = [
  'impeccable',
  'taste-skill',
  'playwright',
  'frontend-design',
  'design-extract',
  'humanizer',
];

describe('parecidos', () => {
  it('acha o id com erro de digitação, do mais próximo ao mais distante', () => {
    expect(parecidos('impecable', ids)).toEqual(['impeccable']);
    expect(parecidos('playwrite', ids)).toEqual(['playwright']);
  });

  it('acha o id que contém o pedido, ou que está contido nele', () => {
    expect(parecidos('design', ids)).toEqual(['design-extract', 'frontend-design']);
    expect(parecidos('taste-skill-pro', ids)).toEqual(['taste-skill']);
  });

  it('ignora acento, caixa e espaços', () => {
    expect(parecidos('  Humanízer ', ids)).toEqual(['humanizer']);
    expect(parecidos('Taste Skill', ids)).toEqual(['taste-skill']);
  });

  it('devolve vazio quando nada se parece e no máximo cinco quando muitos', () => {
    expect(parecidos('zzzzzzzz', ids)).toEqual([]);
    expect(parecidos('', ids)).toEqual([]);
    const muitos = Array.from({ length: 12 }, (_, i) => `item-${String.fromCharCode(97 + i)}`);
    expect(parecidos('item', muitos)).toHaveLength(5);
  });
});
