import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfirmDeleteModalComponent } from './confirm-delete-modal.component';

describe('ConfirmDeleteModalComponent', () => {
  let fixture: ComponentFixture<ConfirmDeleteModalComponent>;
  let dialog: HTMLDialogElement;
  const cancelled = vi.fn();
  const confirmed = vi.fn();

  beforeEach(() => {
    cancelled.mockReset();
    confirmed.mockReset();
    HTMLDialogElement.prototype.showModal = vi.fn();
    HTMLDialogElement.prototype.close = vi.fn();
    fixture = TestBed.createComponent(ConfirmDeleteModalComponent);
    fixture.componentRef.setInput('target', 'localhost:8080/promo');
    fixture.componentInstance.cancelled.subscribe(cancelled);
    fixture.componentInstance.confirmed.subscribe(confirmed);
    fixture.detectChanges();
    dialog = fixture.nativeElement.querySelector('dialog');
  });

  const pressEscape = () =>
    dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));

  it('abre como modal com o título e o link', () => {
    expect(dialog.showModal).toHaveBeenCalledOnce();
    expect(dialog.textContent).toContain('Excluir link?');
    expect(dialog.textContent).toContain('localhost:8080/promo');
  });

  it('fecha com Escape sem confirmar', () => {
    pressEscape();
    expect(dialog.close).toHaveBeenCalledOnce();
    expect(cancelled).toHaveBeenCalledOnce();
    expect(confirmed).not.toHaveBeenCalled();
  });

  it('não fecha nem confirma de novo durante a exclusão', () => {
    fixture.componentRef.setInput('busy', true);
    fixture.detectChanges();
    pressEscape();
    dialog.querySelectorAll('button').forEach((button) => button.click());
    expect(cancelled).not.toHaveBeenCalled();
    expect(confirmed).not.toHaveBeenCalled();
  });
});
