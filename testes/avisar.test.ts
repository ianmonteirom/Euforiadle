import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { describe, expect, it } from 'vitest';
import ordem from '../src/data/ordem.json';
import personagens from '../src/data/personagens.json';
import { enviarAviso, montarAviso, planejar } from '../scripts/avisar.mjs';

const site = 'https://exemplo.test/';

const receber = async (respostas: number[], acao: (url: string) => Promise<void>) => {
  const corpos: unknown[] = [];
  const servidor = createServer((req, res) => {
    let corpo = '';
    req.on('data', (parte) => (corpo += parte));
    req.on('end', () => {
      corpos.push(JSON.parse(corpo));
      res.writeHead(respostas.shift() ?? 200, { 'Content-Type': 'application/json' });
      res.end('{"retry_after":0.01}');
    });
  });
  await new Promise<void>((ok) => servidor.listen(0, '127.0.0.1', ok));
  try {
    await acao(`http://127.0.0.1:${(servidor.address() as AddressInfo).port}/w`);
  } finally {
    servidor.close();
  }
  return corpos;
};

describe('aviso no Discord', () => {
  it('usa o número do dia novo logo depois da meia-noite de Brasília', () => {
    const aviso = montarAviso(new Date('2026-12-25T03:07:00Z'), '2026-12-24', site, true);
    expect(aviso.embeds[0].title).toBe('Segredo nº 2, 25/12/2026');
    expect(aviso.allowed_mentions.parse).toEqual(['everyone']);
  });

  it('não marca ninguém no teste', () => {
    const aviso = montarAviso(new Date(), ordem.inicio, site, false);
    expect(aviso.content).not.toContain('@');
    expect(aviso.allowed_mentions.parse).toEqual([]);
  });

  it('quem chega à noite espera a meia-noite de Brasília e avisa o dia seguinte', () => {
    expect(planejar(new Date('2026-12-26T02:00:00Z'))).toEqual({ dia: '2026-12-26', espera: 3605 });
    expect(planejar(new Date('2026-12-31T21:30:00Z'))).toEqual({ dia: '2027-01-01', espera: 5.5 * 3600 + 5 });
  });

  it('quem chega atrasado, até o meio-dia, avisa na hora', () => {
    expect(planejar(new Date('2026-12-26T03:00:00Z'))).toEqual({ dia: '2026-12-26', espera: 0 });
    expect(planejar(new Date('2026-12-26T10:15:00Z'))).toEqual({ dia: '2026-12-26', espera: 0 });
  });

  it('quem chega à tarde não faz nada', () => {
    expect(planejar(new Date('2026-12-26T15:00:00Z'))).toBeNull();
    expect(planejar(new Date('2026-12-26T21:00:00Z'))).toBeNull();
  });

  it('nunca conta quem é o segredo', () => {
    const texto = JSON.stringify(montarAviso(new Date(), ordem.inicio, site, true));
    expect(personagens.filter((p) => texto.includes(p.nome))).toEqual([]);
  });

  it('tenta de novo só quando o Discord pede para esperar', async () => {
    expect(await receber([429, 200], (url) => enviarAviso(url, { a: 1 }))).toHaveLength(2);
    await expect(receber([404], (url) => enviarAviso(url, { a: 1 }))).rejects.toThrow('404');
  });
});
