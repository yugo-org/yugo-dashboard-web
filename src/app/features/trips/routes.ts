import { Routes } from '@angular/router';
import { provideTranslocoScope } from '@jsverse/transloco';

export default [
  {
    path: '',
    providers: [provideTranslocoScope('trips')],
    loadComponent: () => import('./trips-dispatch'),
  },
  {
    path: ':tripId',
    providers: [provideTranslocoScope('trips')],
    loadComponent: () => import('./detail-page'),
  },
] as Routes;
