import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type IconName =
  | 'alert' | 'arrow-right' | 'bolt' | 'chart' | 'check' | 'clock' | 'copy' | 'eye' | 'eye-off' | 'link' | 'lock'
  | 'logout' | 'mail' | 'moon' | 'refresh' | 'shield' | 'spinner' | 'sun' | 'trash' | 'user' | 'wifi-off';

@Component({
  selector: 'app-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './icon.component.html',
  styleUrl: './icon.component.css',
})
export class IconComponent {
  readonly name = input.required<IconName>();
  readonly size = input(16);
  readonly stroke = input(2);
  readonly dashed = input(false);
}
