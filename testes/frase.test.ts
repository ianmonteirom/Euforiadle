import { expect, it } from 'vitest';
import { normalizar } from '../src/jogo/busca';
import { textoCompartilharSimples } from '../src/jogo/compartilhar';
import { somarDias } from '../src/jogo/dia';
import { MODOS, modoDoEndereco } from '../src/jogo/modos';
import { PISTAS, textoDaPista } from '../src/jogo/pistas';
import { VIDAS } from '../src/jogo/progresso';
import { idDoDia } from '../src/jogo/sorteio';
import type { Personagem } from '../src/jogo/tipos';
import brutos from '../src/data/personagens.json';

const personagens = brutos as Personagem[];
const comFrase = personagens.filter((p) => p.frase !== null);
const { padrao, token, emoji, frase } = MODOS;

it('só quem tem frase entra no sorteio, senão rode npm run ordem', () => {
  for (const volta of frase.ordem.voltas) expect([...volta].sort()).toEqual(comFrase.map((p) => p.id).sort());
});

it('as frases são únicas, sem aspas em volta e sem o nome de quem fala', () => {
  expect(new Set(comFrase.map((p) => p.frase)).size).toBe(comFrase.length);
  for (const p of comFrase) {
    expect(p.frase, p.id).toMatch(/^[^\s"“”.](.*[^\s"“”])?$/u);
    for (const nome of [p.nome, ...p.aliases]) expect(` ${normalizar(p.frase!)} `, p.id).not.toContain(` ${normalizar(nome)} `);
  }
});

it('todas as pistas existem para todas as frases', () => {
  for (const p of comFrase) for (const pista of PISTAS) expect(textoDaPista(p, pista), `${p.id} ${pista.campo}`).not.toBe('');
  expect(PISTAS.every((pista) => pista.erros < VIDAS)).toBe(true);
});

it('não cai perto do segredo dos outros modos', () => {
  expect(frase.ordem.inicio).toBe(padrao.ordem.inicio);
  for (let i = 0; i < 300; i++) {
    const id = idDoDia(frase.ordem, somarDias(frase.ordem.inicio, i));
    for (const { ordem, nome } of [padrao, token, emoji]) {
      for (let j = Math.max(0, i - 7); j <= i + 7; j++) {
        expect(idDoDia(ordem, somarDias(ordem.inicio, j)) === id, `dia ${i + 1}, ${nome}`).toBe(false);
      }
    }
  }
});

it('tem endereço, progresso e resultado próprios', () => {
  expect(modoDoEndereco('#frase')).toBe(frase);
  expect(new Set(Object.values(MODOS).map((m) => m.chave('2026-12-25'))).size).toBe(4);
  const [a, b] = personagens;
  expect(textoCompartilharSimples(frase, 2, [a, b], b, 'https://exemplo.test/jogo')).toBe(
    'Euforiadle Frase nº 2: 2/10\n\n🟥🟩\n\nhttps://exemplo.test/jogo/#frase',
  );
});
