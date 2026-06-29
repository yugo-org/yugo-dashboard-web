import { Routes } from '@angular/router';
import { provideTranslocoScope } from '@jsverse/transloco';

export default [
  {
    path: '',
    providers: [provideTranslocoScope('fares')],
    loadComponent: () => import('./page'),
  },
  {
    path: ':routeId',
    providers: [provideTranslocoScope('fares')],
    loadComponent: () => import('./detail/page'),
  },
] as Routes;
