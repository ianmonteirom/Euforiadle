import type { Campo } from './tipos';

export const ROTULOS: Record<Campo, string> = {
  tipo: 'Tipo',
  estado: 'Estado',
  elemento: 'Elemento',
  idade: 'Idade',
  classe: 'Classe',
  tamanho: 'Tamanho',
  ocupacoes: 'Ocupações',
  associadoA: 'Associado a',
  apareceEm: 'Aparece em',
};

export const CAMPOS = Object.keys(ROTULOS) as Campo[];
export const CAMPOS_LARGOS: Campo[] = ['ocupacoes', 'associadoA', 'apareceEm'];
export const TAMANHOS = ['Médio', 'Grande', 'Enorme'];

export const APARICOES: Record<string, string> = {
  T1: 'Temporada 1',
  T2: 'Temporada 2',
  TM: 'Torre do Medo',
};
