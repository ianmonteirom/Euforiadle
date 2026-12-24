import { dataCurta } from '../jogo/dia';
import type { DiaPassado } from '../jogo/passados';
import { VIDAS } from '../jogo/progresso';
import { botao, el } from './dom';

const resumo = ({ situacao, tentativas }: DiaPassado) => {
  if (situacao === 'venceu') return el('span', { class: 'etiqueta verde' }, `✓ ${tentativas}/${VIDAS}`);
  if (situacao === 'perdeu') return el('span', { class: 'etiqueta vermelho' }, `✕ X/${VIDAS}`);
  return el('span', { class: 'etiqueta cinza' }, tentativas > 0 ? 'Em andamento' : 'Não jogado');
};

export const diasPassados = (dias: () => DiaPassado[], aoEscolher: (dia: string) => void) => {
  const dialogo = el('dialog', { class: 'ajuda', 'aria-labelledby': 'titulo-passados' });
  dialogo.addEventListener('click', (e) => e.target === dialogo && dialogo.close());
  const abrir = () => {
    const lista = dias().map((d) => {
      const linha = botao('', 'discreto dia', () => {
        dialogo.close();
        aoEscolher(d.dia);
      });
      linha.append(el('span', {}, `Nº ${d.numero}`), el('span', { class: 'quando' }, dataCurta(d.dia)), resumo(d));
      return el('li', {}, linha);
    });
    dialogo.replaceChildren(
      el('h2', { id: 'titulo-passados' }, 'Dias passados'),
      lista.length > 0
        ? el('ul', { class: 'dias' }, ...lista)
        : el('p', {}, 'Ainda não há dias passados. O segredo de hoje entra nesta lista à meia-noite de Brasília.'),
      botao('Fechar', 'principal', () => dialogo.close()),
    );
    dialogo.showModal();
  };
  return { dialogo, abrir };
};
