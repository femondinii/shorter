import { TestBed } from '@angular/core/testing';
import { ThemeToggleComponent } from './theme-toggle.component';

describe('ThemeToggleComponent', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('theme-dark', 'theme-light');
  });

  it('alterna o tema e o aria-label', () => {
    const fixture = TestBed.createComponent(ThemeToggleComponent);
    fixture.detectChanges();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    expect(button.getAttribute('aria-label')).toBe('Mudar para tema claro');

    button.click();
    fixture.detectChanges();

    expect(document.documentElement.classList.contains('theme-light')).toBe(true);
    expect(button.getAttribute('aria-label')).toBe('Mudar para tema escuro');
  });
});
