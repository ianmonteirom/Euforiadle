import { expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { APARICOES, CAMPOS, TAMANHOS } from '../src/jogo/campos';
import { idDoDia, numeroDoDia } from '../src/jogo/sorteio';
import type { Personagem } from '../src/jogo/tipos';
import brutos from '../src/data/personagens.json';
import ordem from '../src/data/ordem.json';

const personagens = brutos as Personagem[];
const porId = new Map(personagens.map((p) => [p.id, p]));

it('ids são únicos e os valores são conhecidos', () => {
  expect(porId.size).toBe(personagens.length);
  for (const p of personagens) {
    expect(['Pessoa', 'Criatura', 'Entidade', 'Animal'], p.id).toContain(p.tipo);
    expect(['Vivo', 'Morto', 'Desaparecido', 'Amalgamado', 'Desconhecido', null], p.id).toContain(p.estado);
    expect([...TAMANHOS, null], p.id).toContain(p.tamanho);
    for (const a of p.apareceEm ?? []) expect(APARICOES, p.id).toHaveProperty(a);
    for (const campo of p.naoConfirmados) expect(CAMPOS, p.id).toContain(campo);
    if (p.tipo === 'Pessoa') expect(p.tamanho, p.id).toBeNull();
    else expect([p.idade, p.classe, p.ocupacoes], p.id).toEqual([null, null, null]);
    if (p.idade !== null) {
      const [de, ate] = p.idade.split('-').map(Number);
      expect([de % 10, ate - de], p.id).toEqual([0, 10]);
    }
  }
});

it('nada interno vai para o site', () => {
  expect(JSON.stringify(brutos)).not.toMatch(/"vd"|\?\?\?|foundry|\.png/i);
});

it('quem pode ser sorteado tem ao menos 4 campos confirmados', () => {
  for (const p of personagens.filter((x) => x.sorteavel)) {
    const confirmados = CAMPOS.filter((c) => p[c] !== null && !p.naoConfirmados.includes(c));
    expect(confirmados.length, p.id).toBeGreaterThanOrEqual(4);
  }
});

it('todos os sorteáveis com imagem estão na ordem, senão rode npm run ordem', () => {
  const naOrdem = new Set(ordem.voltas.flat());
  const esperados = personagens.filter((p) => p.sorteavel && (!p.imagem || existsSync(`public/img/g/${p.imagem}`)));
  expect(esperados.filter((p) => !naOrdem.has(p.id)).map((p) => p.id)).toEqual([]);
  for (const id of naOrdem) expect(porId.has(id), id).toBe(true);
});

it('ninguém se repete dentro de uma volta', () => {
  for (const volta of ordem.voltas) expect(new Set(volta).size).toBe(volta.length);
});

it('acrescentar personagem no fim não muda os dias passados', () => {
  const pequena = { inicio: '2027-01-01', semente: 1, voltas: [['a', 'b', 'c']] };
  const maior = { ...pequena, voltas: [['a', 'b', 'c', 'd'], ['c', 'a', 'd', 'b']] };
  for (const dia of ['2027-01-01', '2027-01-02', '2027-01-03']) expect(idDoDia(maior, dia)).toBe(idDoDia(pequena, dia));
  expect(numeroDoDia(pequena, '2027-01-03')).toBe(3);
  expect(idDoDia(maior, '2027-01-05')).toBe('c');
});
