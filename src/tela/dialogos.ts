import { type Partida, placar } from '../jogo/compartilhar';
import { EMOJIS } from '../jogo/emojis';
import type { IdModo } from '../jogo/modos';
import { PISTAS } from '../jogo/pistas';
import { VIDAS } from '../jogo/progresso';
import { copiar } from './copiar';
import { botao, el } from './dom';
import { logo } from './logo';

const cor = (classe: string, sinal: string, texto: string) =>
  el('span', { class: `etiqueta ${classe}` }, sinal !== '' && el('span', { class: 'sinal', 'aria-hidden': 'true' }, sinal), texto);

const ajudaPadrao = () => [
  el(
    'p',
    {},
    `Todo dia, à meia-noite de Brasília, um personagem ou criatura da campanha vira o segredo do dia. Ele é o mesmo para todo mundo, e você tem ${VIDAS} vidas para descobrir quem é.`,
  ),
  el('p', {}, 'Chute um nome. Cada etiqueta da ficha é comparada com o segredo:'),
  el(
    'ul',
    { class: 'legenda' },
    el('li', {}, cor('verde', '✓', 'Verde'), ' o segredo também tem essa informação.'),
    el('li', {}, cor('vermelho', '✕', 'Vermelho'), ' o segredo não tem essa informação.'),
    el('li', {}, cor('vermelho', '↑', 'Seta'), ' a idade ou o tamanho do segredo é maior (↑) ou menor (↓).'),
    el('li', {}, cor('verde', '✓', '30-40'), ' as idades são faixas de 10 anos. Quem tem 40 fica em 40-50.'),
    el('li', {}, cor('cinza', '', 'Cinza'), ' informação que ninguém confirmou ainda.'),
  ),
  el(
    'p',
    {},
    'Pessoas têm idade, classe e ocupações. Criaturas, entidades e animais têm tamanho. Um campo que não vale para o seu chute não aparece na ficha.',
  ),
];

const ajudaToken = () => [
  el(
    'p',
    {},
    `Todo dia, à meia-noite de Brasília, um token da campanha vira o segredo. Ele aparece bem de perto, é o mesmo para todo mundo, e você tem ${VIDAS} vidas para descobrir de quem é.`,
  ),
  el('p', {}, 'Chute um nome. Cada erro gasta uma vida e afasta a imagem. Na última vida, o token aparece inteiro.'),
  el('p', {}, 'O segredo deste modo não é o mesmo dos outros, e cada modo tem as próprias vidas.'),
];

const ajudaEmoji = () => [
  el(
    'p',
    {},
    `Todo dia, à meia-noite de Brasília, um personagem ou criatura da campanha vira o segredo, descrito em ${EMOJIS} emojis. Ele é o mesmo para todo mundo, e você tem ${VIDAS} vidas para descobrir quem é.`,
  ),
  el('p', {}, 'Você começa com um emoji. Chute um nome: cada erro gasta uma vida e revela mais um, até aparecerem todos.'),
  el('p', {}, 'Os emojis falam da aparência, do elemento, do ofício ou da história. Alguns são trocadilhos.'),
  el('p', {}, 'O segredo deste modo não é o mesmo dos outros, e cada modo tem as próprias vidas.'),
];

const ajudaFrase = () => [
  el(
    'p',
    {},
    `Todo dia, à meia-noite de Brasília, uma frase dita na campanha vira o desafio. Ela é a mesma para todo mundo, e você tem ${VIDAS} vidas para descobrir quem disse.`,
  ),
  el(
    'p',
    {},
    `Chute um nome. Cada erro gasta uma vida. Com ${PISTAS[0].erros} erros, aparece onde a pessoa surge na campanha. Com ${PISTAS[1].erros}, a que ela está associada.`,
  ),
  el('p', {}, 'O segredo deste modo não é o mesmo dos outros, e cada modo tem as próprias vidas.'),
];

const AJUDAS: Record<IdModo, () => HTMLElement[]> = { padrao: ajudaPadrao, token: ajudaToken, emoji: ajudaEmoji, frase: ajudaFrase };

export const comoJogar = (modo: IdModo) => {
  const dialogo = el('dialog', { class: 'ajuda', 'aria-labelledby': 'titulo-ajuda' });
  dialogo.append(
    el('h2', { id: 'titulo-ajuda' }, 'Como jogar'),
    ...AJUDAS[modo](),
    el('p', {}, 'Perdeu um dia? Os segredos anteriores ficam em "Dias passados", cada um com o próprio progresso.'),
    botao('Entendi', 'principal', () => dialogo.close()),
  );
  dialogo.addEventListener('click', (e) => e.target === dialogo && dialogo.close());
  return dialogo;
};

export const diaCompleto = (partidas: Partida[], compartilhar: () => string) => {
  const dialogo = el('dialog', { class: 'ajuda', 'aria-labelledby': 'titulo-completo' });
  const area = el('div');
  const aviso = el('p', { class: 'copiado', role: 'status' });
  dialogo.append(
    el('h2', { id: 'titulo-completo' }, 'Você completou o dia'),
    el('p', {}, 'Os quatro modos de hoje terminaram. Que tal compartilhar o resultado agora?'),
    el(
      'ul',
      { class: 'resumo' },
      ...partidas.map(({ modo, chutes, resposta }) => {
        const venceu = chutes.some((c) => c.id === resposta.id);
        return el(
          'li',
          {},
          el('span', {}, modo.nome),
          cor(venceu ? 'verde' : 'vermelho', venceu ? '✓' : '✕', placar(chutes, resposta)),
        );
      }),
    ),
    el(
      'div',
      { class: 'acoes' },
      botao('Compartilhar os 4 modos', 'principal', () => void copiar(compartilhar(), area, aviso)),
      botao('Fechar', 'discreto', () => dialogo.close()),
    ),
    area,
    aviso,
  );
  dialogo.addEventListener('click', (e) => e.target === dialogo && dialogo.close());
  dialogo.addEventListener('close', () => dialogo.remove());
  return dialogo;
};

export const abertura = (aoComecar: () => void) =>
  el(
    'main',
    { class: 'abertura' },
    logo(),
    el('p', { class: 'chamada' }, 'Quatro segredos por dia, um em cada modo. Dez vidas para descobrir quem é.'),
    el(
      'div',
      { class: 'aviso' },
      el('strong', {}, 'Contém spoilers'),
      el('p', {}, 'O jogo revela nomes, mortes e criaturas da Temporada 1, da Temporada 2 até o episódio 15 e da Torre do Medo.'),
    ),
    botao('Começar', 'principal', aoComecar),
  );
