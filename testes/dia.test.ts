import { expect, it } from 'vitest';
import { diaDe, diasEntre, relogio, segundosAteVirada } from '../src/jogo/dia';

it('o dia vira à meia-noite de São Paulo', () => {
  expect(diaDe(new Date('2026-12-25T02:59:59Z'))).toBe('2026-12-24');
  expect(diaDe(new Date('2026-12-25T03:00:00Z'))).toBe('2026-12-25');
});

it('conta os segundos até a virada', () => {
  expect(segundosAteVirada(new Date('2026-12-25T02:59:59Z'))).toBe(1);
  expect(segundosAteVirada(new Date('2026-12-25T03:00:00Z'))).toBe(86400);
  expect(relogio(3661)).toBe('01:01:01');
});

it('conta dias entre datas na virada do ano', () => {
  expect(diasEntre('2026-12-24', '2027-01-01')).toBe(8);
});
