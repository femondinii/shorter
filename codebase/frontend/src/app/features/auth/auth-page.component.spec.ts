import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { DEMO_CREDENTIALS, MOCK_LATENCY_MS } from '../../core/mocks/mock-api.service';
import { AuthPageComponent } from './auth-page.component';

describe('AuthPageComponent', () => {
  let fixture: ComponentFixture<AuthPageComponent>;
  let element: HTMLElement;

  function setup(queryParams: Record<string, string> = {}): void {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: convertToParamMap(queryParams) } } },
      ],
    });
    fixture = TestBed.createComponent(AuthPageComponent);
    element = fixture.nativeElement;
    fixture.detectChanges();
  }

  function tab(label: string): HTMLButtonElement {
    return [...element.querySelectorAll<HTMLButtonElement>('[role=tab]')].find((el) => el.textContent === label)!;
  }

  function openRegister(): void {
    tab('Criar conta').click();
    fixture.detectChanges();
  }

  function type(id: string, value: string): void {
    const input = element.querySelector<HTMLInputElement>(`#${id}`)!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function submit(): void {
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  }

  const errorOf = (id: string) => element.querySelector(`#${id}-error`)?.textContent;

  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('abre na aba Entrar com E-mail (e não Usuário) e alterna para Criar conta', () => {
    setup();
    expect(tab('Entrar').getAttribute('aria-selected')).toBe('true');
    expect([...element.querySelectorAll('label')].map((el) => el.textContent)).toEqual(['E-mail', 'Senha']);

    openRegister();

    expect(tab('Criar conta').getAttribute('aria-selected')).toBe('true');
    expect([...element.querySelectorAll('label')].map((el) => el.textContent)).toEqual([
      'Usuário', 'E-mail', 'Senha', 'Confirmar senha',
    ]);
  });

  it('exige e valida os campos do login', () => {
    setup();
    submit();
    expect(errorOf('sh-email')).toBe('Informe seu e-mail.');
    expect(errorOf('sh-password')).toBe('Informe sua senha.');

    type('sh-email', 'invalido');
    expect(errorOf('sh-email')).toBe('');
    submit();
    expect(errorOf('sh-email')).toBe('Digite um e-mail válido, como voce@exemplo.com.');
    expect(element.querySelector('#sh-email')!.getAttribute('aria-invalid')).toBe('true');
  });

  it('exige e valida os campos do cadastro', () => {
    setup();
    openRegister();
    submit();
    expect(errorOf('sh-username')).toBe('Escolha um nome de usuário.');
    expect(errorOf('sh-email')).toBe('Informe seu e-mail.');
    expect(errorOf('sh-password')).toBe('Crie uma senha.');
    expect(errorOf('sh-confirm')).toBe('Confirme sua senha.');

    type('sh-username', 'a b');
    type('sh-password', '1234567');
    type('sh-confirm', 'outra');
    submit();
    expect(errorOf('sh-username')).toBe('Use de 3 a 24 caracteres: letras, números, _ . ou -');
    expect(errorOf('sh-password')).toBe('A senha precisa ter pelo menos 8 caracteres.');
    expect(errorOf('sh-confirm')).toBe('As senhas não coincidem.');
  });

  it('mostra o check quando as senhas coincidem e nunca o medidor de força', () => {
    setup();
    openRegister();
    type('sh-password', 'Senha-forte-123');
    expect(element.querySelector('.sh-match')).toBeNull();

    type('sh-confirm', 'Senha-forte-123');
    expect(element.querySelector('.sh-match')).not.toBeNull();
    expect(element.textContent).not.toMatch(/força|código/i);
  });

  it('mostra e oculta a senha', () => {
    setup();
    const input = element.querySelector<HTMLInputElement>('#sh-password')!;
    const toggle = element.querySelector<HTMLButtonElement>('[aria-label="Mostrar senha"]')!;
    toggle.click();
    fixture.detectChanges();
    expect(input.type).toBe('text');
    expect(toggle.getAttribute('aria-label')).toBe('Ocultar senha');
  });

  it('exibe o aviso de sessão expirada até o usuário digitar', () => {
    setup({ reason: 'expired' });
    expect(element.querySelector('.sh-alert')?.textContent).toContain('Sua sessão expirou. Entre novamente.');

    type('sh-email', 'a');
    expect(element.querySelector('.sh-alert')).toBeNull();
  });

  it('não exibe o aviso sem ?reason=expired', () => {
    setup();
    expect(element.querySelector('.sh-alert')).toBeNull();
  });

  it('mostra carregamento e o alerta geral quando as credenciais estão erradas', () => {
    setup();
    type('sh-email', DEMO_CREDENTIALS.email);
    type('sh-password', 'senha-errada');
    submit();
    const button = element.querySelector<HTMLButtonElement>('[type=submit]')!;
    expect(button.disabled).toBe(true);
    expect(button.textContent).toContain('Entrando…');

    vi.advanceTimersByTime(MOCK_LATENCY_MS);
    fixture.detectChanges();
    expect(element.querySelector('.sh-alert.sh-shake')?.textContent).toContain('E-mail ou senha incorretos');
    expect(button.disabled).toBe(false);
  });

  it('mostra no campo o e-mail já cadastrado', () => {
    setup();
    openRegister();
    type('sh-username', 'nova_pessoa');
    type('sh-email', DEMO_CREDENTIALS.email.toUpperCase());
    type('sh-password', '12345678');
    type('sh-confirm', '12345678');
    submit();
    vi.advanceTimersByTime(MOCK_LATENCY_MS);
    fixture.detectChanges();
    expect(errorOf('sh-email')).toBe('Já existe uma conta com este e-mail. Tente entrar.');
  });

  it('vai para o Dashboard após o login', () => {
    setup();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    type('sh-email', DEMO_CREDENTIALS.email);
    type('sh-password', DEMO_CREDENTIALS.password);
    submit();
    vi.advanceTimersByTime(MOCK_LATENCY_MS);
    expect(navigate).toHaveBeenCalledWith('/dashboard');
  });
});
