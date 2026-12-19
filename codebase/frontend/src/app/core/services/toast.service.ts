import { Injectable, signal } from '@angular/core';

export const TOAST_DURATION_MS = 3000;

export interface Toast {
  before: string;
  code?: string;
  after?: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly current = signal<Toast | null>(null);
  private timer?: ReturnType<typeof setTimeout>;

  readonly toast = this.current.asReadonly();

  show(toast: Toast): void {
    clearTimeout(this.timer);
    this.current.set(toast);
    this.timer = setTimeout(() => this.current.set(null), TOAST_DURATION_MS);
  }
}
