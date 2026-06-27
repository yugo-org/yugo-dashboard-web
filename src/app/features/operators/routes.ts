import { Routes } from '@angular/router';
import { provideTranslocoScope } from '@jsverse/transloco';

export default [
  {
    path: '',
    providers: [provideTranslocoScope('operators')],
    loadComponent: () => import('./pages/organizations'),
  },
  {
    path: ':orgId',
    providers: [provideTranslocoScope('operators')],
    loadComponent: () => import('./pages/org-detail'),
  },
] as Routes;
