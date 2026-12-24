import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const ARQUIVO = 'src/data/focos.json';
const LADO_INICIAL = 0.09;
const GRADE = 300;
const JANELA = Math.round(GRADE * LADO_INICIAL);
const PASSO = 5;
const TOPO = 0.24;

const personagens = JSON.parse(await readFile('src/data/personagens.json', 'utf8'));
const focos = existsSync(ARQUIVO) ? JSON.parse(await readFile(ARQUIVO, 'utf8')) : {};

const indiceDe = (id, total) => [...id].reduce((soma, letra) => (soma * 31 + letra.charCodeAt(0)) >>> 0, 7) % total;

const medir = (pontos, x, y) => {
  let cheios = 0;
  let soma = 0;
  let quadrados = 0;
  for (let j = y; j < y + JANELA; j++) {
    for (let i = x; i < x + JANELA; i++) {
      const p = (j * GRADE + i) * 4;
      if (pontos[p + 3] < 200) continue;
      const luz = 0.299 * pontos[p] + 0.587 * pontos[p + 1] + 0.114 * pontos[p + 2];
      cheios++;
      soma += luz;
      quadrados += luz * luz;
    }
  }
  const media = soma / (cheios || 1);
  return { x, y, cheio: cheios / JANELA ** 2, detalhe: Math.sqrt(quadrados / (cheios || 1) - media ** 2) };
};

const escolher = async (id, caminho) => {
  const pontos = await sharp(caminho)
    .ensureAlpha()
    .resize(GRADE, GRADE, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .raw()
    .toBuffer();
  const { isOpaque } = await sharp(caminho).stats();
  const janelas = [];
  for (let y = isOpaque ? 0 : Math.round(GRADE * TOPO); y <= GRADE - JANELA; y += PASSO) {
    for (let x = 0; x <= GRADE - JANELA; x += PASSO) janelas.push(medir(pontos, x, y));
  }
  const maisCheia = Math.max(...janelas.map((j) => j.cheio));
  const boas = janelas.filter((j) => j.cheio >= Math.min(0.9, maisCheia * 0.95)).sort((a, b) => b.detalhe - a.detalhe);
  const { x, y } = boas[indiceDe(id, Math.ceil(boas.length * 0.4))];
  return [x / GRADE, y / GRADE];
};

let novos = 0;
for (const { id, imagem, sorteavel } of personagens) {
  if (!sorteavel || !imagem || focos[id] || !existsSync(`public/img/g/${imagem}`)) continue;
  focos[id] = await escolher(id, `public/img/g/${imagem}`);
  novos++;
}

const linhas = Object.entries(focos).map(([id, foco]) => ` ${JSON.stringify(id)}: ${JSON.stringify(foco)}`);
await writeFile(ARQUIVO, `{\n${linhas.join(',\n')}\n}\n`);
console.log(`${novos} focos novos, ${linhas.length} no total`);
