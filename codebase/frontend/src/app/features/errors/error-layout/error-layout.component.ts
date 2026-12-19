import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { HeaderComponent } from '../../../shared/header/header.component';

@Component({
  selector: 'app-error-layout',
  imports: [HeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './error-layout.component.html',
  styleUrl: './error-layout.component.css',
})
export class ErrorLayoutComponent {
  readonly code = input('');
  readonly badge = input.required<string>();
  readonly heading = input.required<string>();
  readonly description = input.required<string>();
}
