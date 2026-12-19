import { fieldErrorMessage } from '../../core/errors/error-messages';

const SLUG_PATTERN = /^[a-zA-Z0-9_-]{3,32}$/;
const URL_MAX_LENGTH = 2048;

export interface ShortenErrors {
  url?: string;
  slug?: string;
}

export function sanitizeSlug(value: string): string {
  return value.replace(/^\/+/, '').replace(/\s+/g, '-');
}

export function normalizeUrl(value: string): string | null {
  const trimmed = value.trim();
  const hasScheme = /^[a-z][a-z0-9+.-]*:(?!\d+(?:[/?#]|$))/i.test(trimmed);
  if (hasScheme && !/^https?:\/\//i.test(trimmed)) return null;
  const url = hasScheme ? trimmed : `https://${trimmed}`;
  if (/\s/.test(url) || url.length > URL_MAX_LENGTH || !URL.canParse(url)) return null;
  return /^[^.].*\.[^.]+$/.test(new URL(url).hostname) ? url : null;
}

export function validateShorten(url: string, slug: string): ShortenErrors {
  const errors: ShortenErrors = {};
  if (!url.trim()) errors.url = 'Cole uma URL para encurtar.';
  else if (!normalizeUrl(url)) errors.url = fieldErrorMessage('url', 'INVALID');
  if (slug && !SLUG_PATTERN.test(slug)) errors.slug = fieldErrorMessage('slug', 'INVALID');
  return errors;
}
