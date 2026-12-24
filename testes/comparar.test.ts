import { describe, expect, it } from 'vitest';
import { comparar, compararCampo, corDoCampo } from '../src/jogo/comparar';
import type { Personagem } from '../src/jogo/tipos';

const pessoa = (dados: Partial<Personagem> = {}): Personagem => ({
  id: 'a',
  nome: 'A',
  aliases: [],
  tipo: 'Pessoa',
  apareceEm: ['T1'],
  elemento: ['Sangue'],
  estado: 'Vivo',
  associadoA: ['N-7'],
  idade: '30-40',
  classe: 'Combatente',
  ocupacoes: ['Guarda'],
  tamanho: null,
  naoConfirmados: [],
  frase: null,
  imagem: null,
  sorteavel: true,
  ...dados,
});
const criatura = (dados: Partial<Personagem> = {}) =>
  pessoa({ id: 'c', tipo: 'Criatura', idade: null, classe: null, ocupacoes: null, tamanho: 'Médio', ...dados });
const cores = (campo: Parameters<typeof compararCampo>[0], a: Personagem, b: Personagem) =>
  compararCampo(campo, a, b).map((e) => e.cor);

describe('valores simples', () => {
  it('igual é verde e diferente é vermelho', () => {
    expect(cores('estado', pessoa(), pessoa())).toEqual(['verde']);
    expect(cores('estado', pessoa(), pessoa({ estado: 'Morto' }))).toEqual(['vermelho']);
  });
  it('Nenhuma compara como qualquer valor', () => {
    expect(cores('classe', pessoa({ classe: 'Nenhuma' }), pessoa({ classe: 'Nenhuma' }))).toEqual(['verde']);
  });
});

describe('listas', () => {
  it('cada item recebe a própria cor', () => {
    const chute = pessoa({ apareceEm: ['T1', 'SP', 'PB'] });
    expect(cores('apareceEm', chute, pessoa({ apareceEm: ['SP', 'N7'] }))).toEqual(['vermelho', 'verde', 'vermelho']);
  });
  it('item fora de uma resposta incerta é cinza', () => {
    const resposta = pessoa({ apareceEm: ['PB'], naoConfirmados: ['apareceEm'] });
    expect(cores('apareceEm', pessoa({ apareceEm: ['PB', 'SP'] }), resposta)).toEqual(['verde', 'cinza']);
  });
  it('chute incerto mostra os itens conhecidos e um cinza', () => {
    const chute = pessoa({ apareceEm: ['T1'], naoConfirmados: ['apareceEm'] });
    expect(cores('apareceEm', chute, pessoa())).toEqual(['verde', 'cinza']);
  });
});

describe('setas', () => {
  it('idade na mesma faixa é verde', () => {
    expect(compararCampo('idade', pessoa({ idade: '30-40' }), pessoa())).toEqual([{ texto: '30-40', cor: 'verde' }]);
  });

  it('idade aponta para a resposta', () => {
    expect(compararCampo('idade', pessoa({ idade: '10-20' }), pessoa())[0]).toMatchObject({ cor: 'vermelho', seta: 'mais' });
    expect(compararCampo('idade', pessoa({ idade: '50-60' }), pessoa())[0].seta).toBe('menos');
  });
  it('tamanho segue Médio, Grande, Enorme', () => {
    expect(compararCampo('tamanho', criatura(), criatura({ tamanho: 'Enorme' }))[0].seta).toBe('mais');
    expect(compararCampo('tamanho', criatura({ tamanho: 'Enorme' }), criatura({ tamanho: 'Grande' }))[0].seta).toBe('menos');
  });
});

describe('sem informação', () => {
  it('não confirmado de qualquer lado é cinza', () => {
    const incerta = pessoa({ idade: null, naoConfirmados: ['idade'] });
    expect(cores('idade', incerta, pessoa())).toEqual(['cinza']);
    expect(cores('idade', pessoa(), incerta)).toEqual(['cinza']);
  });
  it('campo que só existe no chute é vermelho sem seta', () => {
    for (const campo of ['idade', 'classe', 'ocupacoes'] as const) {
      const [etiqueta] = compararCampo(campo, pessoa(), criatura());
      expect(etiqueta.cor).toBe('vermelho');
      expect(etiqueta.seta).toBeUndefined();
    }
  });
  it('campo que não existe no chute é cinza', () => {
    expect(cores('tamanho', pessoa(), criatura())).toEqual(['cinza']);
  });
});

it('a cor do campo resume as etiquetas', () => {
  const resumo = comparar(pessoa({ apareceEm: ['T1', 'SP'] }), pessoa()).map((r) => [r.campo, corDoCampo(r)]);
  expect(Object.fromEntries(resumo)).toMatchObject({ apareceEm: 'vermelho', tipo: 'verde', tamanho: 'cinza' });
});
