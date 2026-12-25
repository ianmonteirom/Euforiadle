import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const DIA = 86400000;
const diaDe = (data) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(data);

export const jaAvisou = (execucoes, agora) =>
  execucoes.some(
    (e) => e.display_title === 'Aviso do dia' && e.conclusion === 'success' && diaDe(new Date(e.created_at)) === diaDe(agora),
  );

const buscarExecucoes = async (repositorio, chave) => {
  const resposta = await fetch(
    `https://api.github.com/repos/${repositorio}/actions/workflows/avisar.yml/runs?status=success&per_page=50`,
    { headers: { Authorization: `Bearer ${chave}`, Accept: 'application/vnd.github+json' } },
  );
  if (!resposta.ok) throw new Error(`O GitHub não listou os avisos anteriores (${resposta.status}).`);
  return (await resposta.json()).workflow_runs;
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

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { DISCORD_WEBHOOK: webhook, SITE: site, MARCAR, GITHUB_REPOSITORY: repositorio, GITHUB_TOKEN: chave } = process.env;
  const marcar = MARCAR === 'true';
  if (!webhook) {
    console.log('::warning::O segredo DISCORD_WEBHOOK ainda não foi criado. Nenhum aviso foi enviado.');
  } else if (marcar && jaAvisou(await buscarExecucoes(repositorio, chave), new Date())) {
    console.log('O aviso de hoje já foi enviado.');
  } else {
    const { inicio } = JSON.parse(await readFile(new URL('../src/data/ordem.json', import.meta.url), 'utf8'));
    await enviarAviso(webhook.trim(), montarAviso(new Date(), inicio, site, marcar));
    console.log('Aviso enviado.');
  }
}
