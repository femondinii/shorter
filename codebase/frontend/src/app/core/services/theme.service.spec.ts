import { TestBed } from '@angular/core/testing';
import { THEME_STORAGE_KEY, ThemeService } from './theme.service';

describe('ThemeService', () => {
  const root = document.documentElement;

  function createService(): ThemeService {
    TestBed.resetTestingModule();
    return TestBed.inject(ThemeService);
  }

  beforeEach(() => {
    localStorage.clear();
    root.classList.remove('theme-dark', 'theme-light');
  });

  it('usa o tema escuro por padrão quando nada foi salvo', () => {
    const service = createService();

    expect(service.theme()).toBe('dark');
    expect(service.isDark()).toBe(true);
    expect(root.classList.contains('theme-dark')).toBe(true);
    expect(root.classList.contains('theme-light')).toBe(false);
  });

  it('alterna para o tema claro, aplica a classe e persiste no localStorage', () => {
    const service = createService();

    service.toggle();

    expect(service.theme()).toBe('light');
    expect(root.classList.contains('theme-light')).toBe(true);
    expect(root.classList.contains('theme-dark')).toBe(false);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });

  it('volta para o tema escuro ao alternar de novo', () => {
    const service = createService();

    service.toggle();
    service.toggle();

    expect(service.theme()).toBe('dark');
    expect(root.classList.contains('theme-dark')).toBe(true);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
  });

  it('restaura o tema salvo ao iniciar', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'light');

    const service = createService();

    expect(service.theme()).toBe('light');
    expect(root.classList.contains('theme-light')).toBe(true);
  });

  it('ignora valores inválidos salvos e usa o escuro', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'roxo');

    expect(createService().theme()).toBe('dark');
  });
});
