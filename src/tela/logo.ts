import desenho from './logo.svg?raw';
import { el } from './dom';

export const logo = () => {
  const traco = el('span', { class: 'risco' });
  traco.innerHTML = desenho;
  return el('h1', { class: 'logo' }, el('span', { class: 'so-leitor' }, 'Euforiadle'), traco);
};
