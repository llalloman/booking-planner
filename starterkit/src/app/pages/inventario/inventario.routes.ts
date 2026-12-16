import { Routes } from '@angular/router';
const load = () => import('./inventario.component').then(m => m.InventarioComponent);
export const INVENTARIO_ROUTES: Routes = [
  {path:'',pathMatch:'full',redirectTo:'resumen'},
  {path:'resumen',title:'Inventario · Resumen',data:{seccion:'resumen'},loadComponent:load},
  {path:'canales',title:'Inventario · Canales',data:{seccion:'canales'},loadComponent:load},
  {path:'medios',title:'Inventario · Medios',data:{seccion:'medios'},loadComponent:load},
  {path:'activos',title:'Inventario · Activos',data:{seccion:'activos'},loadComponent:load},
  {path:'periodos',title:'Inventario · Periodos y capacidad',data:{seccion:'periodos'},loadComponent:load},
  {path:'paquetes',title:'Inventario · Paquetes comerciales',data:{seccion:'paquetes'},loadComponent:load}
];
