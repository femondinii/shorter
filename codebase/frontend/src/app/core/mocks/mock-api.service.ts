import { DOCUMENT, Injectable, computed, inject, signal } from '@angular/core';
import { Observable, of, throwError, timer } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { ApiError, ErrorCode, FieldErrorCode } from '../errors/error-messages';
import { CreateLinkPayload, Link, LinksPage, LoginPayload, RegisterPayload, User } from '../models/api.models';

export const MOCK_LATENCY_MS = 600;
export const DEMO_CREDENTIALS: LoginPayload = { email: 'demo@exemplo.com', password: '12345678' };

const SLUG_ALPHABET = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const RESERVED_SLUGS = [
  'acesso', 'login', 'cadastro', 'dashboard', 'api', 'health', 'healthz', 'assets',
  '404', '500', 'offline', 'favicon.ico', 'robots.txt',
];

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const DEMO_LINKS: [slug: string, url: string, clicks: number, age: number][] = [
  ['ui-kit', 'https://www.figma.com/design/k8Fq2LmNz7/Shorter-UI-Kit?node-id=1204-883&t=Xy7pQ', 87, 5 * HOUR],
  ['roadmap-q1', 'https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/edit#gid=0', 31, 27 * HOUR],
  ['aB3x9Z', 'https://github.com/exemplo/shorter/blob/main/docs/arquitetura-do-servico.md#cache-de-redirecionamento', 142, 2 * DAY + 3 * HOUR],
  ['Kp9mW2', 'https://medium.com/@exemplo/como-construi-um-encurtador-de-urls-7f3a2b9c1d4e', 1204, 12 * DAY],
  ['vagas', 'https://exemplo.com/carreiras/vagas-abertas', 1, 15 * DAY],
  ['mT7qRs', 'https://exemplo.com/blog/guia-de-acessibilidade', 18, 19 * DAY],
  ['evento-2026', 'https://exemplo.com/eventos/encontro-anual-2026/inscricoes', 356, 23 * DAY],
  ['Wd4kHn', 'https://exemplo.com/suporte/perguntas-frequentes', 0, 28 * DAY],
  ['cardapio', 'https://exemplo.com/restaurante/cardapio.pdf', 64, 33 * DAY],
  ['portfolio', 'https://exemplo.com/portfolio', 209, 48 * DAY],
  ['newsletter', 'https://exemplo.com/newsletter/assinar?origem=bio', 77, 65 * DAY],
  ['Jf8vPx', 'https://exemplo.com/documentos/relatorio-anual', 12, 94 * DAY],
];

interface Account {
  user: User;
  password: string;
}

@Injectable({ providedIn: 'root' })
export class MockApiService {
  private nextId = 1;
  private readonly origin = inject(DOCUMENT).location.origin;
  private readonly demoUser: User = { id: 'demo', username: 'luis_dev', email: DEMO_CREDENTIALS.email };
  private readonly accounts: Account[] = [{ user: this.demoUser, password: DEMO_CREDENTIALS.password }];
  private readonly linksByUser = new Map<string, Link[]>([[this.demoUser.id, this.seedLinks()]]);
  private readonly session = signal<User | null>(null);

  readonly hasSession = computed(() => this.session() !== null);
  readonly currentUser = computed(() => this.session() ?? this.demoUser);

  login(payload: LoginPayload): Observable<User> {
    return this.respond(() => {
      const account = this.findByEmail(payload.email);
      if (!account || account.password !== payload.password) {
        return this.fail(401, 'INVALID_CREDENTIALS');
      }
      return this.startSession(account.user);
    });
  }

  register(payload: RegisterPayload): Observable<User> {
    return this.respond(() => {
      const username = payload.username.trim();
      const fieldErrors: Record<string, FieldErrorCode> = {};
      if (this.accounts.some(({ user }) => user.username.toLowerCase() === username.toLowerCase())) {
        fieldErrors['username'] = 'TAKEN';
      }
      if (this.findByEmail(payload.email)) {
        fieldErrors['email'] = 'TAKEN';
      }
      if (Object.keys(fieldErrors).length) {
        return this.fail(409, 'CONFLICT', fieldErrors);
      }
      const user: User = { id: this.newId(), username, email: payload.email.trim().toLowerCase() };
      this.accounts.push({ user, password: payload.password });
      this.linksByUser.set(user.id, []);
      return this.startSession(user);
    });
  }

  logout(): Observable<void> {
    this.session.set(null);
    return of(undefined);
  }

  listLinks(page: number, limit = 10): Observable<LinksPage> {
    return this.respond(() => {
      const links = this.ownLinks();
      return of({
        items: links.slice((page - 1) * limit, page * limit),
        meta: { total: links.length, page, limit, totalPages: Math.ceil(links.length / limit) },
      });
    });
  }

  createLink({ url, slug }: CreateLinkPayload): Observable<Link> {
    return this.respond(() => {
      const host = new URL(url).host.toLowerCase();
      if ([new URL(this.origin).host, 'shorter.app', 'www.shorter.app'].includes(host)) {
        return this.fail(400, 'VALIDATION_ERROR', { url: 'SHORTER_URL' });
      }
      if (slug && RESERVED_SLUGS.includes(slug)) {
        return this.fail(400, 'VALIDATION_ERROR', { slug: 'RESERVED' });
      }
      if (slug && this.isTaken(slug)) {
        return this.fail(409, 'CONFLICT', { slug: 'TAKEN' });
      }
      const link = this.buildLink(slug || this.randomSlug(), url, 0, Date.now());
      this.linksByUser.set(this.currentUser().id, [link, ...this.ownLinks()]);
      return of(link);
    });
  }

  deleteLink(id: string): Observable<void> {
    return this.respond(() => {
      const links = this.ownLinks();
      if (!links.some((link) => link.id === id)) {
        return this.fail(404, 'NOT_FOUND');
      }
      this.linksByUser.set(this.currentUser().id, links.filter((link) => link.id !== id));
      return of(undefined);
    });
  }

  private respond<T>(handler: () => Observable<T>): Observable<T> {
    return timer(MOCK_LATENCY_MS).pipe(switchMap(handler));
  }

  private fail(status: number, code: ErrorCode, fieldErrors?: Record<string, FieldErrorCode>): Observable<never> {
    return throwError((): ApiError => ({ status, code, message: 'Mock error', fieldErrors }));
  }

  private startSession(user: User): Observable<User> {
    this.session.set(user);
    return of(user);
  }

  private findByEmail(email: string): Account | undefined {
    const normalized = email.trim().toLowerCase();
    return this.accounts.find(({ user }) => user.email === normalized);
  }

  private ownLinks(): Link[] {
    return this.linksByUser.get(this.currentUser().id) ?? [];
  }

  private isTaken(slug: string): boolean {
    return [...this.linksByUser.values()].some((links) => links.some((link) => link.slug === slug));
  }

  private randomSlug(): string {
    let slug: string;
    do {
      slug = Array.from({ length: 6 }, () => SLUG_ALPHABET[Math.floor(Math.random() * SLUG_ALPHABET.length)]).join('');
    } while (this.isTaken(slug));
    return slug;
  }

  private seedLinks(): Link[] {
    const now = Date.now();
    return DEMO_LINKS.map(([slug, url, clicks, age]) => this.buildLink(slug, url, clicks, now - age));
  }

  private buildLink(slug: string, originalUrl: string, clicks: number, createdAt: number): Link {
    return {
      id: this.newId(),
      slug,
      shortUrl: `${this.origin}/${slug}`,
      originalUrl,
      clicks,
      createdAt: new Date(createdAt).toISOString(),
    };
  }

  private newId(): string {
    return `mock-${this.nextId++}`;
  }
}
