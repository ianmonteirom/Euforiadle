import { expect, it } from 'vitest';
import { buscar } from '../src/jogo/busca';
import { textoCompartilhar } from '../src/jogo/compartilhar';
import { situacao, vidasRestantes } from '../src/jogo/progresso';
import type { Personagem } from '../src/jogo/tipos';
import brutos from '../src/data/personagens.json';

const personagens = brutos as Personagem[];
const p = (id: string) => personagens.find((x) => x.id === id)!;
const ids = (texto: string, chutados: string[] = []) => buscar(personagens, texto, chutados).map((x) => x.id);

it('busca sem acento e sem maiúscula, inclusive nos outros nomes', () => {
  expect(ids('VANESSA NOVAK')).toEqual(['vanessa-novak']);
  expect(ids('ines')).toContain('ines-serafim');
  expect(ids('a noiva')).toEqual(['elisa-kuster']);
  expect(ids('s-6')[0]).toBe('arthur');
});

it('não oferece quem já foi chutado', () => {
  expect(ids('nika', ['nika'])).not.toContain('nika');
});

it('termina no acerto ou no décimo erro', () => {
  const erros = personagens.slice(1, 11).map((x) => x.id);
  const resposta = personagens[0].id;
  expect(situacao(erros.slice(0, 9), resposta)).toBe('jogando');
  expect(situacao(erros, resposta)).toBe('perdeu');
  expect(situacao([...erros.slice(0, 9), resposta], resposta)).toBe('venceu');
  expect(vidasRestantes([erros[0], resposta], resposta)).toBe(9);
});

it('compartilha sem o nome da resposta e sem laranja', () => {
  const texto = textoCompartilhar(7, [p('luana'), p('nika')], p('nika'), '');
  expect(texto).toContain('nº 7: 2/10');
  expect(texto).not.toMatch(/nika|🟧/i);
  expect(texto.split('\n')).toHaveLength(4);
});
