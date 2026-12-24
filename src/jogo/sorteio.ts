import { diasEntre } from './dia';

export interface Ordem {
  inicio: string;
  semente: number;
  voltas: string[][];
}

export const numeroDoDia = (ordem: Ordem, dia: string) => Math.max(0, diasEntre(ordem.inicio, dia)) + 1;

export const idDoDia = (ordem: Ordem, dia: string) => {
  const sequencia = ordem.voltas.flat();
  return sequencia[(numeroDoDia(ordem, dia) - 1) % sequencia.length];
};
