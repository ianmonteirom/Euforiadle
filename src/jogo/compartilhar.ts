import { comparar, corDoCampo } from './comparar';
import { VIDAS } from './progresso';
import type { Modo } from './modos';
import type { Cor, Personagem } from './tipos';

export interface Partida {
  modo: Modo;
  chutes: Personagem[];
  resposta: Personagem;
}

export const placar = (chutes: Personagem[], resposta: Personagem) =>
  `${chutes.some((c) => c.id === resposta.id) ? chutes.length : 'X'}/${VIDAS}`;

const titulo = (nome: string, numero: number, chutes: Personagem[], resposta: Personagem) =>
  `${nome} nº ${numero}: ${placar(chutes, resposta)}`;

const EMOJI: Record<Cor, string> = { verde: '🟩', vermelho: '🟥', cinza: '⬜' };

const linhasPadrao = (chutes: Personagem[], resposta: Personagem) =>
  chutes.map((chute) =>
    chute.id === resposta.id
      ? EMOJI.verde.repeat(9)
      : comparar(chute, resposta)
          .map((r) => EMOJI[corDoCampo(r)])
          .join(''),
  );

const linhaSimples = (chutes: Personagem[], resposta: Personagem) =>
  chutes.map((c) => (c.id === resposta.id ? EMOJI.verde : EMOJI.vermelho)).join('');

export const textoCompartilhar = (numero: number, chutes: Personagem[], resposta: Personagem, endereco: string) =>
  [titulo('Euforiadle', numero, chutes, resposta), '', ...linhasPadrao(chutes, resposta), '', endereco]
    .join('\n')
    .trim();

export const textoCompartilharSimples = (
  modo: Modo,
  numero: number,
  chutes: Personagem[],
  resposta: Personagem,
  endereco: string,
) => {
  const link = endereco && `${endereco.replace(/\/?$/, '/')}#${modo.id}`;
  return [titulo(`Euforiadle ${modo.nome}`, numero, chutes, resposta), '', linhaSimples(chutes, resposta), '', link].join('\n').trim();
};

export const textoCompartilharTodos = (numero: number, partidas: Partida[], endereco: string) => {
  const blocos = partidas.flatMap(({ modo, chutes, resposta }) => [
    `${modo.nome}: ${placar(chutes, resposta)}`,
    ...(modo.id === 'padrao' ? linhasPadrao(chutes, resposta) : [linhaSimples(chutes, resposta)]),
    '',
  ]);
  return [`Euforiadle nº ${numero}`, '', ...blocos, endereco].join('\n').trim();
};
