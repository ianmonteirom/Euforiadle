type Filho = Node | string | null | false;

export const el = <T extends keyof HTMLElementTagNameMap>(
  tag: T,
  atributos: Record<string, string> = {},
  ...filhos: Filho[]
): HTMLElementTagNameMap[T] => {
  const no = document.createElement(tag);
  for (const [nome, valor] of Object.entries(atributos)) no.setAttribute(nome, valor);
  no.append(...filhos.filter((f): f is Node | string => f !== null && f !== false));
  return no;
};

export const botao = (texto: string, classe: string, aoClicar: () => void) => {
  const no = el('button', { type: 'button', class: classe }, texto);
  no.addEventListener('click', aoClicar);
  return no;
};
