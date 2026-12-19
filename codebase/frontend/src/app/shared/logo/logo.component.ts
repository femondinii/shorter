import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-logo',
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './logo.component.html',
  styleUrl: './logo.component.css',
  host: { '[class.is-md]': "size() === 'md'" },
})
export class LogoComponent {
  readonly size = input<'md' | 'sm'>('sm');
}
