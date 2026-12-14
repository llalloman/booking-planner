import { Routes } from '@angular/router';
import { AppErrorComponent } from './error/error.component';

export const AuthenticationRoutes: Routes = [
  { path: 'error', component: AppErrorComponent },
  { path: 'login', redirectTo: '/starter', pathMatch: 'full' },
  { path: 'register', redirectTo: '/starter', pathMatch: 'full' },
];
