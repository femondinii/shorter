import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MOCK_LATENCY_MS, MockApiService } from '../../core/mocks/mock-api.service';
import { ClipboardService } from '../../core/services/clipboard.service';
import { ToastService } from '../../core/services/toast.service';
import { DashboardComponent } from './dashboard.component';

describe('DashboardComponent', () => {
  let fixture: ComponentFixture<DashboardComponent>;
  let element: HTMLElement;
  const copy = vi.fn<(text: string) => Promise<boolean>>();

  function wait(ms = MOCK_LATENCY_MS): void {
    vi.advanceTimersByTime(ms);
    fixture.detectChanges();
  }

  function type(id: string, value: string): HTMLInputElement {
    const input = element.querySelector<HTMLInputElement>(`#${id}`)!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    return input;
  }

  function shorten(url: string, slug = ''): void {
    type('sh-url', url);
    type('sh-slug', slug);
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  }

  function button(label: string): HTMLButtonElement {
    return [...element.querySelectorAll('button')].find((el) => el.textContent!.includes(label))!;
  }

  function click(target: HTMLElement): void {
    target.click();
    fixture.detectChanges();
  }

  const cards = () => [...element.querySelectorAll<HTMLElement>('.sh-card')];
  const total = () => element.querySelector('.sh-total')?.textContent?.trim();
  const formError = () => element.querySelector('.sh-form-error')?.textContent?.trim();

  function create(): void {
    fixture = TestBed.createComponent(DashboardComponent);
    element = fixture.nativeElement;
    fixture.detectChanges();
  }

  beforeEach(() => {
    vi.useFakeTimers();
    HTMLDialogElement.prototype.showModal = vi.fn();
    HTMLDialogElement.prototype.close = vi.fn();
    copy.mockReset().mockResolvedValue(true);
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: ClipboardService, useValue: { copy } }],
    });
  });
  afterEach(() => vi.useRealTimers());

  it('mostra o skeleton e depois a primeira página com o total global', () => {
    create();
    expect(element.querySelectorAll('.sh-skeleton').length).toBe(3);
    wait();
    expect(element.querySelector('.sh-skeleton')).toBeNull();
    expect(cards().length).toBe(10);
    expect(total()).toBe('12 links ativos');
    expect(element.textContent).toContain('Página 1 de 2');
  });

  it('higieniza o apelido enquanto o usuário digita', () => {
    create();
    expect(type('sh-slug', '/meu link novo').value).toBe('meu-link-novo');
  });

  it('cria um link, destaca no topo por 1800 ms e limpa o formulário', () => {
    create();
    wait();
    shorten('exemplo.com/artigo', 'novo');
    expect(button('Encurtando…').disabled).toBe(true);
    wait();

    expect(cards()[0].textContent).toContain('novo');
    expect(cards()[0].textContent).toContain('https://exemplo.com/artigo');
    expect(cards()[0].textContent).toContain('0 cliques');
    expect(cards()[0].classList).toContain('is-new');
    expect(cards().length).toBe(10);
    expect(total()).toBe('13 links ativos');
    expect(element.querySelector<HTMLInputElement>('#sh-url')!.value).toBe('');

    wait(1800);
    expect(cards()[0].classList).not.toContain('is-new');
  });

  it('gera apelido de 6 caracteres e volta à página 1 ao criar a partir de outra página', () => {
    create();
    wait();
    click(button('Próxima'));
    wait();
    expect(cards().length).toBe(2);

    shorten('https://exemplo.com');
    wait();
    wait();
    expect(element.textContent).toContain('Página 1 de 2');
    expect(cards()[0].classList).toContain('is-new');
    expect(cards()[0].querySelector('.sh-short-slug')!.textContent).toMatch(/^[a-km-zA-HJ-NP-Z2-9]{6}$/);
  });

  it.each([
    ['', '', 'Cole uma URL para encurtar.'],
    ['ftp://exemplo.com', '', 'Isso não parece uma URL válida. Tente algo como https://exemplo.com/pagina'],
    ['exemplo.com', 'ab', 'O apelido deve ter de 3 a 32 caracteres: letras, números, - ou _.'],
    ['shorter.app/abc', '', 'Esse já é um link do Shorter — não dá para encurtar de novo.'],
    ['exemplo.com', 'dashboard', 'Esse apelido é reservado pelo sistema. Escolha outro.'],
    ['exemplo.com', 'ui-kit', 'O apelido “ui-kit” já está em uso. Escolha outro.'],
  ])('recusa url "%s" com apelido "%s"', (url, slug, message) => {
    create();
    wait();
    shorten(url, slug);
    wait();
    expect(formError()).toBe(message);
    expect(element.querySelectorAll('.sh-field.is-error').length).toBe(1);
    expect(total()).toBe('12 links ativos');
  });

  it('copia a URL completa e mostra "Copiado!" por 2 s', async () => {
    create();
    wait();
    click(button('Copiar'));
    await vi.advanceTimersByTimeAsync(0);
    fixture.detectChanges();
    expect(copy).toHaveBeenCalledWith(`${location.origin}/ui-kit`);
    expect(cards()[0].textContent).toContain('Copiado!');

    wait(2000);
    expect(cards()[0].textContent).not.toContain('Copiado!');
  });

  it('não mostra "Copiado!" quando o navegador bloqueia a cópia', async () => {
    copy.mockResolvedValue(false);
    create();
    wait();
    click(button('Copiar'));
    await vi.advanceTimersByTimeAsync(0);
    fixture.detectChanges();
    expect(cards()[0].textContent).not.toContain('Copiado!');
    expect(TestBed.inject(ToastService).toast()?.before).toBe('Não foi possível copiar o link.');
  });

  it('só exclui após a confirmação e mostra o toast por 3 s', () => {
    create();
    wait();
    click(element.querySelector<HTMLElement>('[title=Excluir]')!);
    expect(element.querySelector('dialog')?.textContent).toContain('Excluir link?');
    click(button('Cancelar'));
    expect(element.querySelector('dialog')).toBeNull();
    expect(total()).toBe('12 links ativos');

    click(element.querySelector<HTMLElement>('[title=Excluir]')!);
    click(button('Excluir definitivamente'));
    wait();
    const toast = TestBed.inject(ToastService).toast;
    expect(total()).toBe('11 links ativos');
    expect(toast()).toEqual({ before: 'Link ', code: '/ui-kit', after: ' excluído' });

    wait(3000);
    expect(toast()).toBeNull();
    expect(cards().length).toBe(10);
  });

  it('volta à página anterior quando a última página fica vazia (RN-39)', () => {
    create();
    wait();
    click(button('Próxima'));
    wait();
    for (let i = 0; i < 2; i++) {
      click(element.querySelector<HTMLElement>('[title=Excluir]')!);
      click(button('Excluir definitivamente'));
      wait();
      wait();
    }
    wait();
    expect(cards().length).toBe(10);
    expect(total()).toBe('10 links ativos');
    expect(element.querySelector('app-pagination nav')).toBeNull();
  });

  it('mostra o estado vazio para uma conta nova', () => {
    TestBed.inject(MockApiService)
      .register({ username: 'Ana', email: 'ana@exemplo.com', password: '12345678', confirmPassword: '12345678' })
      .subscribe();
    vi.advanceTimersByTime(MOCK_LATENCY_MS);
    create();
    wait();
    expect(element.textContent).toContain('Olá, Ana');
    expect(element.textContent).toContain('Nenhum link encurtado ainda. Cole sua primeira URL acima!');
    expect(total()).toBe('0 links ativos');
  });
});
