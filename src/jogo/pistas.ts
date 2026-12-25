import { APARICOES } from './campos';
import type { Personagem } from './tipos';

export interface Pista {
  erros: number;
  campo: 'apareceEm' | 'associadoA';
}

export const PISTAS: Pista[] = [
  { erros: 3, campo: 'apareceEm' },
  { erros: 6, campo: 'associadoA' },
];

export const textoDaPista = (p: Personagem, { campo }: Pista) =>
  (p[campo] ?? []).map((item) => APARICOES[item] ?? item).join(', ');
