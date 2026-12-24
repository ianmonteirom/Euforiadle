import type { Personagem } from '../jogo/tipos';
import { el } from './dom';
import { imagemDe } from './imagem';

export const palpite = (chute: Personagem, resposta: Personagem, nova = false) => {
  const certo = chute.id === resposta.id;
  return el(
    'article',
    { class: `palpite ${certo ? 'verde' : 'vermelho'}${nova ? ' nova' : ''}`, 'aria-label': chute.nome },
    imagemDe(chute, 'p'),
    el('h2', {}, chute.nome),
    el('span', { class: 'sinal', 'aria-hidden': 'true' }, certo ? '✓' : '✕'),
    el('span', { class: 'so-leitor' }, certo ? 'certo' : 'errado'),
  );
};
