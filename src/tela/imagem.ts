import type { Personagem } from '../jogo/tipos';
import { el } from './dom';

const silhuetaDe = (p: Personagem) => `./silhueta-${p.tipo === 'Pessoa' ? 'pessoa' : 'criatura'}.svg`;

export const enderecoDe = (p: Personagem, tamanho: 'p' | 'g') =>
  p.imagem ? `./img/${tamanho}/${p.imagem}` : silhuetaDe(p);

export const imagemDe = (p: Personagem, tamanho: 'p' | 'g', alt = '') => {
  const img = el('img', { alt, decoding: 'async', src: enderecoDe(p, tamanho) });
  img.addEventListener('error', () => (img.src = silhuetaDe(p)), { once: true });
  return img;
};
