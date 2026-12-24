import ordemEmoji from '../data/ordem-emoji.json';
import ordemPadrao from '../data/ordem.json';
import ordemToken from '../data/ordem-token.json';
import type { Ordem } from './sorteio';

export type IdModo = 'padrao' | 'token' | 'emoji';

export interface Modo {
  id: IdModo;
  nome: string;
  ordem: Ordem;
  chave: (dia: string) => string;
}

export const MODOS: Record<IdModo, Modo> = {
  padrao: { id: 'padrao', nome: 'Padrão', ordem: ordemPadrao, chave: (dia) => dia },
  token: { id: 'token', nome: 'Token', ordem: ordemToken, chave: (dia) => `token:${dia}` },
  emoji: { id: 'emoji', nome: 'Emoji', ordem: ordemEmoji, chave: (dia) => `emoji:${dia}` },
};

export const modoDoEndereco = (hash: string) => 
  Object.values(MODOS).find((m) => hash === `#${m.id}`) ?? MODOS.padrao;
export const outrosModos = (modo: Modo) => Object.values(MODOS).filter((m) => m.id !== modo.id);
