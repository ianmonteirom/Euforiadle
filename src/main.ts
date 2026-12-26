import '@fontsource/cinzel/latin-700.css';
import '@fontsource/eb-garamond/latin-400.css';
import '@fontsource/share-tech-mono/latin-400.css';
import './estilo.css';
import emojisBrutos from './data/emojis.json';
import focosBrutos from './data/focos.json';
import personagensBrutos from './data/personagens.json';
import { type Partida, textoCompartilhar, textoCompartilharSimples, textoCompartilharTodos } from './jogo/compartilhar';
import { dataCurta, diaDe, relogio, segundosAteVirada } from './jogo/dia';
import { type Modo, modoDoEndereco, MODOS, outrosModos } from './jogo/modos';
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
import { abertura, comoJogar, diaCompleto } from './tela/dialogos';
import { botao, el } from './tela/dom';
import { painelEmojis } from './tela/emojis';
import { painelFrase } from './tela/frase';
import { ficha } from './tela/ficha';
import { telaFinal } from './tela/final';
import { diasPassados } from './tela/passados';
import { logo } from './tela/logo';
import { palpite } from './tela/palpite';
import { visor } from './tela/visor';

const ENDERECO: string = import.meta.env.VITE_ENDERECO ?? '';

const personagens = personagensBrutos as Personagem[];
const focos: Record<string, number[]> = focosBrutos;
const emojis: Record<string, string[]> = emojisBrutos;
const porId = new Map(personagens.map((p) => [p.id, p]));
const validos = new Set(porId.keys());
const app = document.querySelector<HTMLElement>('#app')!;
const ESPERA_POPUP = 1200;
let pulso = 0;

const abas = (atual: Modo) =>
  el(
    'nav',
    { class: 'abas', 'aria-label': 'Modos de jogo' },
    ...Object.values(MODOS).map((m) =>
      el('a', { href: `#${m.id}`, ...(m.id === atual.id ? { 'aria-current': 'page' } : {}) }, m.nome),
    ),
  );

const jogar = (escolhido?: string) => {
  clearInterval(pulso);
  const hoje = diaDe(new Date());
  const modo = modoDoEndereco(location.hash);
  const noPadrao = modo.id === 'padrao';
  const dia = escolhido ?? hoje;
  const ehHoje = dia === hoje;
  const numero = numeroDoDia(modo.ordem, dia);
  const resposta = porId.get(idDoDia(modo.ordem, dia))!;
  const chutes = lerChutes(modo.chave(dia), validos);
  const linha = noPadrao ? ficha : palpite;
  let contagem: HTMLElement | null = null;

  const ajuda = comoJogar(modo.id);
  const passados = diasPassados(
    () => listarPassados(modo.ordem, diaDe(new Date()), (d) => lerChutes(modo.chave(d), validos)),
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
  const token = modo.id === 'token' ? visor(resposta, focos[resposta.id]) : null;
  const painel =
    modo.id === 'emoji' ? painelEmojis(emojis[resposta.id]) : modo.id === 'frase' ? painelFrase(resposta) : null;
  const vazio = el('p', { class: 'comeco' }, 'O arquivo está em branco. Comece com um nome.');

  const { raiz, entrada } = campoDeBusca(
    personagens,
    () => chutes,
    (p) => {
      if (situacao(chutes, resposta.id) !== 'jogando') return;
      chutes.push(p.id);
      gravarChutes(modo.chave(dia), chutes);
      fichas.prepend(linha(p, resposta, true));
      atualizar(true);
    },
  );

  const convite = () => {
    const outro = outrosModos(modo).find(
      (m) => situacao(lerChutes(m.chave(dia), validos), idDoDia(m.ordem, dia)) === 'jogando',
    );
    return outro ? el('a', { class: 'convite', href: `#${outro.id}` }, `Jogar o modo ${outro.nome}`) : null;
  };

  const partidasDoDia = (): Partida[] | null => {
    const partidas = Object.values(MODOS).map((m) => ({
      modo: m,
      chutes: m.id === modo.id ? chutes : lerChutes(m.chave(dia), validos),
      resposta: idDoDia(m.ordem, dia),
    }));
    if (partidas.some((p) => situacao(p.chutes, p.resposta) === 'jogando')) return null;
    return partidas.map((p) => ({
      modo: p.modo,
      chutes: p.chutes.map((id) => porId.get(id)!),
      resposta: porId.get(p.resposta)!,
    }));
  };

  const atualizar = (rolar = false) => {
    const vidas = vidasRestantes(chutes, resposta.id);
    enchimento.style.width = `${(vidas / VIDAS) * 100}%`;
    numeroVidas.textContent = `${vidas}/${VIDAS}`;
    vida.setAttribute('aria-valuenow', String(vidas));
    vazio.hidden = !noPadrao || chutes.length > 0;
    if (situacao(chutes, resposta.id) === 'jogando') {
      token?.mostrar(chutes.length, rolar);
      painel?.mostrar(chutes.length);
      return;
    }
    raiz.remove();
    token?.no.remove();
    painel?.revelar();
    const nomes = chutes.map((id) => porId.get(id)!);
    const partidas = partidasDoDia();
    const compartilharTodos = partidas && (() => textoCompartilharTodos(numero, partidas, ENDERECO));
    const fim = telaFinal(
      nomes,
      resposta,
      ehHoje,
      () =>
        noPadrao
          ? textoCompartilhar(numero, nomes, resposta, ENDERECO)
          : textoCompartilharSimples(modo, numero, nomes, resposta, ENDERECO),
      compartilharTodos,
      ehHoje ? convite() : null,
    );
    contagem = fim.contagem;
    final.replaceChildren(fim.no);
    if (rolar) {
      scrollTo({ top: 0 });
      fim.no.focus({ preventScroll: true });
      if (ehHoje && partidas && compartilharTodos) {
        const completo = diaCompleto(partidas, compartilharTodos);
        setTimeout(() => {
          if (!fim.no.isConnected || document.querySelector('dialog[open]')) return;
          app.append(completo);
          completo.showModal();
        }, ESPERA_POPUP);
      }
    }
  };

  fichas.append(...chutes.map((id) => linha(porId.get(id)!, resposta)).reverse());
  app.replaceChildren(
    el('header', {}, el('div', { class: 'topo' }, logo(), vida, raiz)),
    el(
      'main',
      { class: noPadrao ? 'mesa' : 'mesa simples' },
      abas(modo),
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
      token && token.no,
      painel && painel.no,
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

addEventListener('hashchange', () => {
  if (!document.querySelector('.mesa')) return;
  jogar();
  scrollTo({ top: 0 });
});

if (jaEntrou()) jogar();
else
  app.replaceChildren(
    abertura(() => {
      marcarEntrada();
      jogar();
    }),
  );
