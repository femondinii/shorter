import { DOCUMENT, Injectable, computed, inject, signal } from '@angular/core';

export type Theme = 'dark' | 'light';

// Também lida pelo script inline do index.html.
export const THEME_STORAGE_KEY = 'shorter_theme';
export const DEFAULT_THEME: Theme = 'dark';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly current = signal<Theme>(this.readStored());

  readonly theme = this.current.asReadonly();
  readonly isDark = computed(() => this.current() === 'dark');

  constructor() {
    this.apply(this.current());
  }

  toggle(): void {
    this.setTheme(this.isDark() ? 'light' : 'dark');
  }

  setTheme(theme: Theme): void {
    this.current.set(theme);
    this.apply(theme);
    try {
      this.storage()?.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Storage indisponível: o tema vale só nesta sessão.
    }
  }

  private readStored(): Theme {
    try {
      const saved = this.storage()?.getItem(THEME_STORAGE_KEY);
      return saved === 'light' || saved === 'dark' ? saved : DEFAULT_THEME;
    } catch {
      return DEFAULT_THEME;
    }
  }

  private apply(theme: Theme): void {
    const classes = this.document.documentElement.classList;
    classes.remove('theme-dark', 'theme-light');
    classes.add(`theme-${theme}`);
  }

  private storage(): Storage | undefined {
    return this.document.defaultView?.localStorage;
  }
}
