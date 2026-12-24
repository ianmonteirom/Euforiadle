import ordemPadrao from '../data/ordem.json';
import ordemToken from '../data/ordem-token.json';
import type { Ordem } from './sorteio';

export type IdModo = 'padrao' | 'token';

export interface Modo {
  id: IdModo;
  nome: string;
  ordem: Ordem;
  chave: (dia: string) => string;
}

export const MODOS: Record<IdModo, Modo> = {
  padrao: { id: 'padrao', nome: 'Padrão', ordem: ordemPadrao, chave: (dia) => dia },
  token: { id: 'token', nome: 'Token', ordem: ordemToken, chave: (dia) => `token:${dia}` },
};

export const modoDoEndereco = (hash: string) => (hash === '#token' ? MODOS.token : MODOS.padrao);
export const outroModo = (modo: Modo) => (modo.id === 'token' ? MODOS.padrao : MODOS.token);
