import { Routes } from '@angular/router';
import { BlankComponent } from './layouts/blank/blank.component';
import { FullComponent } from './layouts/full/full.component';
import { authGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  {
    path: 'sesion/cerrada',
    loadComponent: () => import('./core/auth/session-status/session-status.component').then((m) => m.SessionStatusComponent),
    data: { cerrada: true },
  },
  {
    path: 'sesion/error',
    loadComponent: () => import('./core/auth/session-status/session-status.component').then((m) => m.SessionStatusComponent),
  },
  {
    path: '',
    component: FullComponent,
    canActivateChild: [authGuard],
    children: [
      { path: '', redirectTo: 'starter', pathMatch: 'full' },
      { path: 'starter', loadChildren: () => import('./pages/pages.routes').then((m) => m.PagesRoutes) },
      { path: 'campanas', title: 'Campañas', loadComponent: () => import('./pages/campanas/campanas.component').then((m) => m.CampanasComponent) },
      { path: 'perfil', loadComponent: () => import('./pages/perfil/perfil.component').then((m) => m.PerfilComponent) },
      { path: 'inventario', loadChildren: () => import('./pages/inventario/inventario.routes').then(m => m.INVENTARIO_ROUTES) },
      { path: 'operacion', loadChildren: () => import('./pages/operacion/operacion.routes').then(m => m.OPERACION_ROUTES) },
      { path: 'reportes', title: 'Reportes e inteligencia', loadComponent: () => import('./pages/reportes/reportes.component').then((m) => m.ReportesComponent) },
      { path: 'buscador', title: 'Buscador inteligente', loadComponent: () => import('./pages/buscador/buscador.component').then((m) => m.BuscadorComponent) },
      { path: 'sample-page', loadChildren: () => import('./pages/pages.routes').then((m) => m.PagesRoutes) },
    ],
  },
  {
    path: '',
    component: BlankComponent,
    children: [
      { path: 'authentication', loadChildren: () => import('./pages/authentication/authentication.routes').then((m) => m.AuthenticationRoutes) },
    ],
  },
  { path: '**', redirectTo: 'authentication/error' },
];
