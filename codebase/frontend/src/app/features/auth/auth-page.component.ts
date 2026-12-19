import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiError, ERROR_MESSAGES, fieldErrorMessage } from '../../core/errors/error-messages';
import { MockApiService } from '../../core/mocks/mock-api.service';
import { RegisterPayload } from '../../core/models/api.models';
import { IconComponent } from '../../shared/icon/icon.component';
import { LogoComponent } from '../../shared/logo/logo.component';
import { ThemeToggleComponent } from '../../shared/theme-toggle/theme-toggle.component';
import { AuthErrors, validateLogin, validateRegister } from './auth.validation';

type Tab = 'login' | 'register';

@Component({
  selector: 'app-auth-page',
  imports: [ReactiveFormsModule, IconComponent, LogoComponent, ThemeToggleComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './auth-page.component.html',
  styleUrl: './auth-page.component.css',
})
export class AuthPageComponent {
  private readonly api = inject(MockApiService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly form = inject(NonNullableFormBuilder).group({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  protected readonly tab = signal<Tab>('login');
  protected readonly isRegister = computed(() => this.tab() === 'register');
  protected readonly loading = signal(false);
  protected readonly errors = signal<AuthErrors>({});
  protected readonly formError = signal('');
  protected readonly notice = signal(
    inject(ActivatedRoute).snapshot.queryParamMap.get('reason') === 'expired' ? ERROR_MESSAGES.UNAUTHORIZED : '',
  );
  protected readonly showPassword = signal(false);
  protected readonly showConfirm = signal(false);

  protected readonly submitLabel = computed(() => {
    if (this.isRegister()) return this.loading() ? 'Criando conta…' : 'Criar conta';
    return this.loading() ? 'Entrando…' : 'Entrar';
  });

  protected selectTab(tab: Tab): void {
    if (this.loading() || tab === this.tab()) return;
    this.tab.set(tab);
    this.form.patchValue({ password: '', confirmPassword: '' });
    this.showPassword.set(false);
    this.showConfirm.set(false);
    this.clearMessages();
    this.errors.set({});
  }

  protected onInput(field: keyof RegisterPayload): void {
    this.clearMessages();
    this.errors.update((errors) => ({
      ...errors,
      [field]: undefined,
      ...(field === 'password' && { confirmPassword: undefined }),
    }));
  }

  protected passwordsMatch(): boolean {
    const { password, confirmPassword } = this.form.getRawValue();
    return confirmPassword.length > 0 && confirmPassword === password;
  }

  protected submit(): void {
    if (this.loading()) return;
    const value = this.form.getRawValue();
    const errors = this.isRegister() ? validateRegister(value) : validateLogin(value);
    this.clearMessages();
    this.errors.set(errors);
    if (Object.keys(errors).length) return;

    this.loading.set(true);
    const request = this.isRegister()
      ? this.api.register(value)
      : this.api.login({ email: value.email, password: value.password });
    request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => void this.router.navigateByUrl('/dashboard'),
      error: (error: ApiError) => this.showApiError(error),
    });
  }

  private showApiError({ code, fieldErrors }: ApiError): void {
    this.loading.set(false);
    if (!fieldErrors) {
      this.formError.set(ERROR_MESSAGES[code]);
      return;
    }
    this.errors.set(
      Object.fromEntries(
        Object.entries(fieldErrors).map(([field, fieldCode]) => [field, fieldErrorMessage(field, fieldCode)]),
      ),
    );
  }

  private clearMessages(): void {
    this.formError.set('');
    this.notice.set('');
  }
}
