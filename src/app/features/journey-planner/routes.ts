import { Routes } from '@angular/router';
import { provideTranslocoScope } from '@jsverse/transloco';

export default [
  {
    path: '',
    providers: [provideTranslocoScope({ scope: 'journey-planner', alias: 'journeyPlanner' })],
    loadComponent: () => import('./page'),
  },
] as Routes;
