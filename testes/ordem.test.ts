import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { expect, it } from 'vitest';

it('gerar de novo com gente nova preserva passado e presente', () => {
  const pasta = mkdtempSync(join(tmpdir(), 'ordem-'));
  cpSync('src/data', join(pasta, 'src/data'), { recursive: true });
  const arquivo = (nome: string) => join(pasta, 'src/data', nome);
  const ler = (nome: string) => JSON.parse(readFileSync(arquivo(nome), 'utf8'));
  const gerar = () => execFileSync('node', [resolve('scripts/ordem.mjs')], { cwd: pasta });
  const inicio = new Date(Date.now() - 20 * 86400000).toISOString().slice(0, 10);
  const gente = Array.from({ length: 40 }, (_, i) => ({ id: `p${i}`, sorteavel: true, imagem: null }));
  writeFileSync(arquivo('personagens.json'), JSON.stringify(gente));
  writeFileSync(arquivo('ordem.json'), JSON.stringify({ inicio, semente: 5, voltas: [gente.map((g) => g.id)] }));
  writeFileSync(arquivo('personagens.json'), JSON.stringify([...gente.slice(0, 39), { id: 'novo', sorteavel: true, imagem: null }]));
  gerar();
  const { voltas } = ler('ordem.json');
  expect(voltas[0].slice(0, 39)).toEqual(gente.slice(0, 39).map((g) => g.id));
  expect(voltas[0].slice(39)).toEqual(['novo']);
  expect(voltas).toHaveLength(6);
  gerar();
  expect(ler('ordem.json').voltas).toEqual(voltas);
});
