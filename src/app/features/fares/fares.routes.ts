import { Routes } from '@angular/router';
import { PlaceholderComponent } from '../placeholder/placeholder.component';

export default [
  {
    path: '',
    component: PlaceholderComponent,
    data: { title: 'Fare Management' }
  }
] as Routes;
