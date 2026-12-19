import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { HealthService } from '../../../core/services/health.service';
import { IconComponent } from '../../../shared/icon/icon.component';
import { ErrorLayoutComponent } from '../error-layout/error-layout.component';

@Component({
  selector: 'app-offline-page',
  imports: [ErrorLayoutComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './offline-page.component.html',
  styleUrl: './offline-page.component.css',
  host: { '(window:online)': 'retry()' },
})
export class OfflinePageComponent {
  private readonly health = inject(HealthService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly retrying = signal(false);
  protected readonly attempts = signal(0);

  protected retry(): void {
    if (this.retrying()) return;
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
}
