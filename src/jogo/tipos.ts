export type Campo =
  | 'tipo'
  | 'apareceEm'
  | 'elemento'
  | 'estado'
  | 'associadoA'
  | 'idade'
  | 'classe'
  | 'ocupacoes'
  | 'tamanho';

export interface Personagem {
  id: string;
  nome: string;
  aliases: string[];
  tipo: string;
  apareceEm: string[] | null;
  elemento: string[] | null;
  estado: string | null;
  associadoA: string[] | null;
  idade: number | null;
  classe: string | null;
  ocupacoes: string[] | null;
  tamanho: string | null;
  naoConfirmados: string[];
  frase: string | null;
  imagem: string | null;
  sorteavel: boolean;
}

export type Cor = 'verde' | 'vermelho' | 'cinza';
export type Seta = 'mais' | 'menos';

export interface Etiqueta {
  texto: string;
  cor: Cor;
  seta?: Seta;
}

export interface Resultado {
  campo: Campo;
  etiquetas: Etiqueta[];
}
