import { expect, it } from 'vitest';
import { textoCompartilhar, textoCompartilharTodos } from '../src/jogo/compartilhar';
import { MODOS } from '../src/jogo/modos';
import { VIDAS } from '../src/jogo/progresso';
import type { Personagem } from '../src/jogo/tipos';
import brutos from '../src/data/personagens.json';

const personagens = brutos as Personagem[];
const [a, b] = personagens;
const { padrao, token, emoji, frase } = MODOS;

it('junta os quatro modos num texto só, sem contar as respostas', () => {
  const erros = personagens.filter((p) => p.id !== b.id).slice(0, VIDAS);
  const texto = textoCompartilharTodos(
    3,
    [
      { modo: padrao, chutes: [a, b], resposta: b },
      { modo: token, chutes: [b], resposta: b },
      { modo: emoji, chutes: erros, resposta: b },
      { modo: frase, chutes: [a, a, b], resposta: b },
    ],
    'https://exemplo.test/jogo',
  );
  const tabela = textoCompartilhar(3, [a, b], b, '').split('\n').slice(2).join('\n');
  expect(texto).toBe(
    `Euforiadle nº 3\n\nPadrão: 2/10\n${tabela}\n\nToken: 1/10\n🟩\n\nEmoji: X/10\n${'🟥'.repeat(10)}\n\nFrase: 3/10\n🟥🟥🟩\n\nhttps://exemplo.test/jogo`,
  );
  expect(texto).not.toContain(b.nome);
});

it('os quatro modos têm o mesmo número no mesmo dia', () => {
  expect(new Set(Object.values(MODOS).map((m) => m.ordem.inicio)).size).toBe(1);
});
