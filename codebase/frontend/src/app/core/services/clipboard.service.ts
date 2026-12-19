import { DOCUMENT, Injectable, inject } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ClipboardService {
  private readonly document = inject(DOCUMENT);

  async copy(text: string): Promise<boolean> {
    try {
      await this.document.defaultView!.navigator.clipboard.writeText(text);
      return true;
    } catch {
      return this.copyWithSelection(text);
    }
  }

  private copyWithSelection(text: string): boolean {
    const previousFocus = this.document.activeElement as HTMLElement | null;
    const textarea = this.document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    this.document.body.appendChild(textarea);
    textarea.select();
    try {
      return this.document.execCommand('copy');
    } catch {
      return false;
    } finally {
      textarea.remove();
      previousFocus?.focus();
    }
  }
}
