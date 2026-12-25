import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { describe, expect, it } from 'vitest';
import ordem from '../src/data/ordem.json';
import personagens from '../src/data/personagens.json';
import { enviarAviso, jaAvisou, montarAviso } from '../scripts/avisar.mjs';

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

  it('não repete o aviso no mesmo dia de Brasília', () => {
    const execucao = (created_at: string, display_title = 'Aviso do dia', conclusion = 'success') => ({ created_at, display_title, conclusion });
    const agora = new Date('2026-12-25T03:47:00Z');
    expect(jaAvisou([execucao('2026-12-25T03:07:00Z')], agora)).toBe(true);
    expect(jaAvisou([execucao('2026-12-25T02:50:00Z')], agora)).toBe(false);
    expect(jaAvisou([execucao('2026-12-25T03:07:00Z', 'Teste')], agora)).toBe(false);
    expect(jaAvisou([execucao('2026-12-25T03:07:00Z', 'Aviso do dia', 'failure')], agora)).toBe(false);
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
