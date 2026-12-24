import { comparar, corDoCampo } from './comparar';
import { VIDAS } from './progresso';
import type { Cor, Personagem } from './tipos';

const EMOJI: Record<Cor, string> = { verde: '🟩', vermelho: '🟥', cinza: '⬜' };

export const textoCompartilhar = (numero: number, chutes: Personagem[], resposta: Personagem, endereco: string) => {
  const venceu = chutes.some((c) => c.id === resposta.id);
  const linhas = chutes.map((chute) =>
    chute.id === resposta.id
      ? EMOJI.verde.repeat(9)
      : comparar(chute, resposta)
          .map((r) => EMOJI[corDoCampo(r)])
          .join(''),
  );
  const titulo = `Euforiadle nº ${numero}: ${venceu ? chutes.length : 'X'}/${VIDAS}`;
  return [titulo, '', ...linhas, '', endereco].join('\n').trim();
};
