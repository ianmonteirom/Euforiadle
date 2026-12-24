import { VIDAS } from './progresso';

export const LADO_INICIAL = 0.09;

export interface Janela {
  x: number;
  y: number;
  lado: number;
}

export const janela = ([x, y]: number[], erros: number): Janela => {
  const passo = Math.min(Math.max(erros / (VIDAS - 1), 0), 1);
  const lado = LADO_INICIAL ** (1 - passo);
  const abertura = (lado - LADO_INICIAL) / (1 - LADO_INICIAL);
  return { x: x * (1 - abertura), y: y * (1 - abertura), lado };
};
