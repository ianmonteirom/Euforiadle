import { el } from './dom';

export const copiar = async (texto: string, area: HTMLElement, aviso: HTMLElement) => {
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
