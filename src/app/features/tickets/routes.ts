import { Routes } from '@angular/router';

export default [
  {
    path: '',
    loadComponent: () => import('./page'),
  },
  {
    path: ':holdId',
    loadComponent: () => import('./detail-page'),
  },
] satisfies Routes;
