import { buscar, normalizar } from '../jogo/busca';
import type { Personagem } from '../jogo/tipos';
import { el } from './dom';
import { imagemDe } from './imagem';

export const campoDeBusca = (
  personagens: Personagem[],
  chutados: () => string[],
  aoEscolher: (p: Personagem) => void,
) => {
  const entrada = el('input', {
    id: 'chute',
    type: 'text',
    placeholder: 'Digite um personagem',
    autocomplete: 'off',
    autocapitalize: 'off',
    autocorrect: 'off',
    spellcheck: 'false',
    enterkeyhint: 'go',
    role: 'combobox',
    'aria-label': 'Personagem',
    'aria-expanded': 'false',
    'aria-controls': 'sugestoes',
    'aria-autocomplete': 'list',
  });
  const lista = el('ul', { id: 'sugestoes', role: 'listbox', 'aria-label': 'Sugestões', hidden: '' });
  const raiz = el('div', { class: 'busca' }, entrada, lista);
  let opcoes: Personagem[] = [];
  let ativa = 0;
  let desenhado = '';

  const fechar = () => {
    lista.hidden = true;
    entrada.setAttribute('aria-expanded', 'false');
    entrada.removeAttribute('aria-activedescendant');
  };

  const marcar = (indice: number) => {
    ativa = (indice + opcoes.length) % opcoes.length;
    [...lista.children].forEach((no, i) => no.setAttribute('aria-selected', String(i === ativa)));
    entrada.setAttribute('aria-activedescendant', `opcao-${ativa}`);
    lista.children[ativa].scrollIntoView({ block: 'nearest' });
  };

  const escolher = (p: Personagem) => {
    entrada.value = '';
    fechar();
    aoEscolher(p);
  };

  const outroNome = (p: Personagem) => {
    const termo = normalizar(entrada.value);
    return normalizar(p.nome).includes(termo) ? undefined : p.aliases.find((a) => normalizar(a).includes(termo));
  };

  const atualizar = () => {
    opcoes = buscar(personagens, entrada.value, chutados());
    if (!normalizar(entrada.value)) return fechar();
    lista.hidden = false;
    entrada.setAttribute('aria-expanded', 'true');
    const desenho = JSON.stringify([normalizar(entrada.value), opcoes.map((p) => p.id)]);
    if (desenho === desenhado) return;
    desenhado = desenho;
    if (!opcoes.length) {
      lista.replaceChildren(el('li', { class: 'vazio' }, 'Ninguém com esse nome no arquivo.'));
      return;
    }
    lista.replaceChildren(
      ...opcoes.map((p, i) => {
        const outro = outroNome(p);
        return el(
          'li',
          { id: `opcao-${i}`, role: 'option' },
          imagemDe(p, 'p'),
          el('span', {}, p.nome, outro ? el('small', {}, outro) : null),
        );
      }),
    );
    marcar(0);
  };

  entrada.addEventListener('input', atualizar);
  entrada.addEventListener('focus', atualizar);
  lista.addEventListener('mousedown', (e) => e.preventDefault());
  lista.addEventListener('click', (e) => {
    const alvo = document.elementFromPoint(e.clientX, e.clientY)?.closest('li') ?? (e.target as Element).closest('li');
    const p = opcoes[[...lista.children].indexOf(alvo!)];
    if (p) escolher(p);
  });
  document.addEventListener('pointerdown', (e) => {
    if (!raiz.contains(e.target as Node)) fechar();
  });
  entrada.addEventListener('keydown', (e) => {
    if (lista.hidden || !opcoes.length) return;
    if (e.key === 'ArrowDown') marcar(ativa + 1);
    else if (e.key === 'ArrowUp') marcar(ativa - 1);
    else if (e.key === 'Enter') escolher(opcoes[ativa]);
    else if (e.key === 'Escape') fechar();
    else if (e.key === 'Tab') return fechar();
    else return;
    e.preventDefault();
  });

  return { raiz, entrada };
};
