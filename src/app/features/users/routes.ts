import { Routes } from '@angular/router';
import { provideTranslocoScope } from '@jsverse/transloco';

export default [
  {
    path: '',
    providers: [provideTranslocoScope('users')],
    children: [
      { path: '', loadComponent: () => import('./page') },
      { path: 'verification', loadComponent: () => import('./verification/page') },
      { path: ':userId', loadComponent: () => import('./detail-page') },
    ],
  },
] as Routes;
