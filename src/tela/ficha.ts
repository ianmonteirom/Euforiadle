import { CAMPOS_LARGOS, ROTULOS } from '../jogo/campos';
import { comparar } from '../jogo/comparar';
import type { Etiqueta, Personagem, Resultado } from '../jogo/tipos';
import { el } from './dom';
import { imagemDe } from './imagem';

const SINAL = { verde: '✓', vermelho: '✕', cinza: '' };
const LEITURA = { verde: 'certo', vermelho: 'errado', cinza: 'sem informação' };
const SETA = { mais: '↑', menos: '↓' };
const LEITURA_SETA = { mais: 'a resposta é maior', menos: 'a resposta é menor' };

const etiqueta = ({ texto, cor, seta }: Etiqueta) => {
  const sinal = seta ? SETA[seta] : SINAL[cor];
  const leitura = seta ? `${LEITURA[cor]}, ${LEITURA_SETA[seta]}` : LEITURA[cor];
  return el(
    'li',
    { class: `etiqueta ${cor}` },
    sinal && el('span', { class: 'sinal', 'aria-hidden': 'true' }, sinal),
    texto,
    el('span', { class: 'so-leitor' }, ` (${leitura})`),
  );
};

const campo = ({ campo, etiquetas }: Resultado) =>
  el(
    'div',
    { class: CAMPOS_LARGOS.includes(campo) ? 'campo largo' : 'campo' },
    el('h3', {}, ROTULOS[campo]),
    el('ul', {}, ...etiquetas.map(etiqueta)),
  );

const seAplica = ({ etiquetas }: Resultado) => etiquetas.some((e) => e.texto !== '—');

export const ficha = (chute: Personagem, resposta: Personagem, nova = false) =>
  el(
    'article',
    { class: `ficha${chute.id === resposta.id ? ' acerto' : ''}${nova ? ' nova' : ''}`, 'aria-label': chute.nome },
    el(
      'div',
      { class: 'dados' },
      el('h2', {}, chute.nome),
      el('div', { class: 'campos' }, ...comparar(chute, resposta).filter(seAplica).map(campo)),
    ),
    el('div', { class: 'retrato' }, imagemDe(chute, 'p')),
  );
