import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';

describe('Rotas', () => {
  async function visit(url: string): Promise<HTMLElement> {
    TestBed.configureTestingModule({ providers: [provideRouter(routes), provideHttpClient()] });
    const harness = await RouterTestingHarness.create(url);
    return harness.routeNativeElement!;
  }

  it.each([
    ['/', '/acesso'],
    ['/login', '/acesso'],
    ['/login?reason=expired', '/acesso?reason=expired'],
    ['/nao-existe', '/404?slug=nao-existe'],
  ])('redireciona %s para %s', async (from, to) => {
    await visit(from);
    expect(TestBed.inject(Router).url).toBe(to);
  });

  it('mostra na 404 o slug acessado', async () => {
    const page = await visit('/404?slug=xYz123');
    expect(page.querySelector('del')?.textContent).toBe('xYz123');
  });

  it('mostra na 500 o ID do erro recebido e o omite quando não há', async () => {
    expect((await visit('/500?errorId=req_8f3a2b9c1d')).textContent).toContain('req_8f3a2b9c1d');
    TestBed.resetTestingModule();
    expect((await visit('/500')).textContent).not.toContain('ID do erro');
  });
});
