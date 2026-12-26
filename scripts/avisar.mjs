import { appendFile, readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const DIA = 86400000;
const MEIO_DIA = 12 * 3600;
const ESPERA_MAXIMA = 5.6 * 3600;
const FOLGA = 5;

const diaDe = (data) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(data);

const segundosDoDia = (data) => {
  const hora = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Sao_Paulo', timeStyle: 'medium' }).format(data);
  const [h, m, s] = hora.split(':').map(Number);
  return h * 3600 + m * 60 + s;
};

export const planejar = (agora) => {
  const segundos = segundosDoDia(agora);
  if (segundos < MEIO_DIA) return { dia: diaDe(agora), espera: 0 };
  const espera = 86400 - segundos + FOLGA;
  return espera <= ESPERA_MAXIMA ? { dia: diaDe(new Date(agora.getTime() + espera * 1000)), espera } : null;
};

export const montarAviso = (agora, inicio, site, marcar) => {
  const hoje = diaDe(agora);
  const numero = Math.max(0, Math.round((Date.parse(hoje) - Date.parse(inicio)) / DIA)) + 1;
  return {
    username: 'Euforiadle',
    avatar_url: `${site}icone-grande.png?v=1.5.3`,
    content: marcar ? '@everyone Há um novo segredo no Euforiadle!' : 'Teste do Euforiadle, sem marcar ninguém.',
    allowed_mentions: { parse: marcar ? ['everyone'] : [] },
    embeds: [
      {
        title: `Segredo nº ${numero}, ${hoje.split('-').reverse().join('/')}`,
        url: site,
        description: 'Dez vidas para descobrir quem é. Perdeu algum dia? Ele está em "Dias passados".',
        color: 0xff1f55,
      },
    ],
  };
};

export const enviarAviso = async (webhook, aviso, tentativas = 3) => {
  const resposta = await fetch(`${webhook}?wait=true`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(aviso),
  });
  if (resposta.status === 429 && tentativas > 1) {
    const { retry_after: espera = 1 } = await resposta.json();
    await new Promise((ok) => setTimeout(ok, espera * 1000));
    return enviarAviso(webhook, aviso, tentativas - 1);
  }
  if (!resposta.ok) throw new Error(`O Discord recusou o aviso (${resposta.status}).`);
};

const esperar = async () => {
  const plano = planejar(new Date());
  if (!plano) {
    console.log('Ainda é cedo. Outra execução espera a meia-noite.');
    return;
  }
  console.log(`Aviso de ${plano.dia}, em ${Math.round(plano.espera / 60)} minutos.`);
  await new Promise((ok) => setTimeout(ok, plano.espera * 1000));
  await appendFile(process.env.GITHUB_OUTPUT, `dia=${plano.dia}\n`);
};

const enviar = async () => {
  const { DISCORD_WEBHOOK: webhook, SITE: site, MARCAR: marcar } = process.env;
  if (!webhook) throw new Error('O segredo DISCORD_WEBHOOK não foi criado.');
  const { inicio } = JSON.parse(await readFile(new URL('../src/data/ordem.json', import.meta.url), 'utf8'));
  await enviarAviso(webhook.trim(), montarAviso(new Date(), inicio, site, marcar === 'true'));
  console.log('Aviso enviado.');
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await (process.argv[2] === 'esperar' ? esperar() : enviar());
}
