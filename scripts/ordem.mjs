import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';

const PADRAO = { arquivo: 'src/data/ordem.json', semente: 20261224 };
const TOKEN = { arquivo: 'src/data/ordem-token.json', semente: 20270611 };
const EMOJI = { arquivo: 'src/data/ordem-emoji.json', semente: 20270918 };
const FRASE = { arquivo: 'src/data/ordem-frase.json', semente: 20271102 };
const VOLTAS_FUTURAS = 5;
const DISTANCIA = 15;
const DISTANCIA_ENTRE_MODOS = 7;
const TENTATIVAS = 200;
const DIA = 86400000;

const hoje = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
const personagens = JSON.parse(await readFile('src/data/personagens.json', 'utf8'));
const emojis = existsSync('src/data/emojis.json') ? JSON.parse(await readFile('src/data/emojis.json', 'utf8')) : {};
const temArte = (p) => existsSync(`public/img/g/${p.imagem}`);
const candidatosPadrao = personagens.filter((p) => p.sorteavel && (!p.imagem || temArte(p))).map((p) => p.id);
const candidatosToken = personagens.filter((p) => p.sorteavel && p.imagem && temArte(p)).map((p) => p.id);
const candidatosFrase = personagens.filter((p) => p.frase).map((p) => p.id);
const candidatosEmoji = personagens.filter((p) => p.sorteavel && emojis[p.id]).map((p) => p.id);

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

const novaVolta = (candidatos, anterior, semente) => {
  const recentes = new Set(anterior.slice(-DISTANCIA));
  const volta = embaralhar(candidatos, semente);
  return [
    ...volta.filter((id) => !recentes.has(id)),
    ...volta.filter((id) => recentes.has(id)),
  ];
};

const afastar = (volta, fixos, anteriores, outras) => {
  const saida = [...volta];
  const cabe = (id, i) => {
    const dia = anteriores.length + i;
    const vizinhos = outras.flatMap((outra) =>
      outra.slice(Math.max(0, dia - DISTANCIA_ENTRE_MODOS), dia + DISTANCIA_ENTRE_MODOS + 1),
    );
    const recentes = anteriores.slice(Math.max(0, dia - DISTANCIA));
    return !vizinhos.includes(id) && !recentes.includes(id);
  };
  for (let i = fixos; i < saida.length; i++) {
    if (cabe(saida[i], i)) continue;
    const troca = saida.findIndex((id, j) => j >= fixos && j !== i && cabe(id, i) && cabe(saida[i], j));
    if (troca >= 0) [saida[i], saida[troca]] = [saida[troca], saida[i]];
  }
  return { volta: saida, conflitos: saida.filter((id, i) => i >= fixos && !cabe(id, i)).length };
};

const zerar = process.argv.includes('--zerar');

const gerar = async ({ arquivo, semente }, candidatos, inicio, outras = []) => {
  const nova = zerar || !existsSync(arquivo);
  const ordem = nova
    ? { inicio, semente, voltas: [embaralhar(candidatos, semente)] }
    : JSON.parse(await readFile(arquivo, 'utf8'));
  const passados = Math.max(0, Math.round((Date.parse(hoje) - Date.parse(ordem.inicio)) / DIA));
  const voltas = [];
  let restante = passados;
  for (const volta of ordem.voltas) {
    if (restante >= volta.length) {
      voltas.push(volta);
      restante -= volta.length;
      continue;
    }
    const fixos = nova ? 0 : restante + 1;
    const jogados = volta.slice(0, fixos);
    const futuros = volta.slice(fixos).filter((id) => candidatos.includes(id));
    const presentes = new Set([...jogados, ...futuros]);
    const novos = embaralhar(
      candidatos.filter((id) => !presentes.has(id)),
      ordem.semente + voltas.length,
    );
    voltas.push(afastar([...jogados, ...futuros, ...novos], fixos, voltas.flat(), outras).volta);
    break;
  }
  for (let i = 0; i < VOLTAS_FUTURAS; i++) {
    const anteriores = voltas.flat();
    let melhor = null;
    for (let t = 0; t < TENTATIVAS && melhor?.conflitos !== 0; t++) {
      const volta = novaVolta(candidatos, voltas.at(-1), ordem.semente + voltas.length + t * 1000);
      const tentativa = afastar(volta, 0, anteriores, outras);
      if (!melhor || tentativa.conflitos < melhor.conflitos) melhor = tentativa;
    }
    voltas.push(melhor.volta);
  }
  await writeFile(arquivo, `${JSON.stringify({ ...ordem, voltas }, null, 1)}\n`);
  console.log(`${arquivo}: ${candidatos.length} personagens no sorteio, ${voltas.flat().length} dias gravados desde ${ordem.inicio}`);
  return { ...ordem, voltas };
};

const padrao = await gerar(PADRAO, candidatosPadrao, hoje);
const outras = [padrao.voltas.flat()];
if (candidatosToken.length) outras.push((await gerar(TOKEN, candidatosToken, padrao.inicio, outras)).voltas.flat());
if (candidatosEmoji.length) outras.push((await gerar(EMOJI, candidatosEmoji, padrao.inicio, outras)).voltas.flat());
if (candidatosFrase.length) await gerar(FRASE, candidatosFrase, padrao.inicio, outras);
