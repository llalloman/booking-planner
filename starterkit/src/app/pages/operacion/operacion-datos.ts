export type SeccionOperacion = 'centro' | 'trabajo' | 'calendario' | 'planes' | 'equipo' | 'configuracion';
export interface Tarea { readonly id:string; readonly nombre:string; readonly campana:string; readonly ubicacion:string; readonly responsable:string; readonly fecha:string; readonly estado:string; readonly prioridad:string; }
export interface Plan { readonly id:string; readonly nombre:string; readonly cliente:string; readonly estado:string; readonly cobertura:string; readonly avance:number; }
export interface Miembro { readonly nombre:string; readonly perfil:string; readonly alcance:string; readonly carga:number; readonly estado:string; }
export const SECCIONES = [
  {id:'centro',titulo:'Centro de operaciones',descripcion:'Planifica campañas confirmadas, asigna responsables y protege la fecha de implementación.'},
  {id:'trabajo',titulo:'Mi trabajo',descripcion:'Tareas individuales por activo, fecha, evidencia e incidencia.'},
  {id:'calendario',titulo:'Calendario y carga operativa',descripcion:'Calendario de tareas por activo y colaborador.'},
  {id:'planes',titulo:'Planes operativos',descripcion:'Coordina responsables, activos, fechas y evidencias.'},
  {id:'equipo',titulo:'Equipo y alcance operativo',descripcion:'Consulta perfiles y cobertura organizacional.'},
  {id:'configuracion',titulo:'Configuración operativa',descripcion:'Plantillas y preferencias para la operación.'}
] as const;
