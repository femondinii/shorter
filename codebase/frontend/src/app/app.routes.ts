import { inject } from '@angular/core';
import { Router, Routes } from '@angular/router';
import { MockApiService } from './core/mocks/mock-api.service';
import { AuthPageComponent } from './features/auth/auth-page.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { NotFoundPageComponent } from './features/errors/not-found/not-found-page.component';
import { OfflinePageComponent } from './features/errors/offline/offline-page.component';
import { ServerErrorPageComponent } from './features/errors/server-error/server-error-page.component';

const APP_TITLE = 'Shorter — encurtador de URLs';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: () => (inject(MockApiService).hasSession() ? '/dashboard' : '/acesso'),
  },
  { path: 'acesso', component: AuthPageComponent, title: APP_TITLE },
  { path: 'login', pathMatch: 'full', redirectTo: 'acesso' },
  { path: 'dashboard', component: DashboardComponent, title: APP_TITLE },
  { path: '404', component: NotFoundPageComponent, title: 'Shorter — Link não encontrado (404)' },
  { path: '500', component: ServerErrorPageComponent, title: 'Shorter — Erro no servidor (500)' },
  { path: 'offline', component: OfflinePageComponent, title: 'Shorter — Sem conexão' },
  {
    path: '**',
    redirectTo: ({ url }) =>
      inject(Router).createUrlTree(['/404'], { queryParams: { slug: url.map(({ path }) => path).join('/') } }),
  },
];
