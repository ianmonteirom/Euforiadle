export const VIDAS = 10;
const VERSAO_DADOS = 1;
const PREFIXO = `euforiadle:${VERSAO_DADOS}`;

const ler = (chave: string) => {
  try {
    return localStorage.getItem(`${PREFIXO}:${chave}`);
  } catch {
    return null;
  }
};

const gravar = (chave: string, valor: string) => {
  try {
    localStorage.setItem(`${PREFIXO}:${chave}`, valor);
  } catch {
    return;
  }
};

export const lerChutes = (dia: string, validos: Set<string>): string[] => {
  try {
    const salvo: unknown = JSON.parse(ler(dia) ?? '[]');
    if (!Array.isArray(salvo)) return [];
    return [...new Set(salvo.filter((id) => validos.has(id)))].slice(0, VIDAS);
  } catch {
    return [];
  }
};

export const gravarChutes = (dia: string, chutes: string[]) => gravar(dia, JSON.stringify(chutes));
export const jaEntrou = () => ler('entrou') === 'sim';
export const marcarEntrada = () => gravar('entrou', 'sim');

export type Situacao = 'jogando' | 'venceu' | 'perdeu';

export const situacao = (chutes: string[], resposta: string): Situacao =>
  chutes.includes(resposta) ? 'venceu' : chutes.length >= VIDAS ? 'perdeu' : 'jogando';

export const vidasRestantes = (chutes: string[], resposta: string) =>
  VIDAS - chutes.filter((id) => id !== resposta).length;
