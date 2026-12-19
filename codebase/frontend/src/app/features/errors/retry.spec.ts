import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { HealthService } from '../../core/services/health.service';
import { OfflinePageComponent } from './offline/offline-page.component';
import { ServerErrorPageComponent } from './server-error/server-error-page.component';

describe('Nova tentativa nas páginas de erro', () => {
  const check = vi.fn();

  function setup(component: Type<unknown>) {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: HealthService, useValue: { check } }],
    });
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const fixture = TestBed.createComponent(component);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    const retry = () => {
      element.querySelector<HTMLButtonElement>('button.sh-primary')!.click();
      fixture.detectChanges();
    };
    return { navigate, element, retry };
  }

  it('conta as tentativas sem conexão', () => {
    check.mockReturnValue(of(false));
    const { element, retry, navigate } = setup(OfflinePageComponent);
    retry();
    expect(element.textContent).toContain('Ainda sem conexão (1 tentativa).');
    retry();
    expect(element.textContent).toContain('Ainda sem conexão (2 tentativas).');
    expect(navigate).not.toHaveBeenCalled();
  });

  it('volta ao início sozinha quando a rede retorna', () => {
    check.mockReturnValue(of(true));
    const { navigate } = setup(OfflinePageComponent);
    window.dispatchEvent(new Event('online'));
    expect(navigate).toHaveBeenCalledWith('/');
  });

  it('na 500, avisa que continua indisponível ou volta ao início', () => {
    check.mockReturnValue(of(false));
    const { element, retry, navigate } = setup(ServerErrorPageComponent);
    retry();
    expect(element.textContent).toContain('Ainda indisponível (tentativa 1)');
    check.mockReturnValue(of(true));
    retry();
    expect(navigate).toHaveBeenCalledWith('/');
  });
});
