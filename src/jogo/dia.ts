const FUSO = 'America/Sao_Paulo';
const DIA = 86400000;

const data = new Intl.DateTimeFormat('en-CA', { timeZone: FUSO, year: 'numeric', month: '2-digit', day: '2-digit' });
const hora = new Intl.DateTimeFormat('en-GB', {
  timeZone: FUSO,
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

export const diaDe = (agora: Date) => data.format(agora);

export const diasEntre = (inicio: string, fim: string) => Math.round((Date.parse(fim) - Date.parse(inicio)) / DIA);

export const somarDias = (dia: string, dias: number) => new Date(Date.parse(dia) + dias * DIA).toISOString().slice(0, 10);

export const segundosAteVirada = (agora: Date) => {
  const [h, m, s] = hora.format(agora).split(':').map(Number);
  return 86400 - (h * 3600 + m * 60 + s);
};

export const relogio = (segundos: number) =>
  [Math.floor(segundos / 3600), Math.floor(segundos / 60) % 60, segundos % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');

export const dataCurta = (dia: string) => dia.split('-').reverse().join('/');
