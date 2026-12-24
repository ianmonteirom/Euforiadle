import { abertos, EMOJIS } from '../jogo/emojis';
import { el } from './dom';

export const painelEmojis = (emojis: string[]) => {
  const casas = emojis.map(() => el('li', { 'aria-label': 'Emoji escondido' }, '?'));
  const legenda = el('p', { class: 'dica' });
  const no = el(
    'section',
    { class: 'painel', 'aria-label': 'Emojis do segredo' },
    el('ul', { class: 'emojis', 'aria-live': 'polite' }, ...casas),
    legenda,
  );

  const abrir = (quantos: number) =>
    casas.slice(0, quantos).forEach((casa, i) => {
      if (casa.className) return;
      casa.className = 'aberto nova';
      casa.removeAttribute('aria-label');
      casa.textContent = emojis[i];
    });

  const mostrar = (erros: number) => {
    abrir(abertos(erros));
    const faltam = EMOJIS - abertos(erros);
    legenda.textContent =
      erros === 0
        ? 'Quem é? Cada erro revela mais um emoji.'
        : faltam > 0
          ? `Mais um emoji. ${faltam === 1 ? 'Falta 1' : `Faltam ${faltam}`}.`
          : 'Todos os emojis já apareceram.';
  };

  const revelar = () => {
    abrir(EMOJIS);
    legenda.textContent = 'Os emojis do segredo.';
  };

  return { no, mostrar, revelar };
};
