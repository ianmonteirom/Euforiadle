import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { textoCompartilharSimples } from '../src/jogo/compartilhar';
import { somarDias } from '../src/jogo/dia';
import { MODOS, modoDoEndereco } from '../src/jogo/modos';
import { VIDAS } from '../src/jogo/progresso';
import { idDoDia } from '../src/jogo/sorteio';
import type { Personagem } from '../src/jogo/tipos';
import { janela, LADO_INICIAL } from '../src/jogo/zoom';
import focosBrutos from '../src/data/focos.json';
import brutos from '../src/data/personagens.json';

const personagens = brutos as Personagem[];
const focos: Record<string, number[]> = focosBrutos;
const { padrao, token } = MODOS;

it('todo sorteável com imagem está no sorteio de tokens e tem foco, senão rode npm run focos e npm run ordem', () => {
  const sorteados = new Set(token.ordem.voltas.flat());
  for (const p of personagens.filter((x) => x.sorteavel && x.imagem)) expect(sorteados.has(p.id), p.id).toBe(true);
  for (const id of sorteados) {
    const p = personagens.find((x) => x.id === id);
    expect(p?.imagem && existsSync(`public/img/g/${p.imagem}`), id).toBe(true);
    expect(focos[id], id).toHaveLength(2);
    for (const n of focos[id]) {
      expect(n, id).toBeGreaterThanOrEqual(0);
      expect(n + LADO_INICIAL, id).toBeLessThanOrEqual(1);
    }
  }
});

it('ninguém se repete numa volta de tokens', () => {
  for (const volta of token.ordem.voltas) expect(new Set(volta).size).toBe(volta.length);
});

it('o token do dia não é um segredo do modo Padrão da mesma semana', () => {
  expect(token.ordem.inicio).toBe(padrao.ordem.inicio);
  for (let i = 0; i < 400; i++) {
    const id = idDoDia(token.ordem, somarDias(token.ordem.inicio, i));
    for (let j = Math.max(0, i - 7); j <= i + 7; j++) {
      expect(idDoDia(padrao.ordem, somarDias(padrao.ordem.inicio, j)) === id, `dia ${i + 1}`).toBe(false);
    }
  }
});

it('cada erro abre a janela sem perder o que já aparecia, até o token inteiro', () => {
  const foco = [0.7, 0.2];
  expect(janela(foco, 0)).toEqual({ x: 0.7, y: 0.2, lado: LADO_INICIAL });
  for (let erros = 1; erros < VIDAS; erros++) {
    const antes = janela(foco, erros - 1);
    const agora = janela(foco, erros);
    expect(agora.lado).toBeGreaterThan(antes.lado);
    for (const eixo of ['x', 'y'] as const) {
      expect(agora[eixo]).toBeLessThanOrEqual(antes[eixo]);
      expect(agora[eixo] + agora.lado).toBeGreaterThanOrEqual(antes[eixo] + antes.lado);
    }
  }
  expect(janela(foco, VIDAS - 1)).toEqual({ x: 0, y: 0, lado: 1 });
});

it('o modo Padrão continua lendo o progresso já salvo', () => {
  expect(padrao.chave('2026-12-24')).toBe('2026-12-24');
  expect(token.chave('2026-12-24')).not.toBe('2026-12-24');
  expect(modoDoEndereco('')).toBe(padrao);
  expect(modoDoEndereco('#token')).toBe(token);
});

it('compartilha o token sem contar quem é', () => {
  const [a, b] = personagens;
  const texto = textoCompartilharSimples(token, 3, [a, b], b, 'https://exemplo.test/jogo');
  expect(texto).toBe('Euforiadle Token nº 3: 2/10\n\n🟥🟩\n\nhttps://exemplo.test/jogo/#token');
});
