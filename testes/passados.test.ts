import { describe, expect, it } from 'vitest';
import { listarPassados } from '../src/jogo/passados';

const ordem = { inicio: '2026-12-30', semente: 1, voltas: [['a', 'b', 'c', 'd']] };

describe('dias passados', () => {
  it('fica vazio no primeiro dia', () => {
    expect(listarPassados(ordem, '2026-12-30', () => [])).toEqual([]);
  });

  it('vai do mais recente ao primeiro, sem incluir hoje, e atravessa o ano', () => {
    const dias = listarPassados(ordem, '2027-01-02', () => []);
    expect(dias.map((d) => [d.numero, d.dia])).toEqual([
      [3, '2027-01-01'],
      [2, '2026-12-31'],
      [1, '2026-12-30'],
    ]);
  });

  it('mostra o resultado guardado de cada dia', () => {
    const salvos: Record<string, string[]> = {
      '2026-12-30': ['b', 'a'],
      '2026-12-31': ['c'],
      '2027-01-01': Array.from({ length: 10 }, (_, i) => `x${i}`),
    };
    const dias = listarPassados(ordem, '2027-01-02', (dia) => salvos[dia] ?? []);
    expect(dias.map((d) => [d.situacao, d.tentativas])).toEqual([
      ['perdeu', 10],
      ['jogando', 1],
      ['venceu', 2],
    ]);
  });
});
