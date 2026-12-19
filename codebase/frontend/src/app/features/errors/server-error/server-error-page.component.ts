import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ClipboardService } from '../../../core/services/clipboard.service';
import { HealthService } from '../../../core/services/health.service';
import { ToastService } from '../../../core/services/toast.service';
import { IconComponent } from '../../../shared/icon/icon.component';
import { ErrorLayoutComponent } from '../error-layout/error-layout.component';

const COPIED_FEEDBACK_MS = 2000;

@Component({
  selector: 'app-server-error-page',
  imports: [RouterLink, ErrorLayoutComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './server-error-page.component.html',
  styleUrl: './server-error-page.component.css',
})
export class ServerErrorPageComponent {
  private readonly clipboard = inject(ClipboardService);
  private readonly health = inject(HealthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  private copiedTimer?: ReturnType<typeof setTimeout>;

  protected readonly errorId = inject(ActivatedRoute).snapshot.queryParamMap.get('errorId');
  protected readonly retrying = signal(false);
  protected readonly attempts = signal(0);
  protected readonly copied = signal(false);

  constructor() {
    this.destroyRef.onDestroy(() => clearTimeout(this.copiedTimer));
  }

  protected retry(): void {
    this.retrying.set(true);
    this.health
      .check()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((healthy) => {
        if (healthy) {
          void this.router.navigateByUrl('/');
          return;
        }
        this.retrying.set(false);
        this.attempts.update((attempts) => attempts + 1);
      });
  }

  protected async copyId(errorId: string): Promise<void> {
    if (!(await this.clipboard.copy(errorId))) {
      this.toast.show({ before: 'Não foi possível copiar o ID.' });
      return;
    }
    clearTimeout(this.copiedTimer);
    this.copied.set(true);
    this.copiedTimer = setTimeout(() => this.copied.set(false), COPIED_FEEDBACK_MS);
  }
}
