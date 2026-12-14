import { Routes } from '@angular/router';
import { StarterComponent } from './starter/starter.component';

export const PagesRoutes: Routes = [
  {
    path: '',
    component: StarterComponent,
    data: {
      title: 'Inicio',
      urls: [
        { title: 'Dashboard', url: '/starter' },
        { title: 'Inicio' },
      ],
    },
  },
];

