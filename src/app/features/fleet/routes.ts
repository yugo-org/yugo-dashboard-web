import { Routes } from '@angular/router';
import { provideTranslocoScope } from '@jsverse/transloco';

export default [
  {
    path: '',
    providers: [provideTranslocoScope('fleet')],
    loadComponent: () => import('./page'),
  },
  {
    path: ':vehicleId',
    providers: [provideTranslocoScope('fleet')],
    loadComponent: () => import('./detail-page'),
  },
] as Routes;
