import { ChangeDetectionStrategy, Component, DOCUMENT, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { IconComponent } from '../../../shared/icon/icon.component';
import { ErrorLayoutComponent } from '../error-layout/error-layout.component';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink, ErrorLayoutComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './not-found-page.component.html',
  styleUrl: './not-found-page.component.css',
})
export class NotFoundPageComponent {
  protected readonly host = inject(DOCUMENT).location.host;
  protected readonly slug = inject(ActivatedRoute).snapshot.queryParamMap.get('slug');
}
