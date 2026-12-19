const MINUTE = 60_000;

export function displayUrl(shortUrl: string): string {
  return shortUrl.replace(/^https?:\/\//, '');
}

export function relativeDate(createdAt: string, now: number): string {
  const minutes = Math.floor(Math.max(0, now - Date.parse(createdAt)) / MINUTE);
  if (minutes < 1) return 'agora mesmo';
  if (minutes < 60) return `há ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `há ${hours} h`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'ontem';
  if (days < 30) return `há ${days} dias`;
  const months = Math.floor(days / 30);
  return months === 1 ? 'há 1 mês' : `há ${months} meses`;
}

export function fullDate(createdAt: string): string {
  return new Date(createdAt).toLocaleString('pt-BR', { dateStyle: 'medium', timeStyle: 'short' });
}

export function formatCount(value: number): string {
  return value.toLocaleString('pt-BR');
}
