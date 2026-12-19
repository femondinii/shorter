import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, input, output, signal } from '@angular/core';
import { Link } from '../../../core/models/api.models';
import { ClipboardService } from '../../../core/services/clipboard.service';
import { ToastService } from '../../../core/services/toast.service';
import { IconComponent } from '../../../shared/icon/icon.component';
import { displayUrl, formatCount, fullDate, relativeDate } from '../link-format';

const COPIED_FEEDBACK_MS = 2000;

@Component({
  selector: 'app-link-card',
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './link-card.component.html',
  styleUrl: './link-card.component.css',
})
export class LinkCardComponent {
  readonly link = input.required<Link>();
  readonly now = input.required<number>();
  readonly isNew = input(false);
  readonly remove = output<void>();

  private readonly clipboard = inject(ClipboardService);
  private readonly toast = inject(ToastService);
  private copiedTimer?: ReturnType<typeof setTimeout>;

  protected readonly copied = signal(false);
  protected readonly display = computed(() => displayUrl(this.link().shortUrl));
  protected readonly host = computed(() => this.display().slice(0, -this.link().slug.length));
  protected readonly clicks = computed(() => formatCount(this.link().clicks));
  protected readonly clicksWord = computed(() => (this.link().clicks === 1 ? 'clique' : 'cliques'));
  protected readonly relative = computed(() => relativeDate(this.link().createdAt, this.now()));
  protected readonly fullDate = computed(() => `Criado em ${fullDate(this.link().createdAt)}`);

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.copiedTimer));
  }

  protected async copy(): Promise<void> {
    if (!(await this.clipboard.copy(this.link().shortUrl))) {
      this.toast.show({ before: 'Não foi possível copiar o link.' });
      return;
    }
    clearTimeout(this.copiedTimer);
    this.copied.set(true);
    this.copiedTimer = setTimeout(() => this.copied.set(false), COPIED_FEEDBACK_MS);
  }
}
