import { comparar, corDoCampo } from './comparar';
import { VIDAS } from './progresso';
import type { Modo } from './modos';
import type { Cor, Personagem } from './tipos';

const titulo = (nome: string, numero: number, chutes: Personagem[], resposta: Personagem) =>
  `${nome} nº ${numero}: ${chutes.some((c) => c.id === resposta.id) ? chutes.length : 'X'}/${VIDAS}`;

const EMOJI: Record<Cor, string> = { verde: '🟩', vermelho: '🟥', cinza: '⬜' };

export const textoCompartilhar = (numero: number, chutes: Personagem[], resposta: Personagem, endereco: string) => {
  const linhas = chutes.map((chute) =>
    chute.id === resposta.id
      ? EMOJI.verde.repeat(9)
      : comparar(chute, resposta)
          .map((r) => EMOJI[corDoCampo(r)])
          .join(''),
  );
  return [titulo('Euforiadle', numero, chutes, resposta), '', ...linhas, '', endereco].join('\n').trim();
};

export const textoCompartilharSimples = (
  modo: Modo,
  numero: number,
  chutes: Personagem[],
  resposta: Personagem,
  endereco: string,
) => {
  const linha = chutes.map((c) => (c.id === resposta.id ? EMOJI.verde : EMOJI.vermelho)).join('');
  const link = endereco && `${endereco.replace(/\/?$/, '/')}#${modo.id}`;
  return [titulo(`Euforiadle ${modo.nome}`, numero, chutes, resposta), '', linha, '', link].join('\n').trim();
};
