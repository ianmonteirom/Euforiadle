import { expect, it } from 'vitest';
import { textoCompartilharSimples } from '../src/jogo/compartilhar';
import { somarDias } from '../src/jogo/dia';
import { abertos, EMOJIS } from '../src/jogo/emojis';
import { MODOS, modoDoEndereco } from '../src/jogo/modos';
import { idDoDia } from '../src/jogo/sorteio';
import type { Personagem } from '../src/jogo/tipos';
import emojisBrutos from '../src/data/emojis.json';
import brutos from '../src/data/personagens.json';

const personagens = brutos as Personagem[];
const emojis: Record<string, string[]> = emojisBrutos;
const { padrao, token, emoji } = MODOS;
const letras = new Intl.Segmenter('pt-BR', { granularity: 'grapheme' });

it('todo sorteável tem emojis e está no sorteio, senão complete emojis.json e rode npm run ordem', () => {
  const sorteaveis = personagens.filter((p) => p.sorteavel).map((p) => p.id);
  expect(Object.keys(emojis).sort()).toEqual([...sorteaveis].sort());
  const sorteados = new Set(emoji.ordem.voltas.flat());
  for (const id of sorteaveis) expect(sorteados.has(id), id).toBe(true);
  for (const id of sorteados) expect(emojis[id], id).toBeDefined();
});

it('cada personagem tem um conjunto próprio de emojis, sem repetição', () => {
  const conjuntos = new Set<string>();
  for (const [id, lista] of Object.entries(emojis)) {
    expect(new Set(lista).size, id).toBe(EMOJIS);
    for (const e of lista) {
      expect([...letras.segment(e)], `${id} ${e}`).toHaveLength(1);
      expect(e, id).toMatch(/\p{Extended_Pictographic}|\u20e3/u);
    }
    conjuntos.add([...lista].sort().join(' '));
  }
  expect(conjuntos.size).toBe(Object.keys(emojis).length);
});

it('ninguém se repete numa volta nem cai perto do segredo dos outros modos', () => {
  for (const volta of emoji.ordem.voltas) expect(new Set(volta).size).toBe(volta.length);
  expect(emoji.ordem.inicio).toBe(padrao.ordem.inicio);
  for (let i = 0; i < 400; i++) {
    const id = idDoDia(emoji.ordem, somarDias(emoji.ordem.inicio, i));
    for (const { ordem, nome } of [padrao, token]) {
      for (let j = Math.max(0, i - 7); j <= i + 7; j++) {
        expect(idDoDia(ordem, somarDias(ordem.inicio, j)) === id, `dia ${i + 1}, ${nome}`).toBe(false);
      }
    }
  }
});

it('começa com um emoji e cada erro revela mais um', () => {
  expect([0, 1, 2, 3, 4, 9].map(abertos)).toEqual([1, 2, 3, 4, 4, 4]);
});

it('tem endereço, progresso e resultado próprios', () => {
  expect(modoDoEndereco('#emoji')).toBe(emoji);
  expect(new Set([padrao, token, emoji].map((m) => m.chave('2026-12-25'))).size).toBe(3);
  const [a, b] = personagens;
  expect(textoCompartilharSimples(emoji, 2, [a, b], b, 'https://exemplo.test/jogo')).toBe(
    'Euforiadle Emoji nº 2: 2/10\n\n🟥🟩\n\nhttps://exemplo.test/jogo/#emoji',
  );
});
