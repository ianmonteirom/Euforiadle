import { somarDias } from './dia';
import { situacao, type Situacao } from './progresso';
import { idDoDia, numeroDoDia, type Ordem } from './sorteio';

export interface DiaPassado {
  dia: string;
  numero: number;
  situacao: Situacao;
  tentativas: number;
}

export const listarPassados = (ordem: Ordem, hoje: string, chutesDe: (dia: string) => string[]): DiaPassado[] =>
  Array.from({ length: numeroDoDia(ordem, hoje) - 1 }, (_, i) => {
    const dia = somarDias(ordem.inicio, i);
    const chutes = chutesDe(dia);
    return { dia, numero: i + 1, situacao: situacao(chutes, idDoDia(ordem, dia)), tentativas: chutes.length };
  }).reverse();
