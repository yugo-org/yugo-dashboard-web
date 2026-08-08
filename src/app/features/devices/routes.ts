import { Routes } from '@angular/router';

export default [
  {
    path: '',
    loadComponent: () => import('./page'),
  },
  {
    path: ':busId',
    loadComponent: () => import('./detail-page'),
  },
] satisfies Routes;
