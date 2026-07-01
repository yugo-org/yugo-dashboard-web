import { Routes } from '@angular/router';
import { roleGuard } from '@core/guards/role.guard';
import { provideTranslocoScope } from '@jsverse/transloco';

export default [
  {
    path: '',
    providers: [provideTranslocoScope('routes')],
    loadComponent: () => import('./page'),
  },
  {
    path: 'stops',
    providers: [provideTranslocoScope('routes')],
    loadComponent: () => import('./stops/page'),
  },
  {
    path: 'new',
    canActivate: [roleGuard],
    data: { roles: ['ADMIN'] },
    providers: [provideTranslocoScope('routes')],
    loadComponent: () => import('./create/page'),
  },
  {
    path: ':routeId',
    providers: [provideTranslocoScope('routes')],
    loadComponent: () => import('./detail/page'),
  },
] as Routes;
