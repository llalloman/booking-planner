import { Routes } from '@angular/router';
const load = () => import('./operacion.component').then(m => m.OperacionComponent);
const flujo = () => import('./flujo-operativo/flujo-operativo.component').then(m => m.FlujoOperativoComponent);
export const OPERACION_ROUTES: Routes = [
  {path:'',pathMatch:'full',redirectTo:'centro'},
  {path:'perfil',title:'Operación · Perfil y alcance',data:{flujo:'perfil'},loadComponent:flujo},
  {path:'evidencia',title:'Operación · Revisar evidencia',data:{flujo:'evidencia'},loadComponent:flujo},
  {path:'incidencia',title:'Operación · Incidencia',data:{flujo:'incidencia'},loadComponent:flujo},
  {path:'cierre',title:'Operación · Cierre',data:{flujo:'cierre'},loadComponent:flujo},
  {path:'asignaciones',title:'Operación · Asignaciones',data:{flujo:'asignaciones'},loadComponent:flujo},
  {path:'colaboradores',title:'Operación · Colaboradores',data:{flujo:'colaboradores'},loadComponent:flujo},
  {path:'implementacion',title:'Operación · Implementación',data:{flujo:'implementacion'},loadComponent:flujo},
  {path:'notificaciones',title:'Operación · Notificaciones',data:{flujo:'notificaciones'},loadComponent:flujo},
  {path:'preferencias',title:'Operación · Preferencias',data:{flujo:'preferencias'},loadComponent:flujo},
  {path:'cambios',title:'Operación · Cambios',data:{flujo:'cambios'},loadComponent:flujo},
  {path:'frente',title:'Operación · Frente de trabajo',data:{flujo:'frente'},loadComponent:flujo},
  {path:'plantilla',title:'Operación · Plantilla',data:{flujo:'plantilla'},loadComponent:flujo},
  {path:'comunicacion',title:'Operación · Notificar equipo',data:{flujo:'comunicacion'},loadComponent:flujo},
  {path:'centro',title:'Operación · Centro de operaciones',data:{seccion:'centro'},loadComponent:load},
  {path:'trabajo',title:'Operación · Mi trabajo',data:{seccion:'trabajo'},loadComponent:load},
  {path:'calendario',title:'Operación · Calendario y carga',data:{seccion:'calendario'},loadComponent:load},
  {path:'planes',title:'Operación · Planes operativos',data:{seccion:'planes'},loadComponent:load},
  {path:'equipo',title:'Operación · Equipo y alcance',data:{seccion:'equipo'},loadComponent:load},
  {path:'configuracion',title:'Operación · Configuración',data:{seccion:'configuracion'},loadComponent:load}
];
