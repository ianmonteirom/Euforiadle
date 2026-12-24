import type { Personagem } from './tipos';

export const normalizar = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const nota = (nome: string, termo: string) => {
  const alvo = normalizar(nome);
  if (alvo === termo) return 0;
  if (alvo.startsWith(termo)) return 1;
  if (alvo.includes(` ${termo}`)) return 2;
  return alvo.includes(termo) ? 3 : 9;
};

export const buscar = (personagens: Personagem[], texto: string, chutados: string[]) => {
  const termo = normalizar(texto);
  if (!termo) return [];
  return personagens
    .filter((p) => !chutados.includes(p.id))
    .map((p) => ({ p, n: Math.min(...[p.nome, ...p.aliases].map((nome) => nota(nome, termo))) }))
    .filter(({ n }) => n < 9)
    .sort((a, b) => a.n - b.n || a.p.nome.localeCompare(b.p.nome, 'pt-BR'))
    .map(({ p }) => p);
};
