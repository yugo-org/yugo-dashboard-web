import { Routes } from '@angular/router';

// The flat 6-dropdown assignment form is retired in favour of the org-centric
// flow: manage buses, members and assignments inside each organization.
export default [
  {
    path: '',
    redirectTo: '/operators',
    pathMatch: 'full',
  },
] satisfies Routes;
