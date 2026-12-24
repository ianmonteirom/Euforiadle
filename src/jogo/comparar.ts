import { APARICOES, CAMPOS, TAMANHOS } from './campos';
import type { Campo, Cor, Etiqueta, Personagem, Resultado, Seta } from './tipos';

const incerto = (p: Personagem, campo: Campo) => p.naoConfirmados.includes(campo);

const ordemDe = (campo: Campo, valor: string | number) =>
  campo === 'idade' ? parseInt(String(valor), 10) : campo === 'tamanho' ? TAMANHOS.indexOf(String(valor)) : null;

const setaPara = (campo: Campo, chute: string | number, resposta: string | number): Seta | undefined => {
  const de = ordemDe(campo, chute);
  const para = ordemDe(campo, resposta);
  if (de === null || para === null) return undefined;
  return para > de ? 'mais' : 'menos';
};

const compararLista = (campo: Campo, chute: Personagem, resposta: Personagem, itens: string[]): Etiqueta[] => {
  const certos = (resposta[campo] as string[] | null) ?? [];
  const respostaIncerta = incerto(resposta, campo);
  const etiquetas = itens.map((item): Etiqueta => ({
    texto: campo === 'apareceEm' ? (APARICOES[item] ?? item) : item,
    cor: certos.includes(item) ? 'verde' : respostaIncerta ? 'cinza' : 'vermelho',
  }));
  return incerto(chute, campo) ? [...etiquetas, { texto: '?', cor: 'cinza' }] : etiquetas;
};

export const compararCampo = (campo: Campo, chute: Personagem, resposta: Personagem): Etiqueta[] => {
  const valor = chute[campo];
  if (valor === null) return [{ texto: incerto(chute, campo) ? '?' : '—', cor: 'cinza' }];
  if (Array.isArray(valor)) return compararLista(campo, chute, resposta, valor);
  const texto = String(valor);
  if (incerto(chute, campo) || incerto(resposta, campo)) return [{ texto, cor: 'cinza' }];
  const certo = resposta[campo] as string | number | null;
  if (certo === null) return [{ texto, cor: 'vermelho' }];
  if (certo === valor) return [{ texto, cor: 'verde' }];
  return [{ texto, cor: 'vermelho', seta: setaPara(campo, valor, certo) }];
};

export const comparar = (chute: Personagem, resposta: Personagem): Resultado[] =>
  CAMPOS.map((campo) => ({ campo, etiquetas: compararCampo(campo, chute, resposta) }));

export const corDoCampo = ({ etiquetas }: Resultado): Cor => {
  const cores = etiquetas.map((e) => e.cor);
  if (cores.includes('vermelho')) return 'vermelho';
  return cores.includes('verde') ? 'verde' : 'cinza';
};
