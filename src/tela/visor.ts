import type { Personagem } from '../jogo/tipos';
import { janela } from '../jogo/zoom';
import { el } from './dom';
import { enderecoDe } from './imagem';

const RESOLUCAO = 720;
const DURACAO = 500;

export const visor = (p: Personagem, foco: number[]) => {
  const tela = el('canvas', { width: String(RESOLUCAO), height: String(RESOLUCAO), role: 'img', 'aria-label': 'Parte ampliada do token' });
  const legenda = el('p', { class: 'dica' });
  const no = el('section', { class: 'visor', 'aria-label': 'Token do segredo' }, el('div', { class: 'moldura' }, tela), legenda);
  const pincel = tela.getContext('2d')!;
  const imagem = new Image();
  let atual = 0;
  let quadro = 0;
  let falhou = false;

  const desenhar = (erros: number) => {
    atual = erros;
    if (!imagem.naturalWidth) return;
    const { x, y, lado } = janela(foco, erros);
    const { naturalWidth: w, naturalHeight: h } = imagem;
    const total = Math.max(w, h);
    const escala = RESOLUCAO / (lado * total);
    pincel.clearRect(0, 0, RESOLUCAO, RESOLUCAO);
    pincel.imageSmoothingQuality = 'high';
    pincel.drawImage(
      imagem,
      ((total - w) / 2 - x * total) * escala,
      ((total - h) / 2 - y * total) * escala,
      w * escala,
      h * escala,
    );
  };

  const mostrar = (erros: number, animar: boolean) => {
    if (!falhou) legenda.textContent = erros === 0 ? 'De quem é este token? Cada erro afasta a imagem.' : 'A imagem se afastou um pouco.';
    cancelAnimationFrame(quadro);
    if (!animar || matchMedia('(prefers-reduced-motion: reduce)').matches) return desenhar(erros);
    const de = atual;
    let inicio = 0;
    const passo = (agora: number) => {
      inicio ||= agora;
      const t = Math.min((agora - inicio) / DURACAO, 1);
      desenhar(de + (erros - de) * (1 - (1 - t) ** 3));
      if (t < 1) quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
  };

  imagem.addEventListener('load', () => desenhar(atual));
  imagem.addEventListener('error', () => {
    falhou = true;
    legenda.textContent = 'O token não carregou. Recarregue a página para tentar de novo.';
  });
  imagem.src = enderecoDe(p, 'g');
  return { no, mostrar };
};
