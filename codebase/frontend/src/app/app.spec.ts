import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

describe('App (shell)', () => {
  beforeEach(async () => {
    localStorage.clear();
    document.documentElement.classList.remove('theme-dark', 'theme-light');
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('alterna o tema pelo botão do cabeçalho', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const button = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('.sh-theme-btn')!;

    expect(button.getAttribute('aria-label')).toBe('Mudar para tema claro');

    button.click();
    await fixture.whenStable();

    expect(document.documentElement.classList.contains('theme-light')).toBe(true);
    expect(button.getAttribute('aria-label')).toBe('Mudar para tema escuro');
  });
});
