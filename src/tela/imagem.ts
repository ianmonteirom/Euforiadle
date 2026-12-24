import type { Personagem } from '../jogo/tipos';
import { el } from './dom';

export const imagemDe = (p: Personagem, tamanho: 'p' | 'g', alt = '') => {
  const silhueta = `./silhueta-${p.tipo === 'Pessoa' ? 'pessoa' : 'criatura'}.svg`;
  const img = el('img', { alt, decoding: 'async', src: p.imagem ? `./img/${tamanho}/${p.imagem}` : silhueta });
  img.addEventListener('error', () => (img.src = silhueta), { once: true });
  return img;
};
