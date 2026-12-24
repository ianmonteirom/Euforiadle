import '@fontsource/cinzel/latin-700.css';
import '@fontsource/eb-garamond/latin-400.css';
import '@fontsource/share-tech-mono/latin-400.css';
import './estilo.css';
import ordemBruta from './data/ordem.json';
import personagensBrutos from './data/personagens.json';
import { dataCurta, diaDe, relogio, segundosAteVirada } from './jogo/dia';
import { listarPassados } from './jogo/passados';
import {
  gravarChutes,
  jaEntrou,
  lerChutes,
  marcarEntrada,
  situacao,
  VIDAS,
  vidasRestantes,
} from './jogo/progresso';
import { idDoDia, numeroDoDia } from './jogo/sorteio';
import type { Personagem } from './jogo/tipos';
import { campoDeBusca } from './tela/busca';
import { abertura, comoJogar } from './tela/dialogos';
import { botao, el } from './tela/dom';
import { ficha } from './tela/ficha';
import { telaFinal } from './tela/final';
import { diasPassados } from './tela/passados';
import { logo } from './tela/logo';

const personagens = personagensBrutos as Personagem[];
const porId = new Map(personagens.map((p) => [p.id, p]));
const validos = new Set(porId.keys());
const app = document.querySelector<HTMLElement>('#app')!;
let pulso = 0;

const jogar = (escolhido?: string) => {
  clearInterval(pulso);
  const hoje = diaDe(new Date());
  const dia = escolhido ?? hoje;
  const ehHoje = dia === hoje;
  const numero = numeroDoDia(ordemBruta, dia);
  const resposta = porId.get(idDoDia(ordemBruta, dia))!;
  const chutes = lerChutes(dia, validos);
  let contagem: HTMLElement | null = null;

  const ajuda = comoJogar();
  const passados = diasPassados(
    () => listarPassados(ordemBruta, diaDe(new Date()), (d) => lerChutes(d, validos)),
    (d) => {
      jogar(d);
      scrollTo({ top: 0 });
    },
  );
  const vida = el('div', { class: 'vida', role: 'meter', 'aria-label': 'Vidas', 'aria-valuemin': '0', 'aria-valuemax': String(VIDAS) });
  const enchimento = el('span', { class: 'enchimento' });
  const numeroVidas = el('span', { class: 'numero' });
  vida.append(enchimento, numeroVidas);
  const virada = el('div', { class: 'virada', role: 'status' });
  const final = el('div');
  const fichas = el('div', { class: 'fichas', 'aria-live': 'polite' });
  const vazio = el('p', { class: 'comeco' }, 'O arquivo está em branco. Comece com um nome.');

  const { raiz, entrada } = campoDeBusca(
    personagens,
    () => chutes,
    (p) => {
      if (situacao(chutes, resposta.id) !== 'jogando') return;
      chutes.push(p.id);
      gravarChutes(dia, chutes);
      fichas.prepend(ficha(p, resposta, true));
      atualizar(true);
    },
  );

  const atualizar = (rolar = false) => {
    const vidas = vidasRestantes(chutes, resposta.id);
    enchimento.style.width = `${(vidas / VIDAS) * 100}%`;
    numeroVidas.textContent = `${vidas}/${VIDAS}`;
    vida.setAttribute('aria-valuenow', String(vidas));
    vazio.hidden = chutes.length > 0;
    if (situacao(chutes, resposta.id) === 'jogando') return;
    raiz.remove();
    const fim = telaFinal(
      numero,
      chutes.map((id) => porId.get(id)!),
      resposta,
      ehHoje,
    );
    contagem = fim.contagem;
    final.replaceChildren(fim.no);
    if (rolar) {
      scrollTo({ top: 0 });
      fim.no.focus({ preventScroll: true });
    }
  };

  fichas.append(...chutes.map((id) => ficha(porId.get(id)!, resposta)).reverse());
  app.replaceChildren(
    el('header', {}, el('div', { class: 'topo' }, logo(), vida, raiz)),
    el(
      'main',
      { class: 'mesa' },
      el(
        'div',
        { class: 'barra' },
        el('span', { class: 'data' }, `Nº ${numero}, ${dataCurta(dia)}`),
        !ehHoje && botao('Voltar para hoje', 'discreto', () => jogar()),
        botao('Dias passados', 'discreto', passados.abrir),
        botao('Como jogar', 'discreto', () => ajuda.showModal()),
      ),
      virada,
      final,
      vazio,
      fichas,
    ),
    el(
      'footer',
      {},
      el('p', {}, 'Projeto de fã da campanha Euforia, sem vínculo oficial com Ordem Paranormal.'),
      el('p', { class: 'versao' }, `Versão ${__VERSAO__}`),
    ),
    ajuda,
    passados.dialogo,
  );
  atualizar();
  if (matchMedia('(pointer: fine)').matches) entrada.focus();
  if (!ehHoje) return;

  pulso = window.setInterval(() => {
    const agora = new Date();
    if (diaDe(agora) === dia) {
      if (contagem) contagem.textContent = relogio(segundosAteVirada(agora));
      return;
    }
    clearInterval(pulso);
    if (contagem) contagem.textContent = relogio(0);
    virada.append(el('span', {}, 'Já é outro dia e há um novo segredo.'), botao('Jogar agora', 'principal', () => jogar()));
  }, 1000);
};

if (jaEntrou()) jogar();
else
  app.replaceChildren(
    abertura(() => {
      marcarEntrada();
      jogar();
    }),
  );
