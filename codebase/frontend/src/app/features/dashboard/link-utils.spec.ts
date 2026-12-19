import { relativeDate } from './link-format';
import { normalizeUrl } from './link-input';

describe('normalizeUrl', () => {
  it.each([
    ['exemplo.com/artigo', 'https://exemplo.com/artigo'],
    ['  http://exemplo.com ', 'http://exemplo.com'],
    ['exemplo.com:8443/x', 'https://exemplo.com:8443/x'],
    ['http://127.0.0.1/x', 'http://127.0.0.1/x'],
  ])('aceita %s', (input, expected) => expect(normalizeUrl(input)).toBe(expected));

  it.each([
    'javascript:alert(1)', 'data:text/html,x.y', 'ftp://exemplo.com', 'semponto', 'localhost:3000',
    'https://.com', 'https://exemplo.', 'exemplo.com/com espaco', `https://exemplo.com/${'a'.repeat(2048)}`,
  ])('recusa %s', (input) => expect(normalizeUrl(input)).toBeNull());
});

describe('relativeDate', () => {
  const now = Date.parse('2026-12-18T12:00:00Z');
  const MINUTE = 60_000;
  const DAY = 24 * 60 * MINUTE;

  it.each([
    [0, 'agora mesmo'],
    [5 * MINUTE, 'há 5 min'],
    [120 * MINUTE, 'há 2 h'],
    [DAY, 'ontem'],
    [3 * DAY, 'há 3 dias'],
    [30 * DAY, 'há 1 mês'],
    [61 * DAY, 'há 2 meses'],
  ])('%i ms atrás → %s', (age, expected) => {
    expect(relativeDate(new Date(now - age).toISOString(), now)).toBe(expected);
  });
});
