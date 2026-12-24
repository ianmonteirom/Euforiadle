import { mkdir, readdir, readFile } from 'node:fs/promises';
import { extname, join, parse } from 'node:path';
import sharp from 'sharp';

const ORIGEM = 'imagens-originais';
const DESTINO = 'public/img';
const MINIATURA = { width: 240, height: 280 };
const ARTE = 800;

const personagens = JSON.parse(await readFile('src/data/personagens.json', 'utf8'));
const recortes = JSON.parse(await readFile('scripts/recortes.json', 'utf8'));
const arquivos = (await readdir(ORIGEM)).filter((a) => ['.png', '.jpg', '.jpeg', '.webp'].includes(extname(a).toLowerCase()));
const porId = new Map(arquivos.map((a) => [parse(a).name, join(ORIGEM, a)]));

const recortar = async (entrada, [x, y, l, a]) => {
  const { width, height } = await sharp(entrada).metadata();
  return sharp(entrada)
    .extract({
      left: Math.round(x * width),
      top: Math.round(y * height),
      width: Math.round(l * width),
      height: Math.round(a * height),
    })
    .png()
    .toBuffer();
};

await mkdir(join(DESTINO, 'p'), { recursive: true });
await mkdir(join(DESTINO, 'g'), { recursive: true });

const faltando = [];
for (const { id, imagem } of personagens) {
  if (!imagem) continue;
  const caminho = porId.get(id);
  if (!caminho) {
    faltando.push(id);
    continue;
  }
  const recorte = recortes[id] ?? {};
  let base = await sharp(caminho).rotate().toColourspace('srgb').png().toBuffer();
  if (recorte.arte) base = await recortar(base, recorte.arte);
  const { isOpaque } = await sharp(base).stats();
  if (!isOpaque) base = await sharp(base).trim({ threshold: 12 }).png().toBuffer();
  await sharp(base)
    .resize(ARTE, ARTE, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(join(DESTINO, 'g', `${id}.webp`));
  const pequena = recorte.miniatura ? await recortar(base, recorte.miniatura) : base;
  await sharp(pequena)
    .resize({ ...MINIATURA, fit: 'cover', position: 'top' })
    .webp({ quality: 80 })
    .toFile(join(DESTINO, 'p', `${id}.webp`));
}

console.log(`${personagens.length - faltando.length - personagens.filter((p) => !p.imagem).length} imagens geradas`);
if (faltando.length) console.log(`Sem imagem original: ${faltando.join(', ')}`);
