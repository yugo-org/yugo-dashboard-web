import { Routes } from '@angular/router';
import { selfOrAdminGuard } from '@core/guards/self-or-admin.guard';
import { provideTranslocoScope } from '@jsverse/transloco';

export default [
  {
    path: '',
    providers: [provideTranslocoScope('wallet')],
    loadComponent: () => import('./wallet-dispatch'),
  },
  {
    path: ':userId',
    canActivate: [selfOrAdminGuard],
    providers: [provideTranslocoScope('wallet')],
    loadComponent: () => import('./detail/page'),
  },
] as Routes;
