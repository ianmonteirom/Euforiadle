import { ROTULOS } from '../jogo/campos';
import { PISTAS, textoDaPista } from '../jogo/pistas';
import type { Personagem } from '../jogo/tipos';
import { el } from './dom';

export const painelFrase = (p: Personagem) => {
  const lista = el('dl', { class: 'pistas', 'aria-live': 'polite' });
  const legenda = el('p', { class: 'dica' });
  const no = el(
    'section',
    { class: 'painel', 'aria-label': 'Frase do segredo' },
    el('blockquote', { class: 'frase' }, `“${p.frase}”`),
    lista,
    legenda,
  );

  const abrir = (quantas: number) =>
    PISTAS.slice(lista.children.length, quantas).forEach((pista) =>
      lista.append(el('div', { class: 'nova' }, el('dt', {}, ROTULOS[pista.campo]), el('dd', {}, textoDaPista(p, pista)))),
    );

  const mostrar = (erros: number) => {
    abrir(PISTAS.filter((pista) => erros >= pista.erros).length);
    const proxima = PISTAS.find((pista) => erros < pista.erros);
    const faltam = proxima ? proxima.erros - erros : 0;
    legenda.textContent = !proxima
      ? 'Todas as pistas já apareceram.'
      : `${erros === 0 ? 'Quem disse isso? ' : ''}Mais ${faltam} ${faltam === 1 ? 'erro revela' : 'erros revelam'} uma pista.`;
  };

  const revelar = () => {
    abrir(PISTAS.length);
    legenda.textContent = 'A frase do segredo.';
  };

  return { no, mostrar, revelar };
};
