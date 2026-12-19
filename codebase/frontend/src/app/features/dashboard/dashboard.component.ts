import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ApiError, ERROR_MESSAGES, fieldErrorMessage } from '../../core/errors/error-messages';
import { MockApiService } from '../../core/mocks/mock-api.service';
import { Link } from '../../core/models/api.models';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmDeleteModalComponent } from '../../shared/confirm-delete-modal/confirm-delete-modal.component';
import { HeaderComponent } from '../../shared/header/header.component';
import { IconComponent } from '../../shared/icon/icon.component';
import { PaginationComponent } from '../../shared/pagination/pagination.component';
import { LinkCardComponent } from './link-card/link-card.component';
import { displayUrl } from './link-format';
import { ShortenErrors, normalizeUrl, sanitizeSlug, validateShorten } from './link-input';

const PAGE_SIZE = 10;
const NEW_HIGHLIGHT_MS = 1800;
const CLOCK_REFRESH_MS = 60_000;

@Component({
  selector: 'app-dashboard',
  imports: [
    ReactiveFormsModule,
    ConfirmDeleteModalComponent,
    HeaderComponent,
    IconComponent,
    LinkCardComponent,
    PaginationComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent {
  private readonly api = inject(MockApiService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  private listRequest?: Subscription;
  private newTimer?: ReturnType<typeof setTimeout>;

  protected readonly displayUrl = displayUrl;
  protected readonly user = this.api.currentUser;
  protected readonly form = inject(NonNullableFormBuilder).group({ url: '', slug: '' });

  protected readonly links = signal<Link[]>([]);
  protected readonly total = signal(0);
  protected readonly page = signal(1);
  protected readonly totalPages = signal(0);
  protected readonly loaded = signal(false);
  protected readonly loading = signal(false);
  protected readonly creating = signal(false);
  protected readonly errors = signal<ShortenErrors>({});
  protected readonly formError = signal('');
  protected readonly newId = signal<string | null>(null);
  protected readonly toDelete = signal<Link | null>(null);
  protected readonly deleting = signal(false);
  protected readonly now = signal(Date.now());

  constructor() {
    const clock = setInterval(() => this.now.set(Date.now()), CLOCK_REFRESH_MS);
    this.destroyRef.onDestroy(() => {
      clearInterval(clock);
      clearTimeout(this.newTimer);
    });
    this.load(1);
  }

  protected load(page: number, highlightId?: string): void {
    this.listRequest?.unsubscribe();
    this.loading.set(true);
    this.listRequest = this.api
      .listLinks(page, PAGE_SIZE)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ items, meta }) => {
        if (!items.length && meta.totalPages > 0) {
          this.load(meta.totalPages);
          return;
        }
        this.links.set(items);
        this.total.set(meta.total);
        this.page.set(meta.page);
        this.totalPages.set(meta.totalPages);
        this.now.set(Date.now());
        this.loaded.set(true);
        this.loading.set(false);
        if (highlightId) this.highlight(highlightId);
      });
  }

  protected onInput(): void {
    const slug = this.form.controls.slug;
    const sanitized = sanitizeSlug(slug.value);
    if (sanitized !== slug.value) slug.setValue(sanitized);
    this.clearErrors();
  }

  protected shorten(): void {
    if (this.creating()) return;
    const { url, slug } = this.form.getRawValue();
    const errors = validateShorten(url, slug);
    this.clearErrors();
    this.errors.set(errors);
    const normalizedUrl = normalizeUrl(url);
    if (errors.url || errors.slug || !normalizedUrl) return;

    this.creating.set(true);
    this.api
      .createLink({ url: normalizedUrl, slug: slug || undefined })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (link) => this.onCreated(link),
        error: ({ code, fieldErrors }: ApiError) => {
          this.creating.set(false);
          if (!fieldErrors) {
            this.formError.set(ERROR_MESSAGES[code]);
            return;
          }
          this.errors.set({
            url: fieldErrors['url'] && fieldErrorMessage('url', fieldErrors['url']),
            slug: fieldErrors['slug'] && fieldErrorMessage('slug', fieldErrors['slug'], slug),
          });
        },
      });
  }

  protected confirmDelete(link: Link): void {
    if (this.deleting()) return;
    this.deleting.set(true);
    this.api
      .deleteLink(link.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.onDeleteSettled();
          this.links.update((links) => links.filter(({ id }) => id !== link.id));
          this.total.update((total) => total - 1);
          this.toast.show({ before: 'Link ', code: `/${link.slug}`, after: ' excluído' });
        },
        error: () => this.onDeleteSettled(),
      });
  }

  protected logout(): void {
    this.api
      .logout()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => void this.router.navigateByUrl('/acesso'));
  }

  private onCreated(link: Link): void {
    this.creating.set(false);
    this.form.reset();
    if (this.page() !== 1 || this.loading()) {
      this.load(1, link.id);
      return;
    }
    this.links.update((links) => [link, ...links].slice(0, PAGE_SIZE));
    this.total.update((total) => total + 1);
    this.totalPages.set(Math.ceil(this.total() / PAGE_SIZE));
    this.now.set(Date.now());
    this.highlight(link.id);
  }

  private onDeleteSettled(): void {
    this.deleting.set(false);
    this.toDelete.set(null);
    this.load(this.page());
  }

  private highlight(id: string): void {
    clearTimeout(this.newTimer);
    this.newId.set(id);
    this.newTimer = setTimeout(() => this.newId.set(null), NEW_HIGHLIGHT_MS);
  }

  private clearErrors(): void {
    this.errors.set({});
    this.formError.set('');
  }
}
