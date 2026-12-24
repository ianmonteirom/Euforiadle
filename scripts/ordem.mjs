import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';

const ARQUIVO = 'src/data/ordem.json';
const VOLTAS_FUTURAS = 5;
const DISTANCIA = 15;
const DIA = 86400000;

const hoje = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
const personagens = JSON.parse(await readFile('src/data/personagens.json', 'utf8'));
const candidatos = personagens
  .filter((p) => p.sorteavel && (!p.imagem || existsSync(`public/img/g/${p.imagem}`)))
  .map((p) => p.id);

const gerador = (semente) => () => {
  semente = (semente + 0x6d2b79f5) | 0;
  let t = Math.imul(semente ^ (semente >>> 15), 1 | semente);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const embaralhar = (lista, semente) => {
  const sorteio = gerador(semente);
  const saida = [...lista];
  for (let i = saida.length - 1; i > 0; i--) {
    const j = Math.floor(sorteio() * (i + 1));
    [saida[i], saida[j]] = [saida[j], saida[i]];
  }
  return saida;
};

const novaVolta = (anterior, semente) => {
  const recentes = new Set(anterior.slice(-DISTANCIA));
  const volta = embaralhar(candidatos, semente);
  return [
    ...volta.filter((id) => !recentes.has(id)),
    ...volta.filter((id) => recentes.has(id)),
  ];
};

const zerar = process.argv.includes('--zerar');
const ordem =
  !zerar && existsSync(ARQUIVO)
    ? JSON.parse(await readFile(ARQUIVO, 'utf8'))
    : { inicio: hoje, semente: 20261224, voltas: [embaralhar(candidatos, 20261224)] };

const passados = Math.max(0, Math.round((Date.parse(hoje) - Date.parse(ordem.inicio)) / DIA));
const voltas = [];
let restante = passados;
for (const volta of ordem.voltas) {
  if (restante >= volta.length) {
    voltas.push(volta);
    restante -= volta.length;
    continue;
  }
  const jogados = volta.slice(0, restante + 1);
  const futuros = volta.slice(restante + 1).filter((id) => candidatos.includes(id));
  const presentes = new Set([...jogados, ...futuros]);
  const novos = embaralhar(
    candidatos.filter((id) => !presentes.has(id)),
    ordem.semente + voltas.length,
  );
  voltas.push([...jogados, ...futuros, ...novos]);
  break;
}
for (let i = 0; i < VOLTAS_FUTURAS; i++) {
  voltas.push(novaVolta(voltas.at(-1), ordem.semente + voltas.length));
}

const texto = JSON.stringify({ ...ordem, voltas }, null, 1);
await writeFile(ARQUIVO, `${texto}\n`);
console.log(`${candidatos.length} personagens no sorteio, ${voltas.flat().length} dias gravados desde ${ordem.inicio}`);
