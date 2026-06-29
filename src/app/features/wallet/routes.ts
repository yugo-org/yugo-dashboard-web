import { Routes } from '@angular/router';
import { provideTranslocoScope } from '@jsverse/transloco';

export default [
  {
    path: '',
    providers: [provideTranslocoScope('wallet')],
    loadComponent: () => import('./page'),
  },
  {
    path: ':userId',
    providers: [provideTranslocoScope('wallet')],
    loadComponent: () => import('./detail/page'),
  },
] as Routes;
