import { Routes } from '@angular/router';
import { provideTranslocoScope } from '@jsverse/transloco';

export default [
  {
    path: '',
    providers: [provideTranslocoScope('users')],
    loadComponent: () => import('./page'),
  },
  {
    path: '',
    children: [
      { path: '', loadComponent: () => import('./page') },
      { path: 'verification', loadComponent: () => import('./verification/page') },
    ],
  },
] as Routes;
