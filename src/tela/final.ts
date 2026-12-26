import { relogio, segundosAteVirada } from '../jogo/dia';
import { VIDAS } from '../jogo/progresso';
import type { Personagem } from '../jogo/tipos';
import { botao, el } from './dom';
import { imagemDe } from './imagem';

const copiar = async (texto: string, area: HTMLElement, aviso: HTMLElement) => {
  try {
    await navigator.clipboard.writeText(texto);
    aviso.textContent = 'Resultado copiado.';
  } catch {
    const caixa = el('textarea', { readonly: '', rows: '8', 'aria-label': 'Resultado para copiar' });
    caixa.value = texto;
    area.replaceChildren(caixa);
    caixa.select();
    aviso.textContent = 'Copie o texto acima.';
  }
};

export const telaFinal = (
  chutes: Personagem[],
  resposta: Personagem,
  ehHoje: boolean,
  compartilhar: () => string,
  compartilharTodos: (() => string) | null,
  convite: HTMLElement | null,
) => {
  const venceu = chutes.some((c) => c.id === resposta.id);
  const aviso = el('p', { class: 'copiado', role: 'status' });
  const area = el('div');
  const contagem = el('strong', { class: 'contagem' }, relogio(segundosAteVirada(new Date())));
  const no = el(
    'section',
    { class: `final ${venceu ? 'venceu' : 'perdeu'}`, tabindex: '-1', 'aria-label': 'Resultado' },
    el('div', { class: 'arte' }, imagemDe(resposta, 'g', resposta.nome)),
    el(
      'div',
      { class: 'desfecho' },
      el('p', { class: 'veredito' }, venceu ? 'Segredo descoberto' : 'O segredo escapou. Era'),
      el('h2', {}, resposta.nome),
      el(
        'p',
        { class: 'placar' },
        venceu
          ? `Você acertou em ${chutes.length} ${chutes.length === 1 ? 'tentativa' : 'tentativas'}.`
          : `Suas ${VIDAS} vidas acabaram.`,
      ),
      compartilharTodos &&
        botao('Compartilhar os 4 modos', 'principal', () => void copiar(compartilharTodos(), area, aviso)),
      botao(
        compartilharTodos ? 'Compartilhar só este modo' : 'Compartilhar resultado',
        compartilharTodos ? 'discreto' : 'principal',
        () => void copiar(compartilhar(), area, aviso),
      ),
      area,
      aviso,
      convite,
      ehHoje && el('p', { class: 'proximo' }, 'Próximo segredo em ', contagem),
    ),
  );
  return { no, contagem };
};
