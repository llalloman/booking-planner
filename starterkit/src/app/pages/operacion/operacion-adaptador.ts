import { EstadoPantalla, estadoPantalla } from 'src/app/core/data/estado-pantalla';
import { Miembro, Plan, Tarea } from './operacion-datos';

const TAREAS: readonly Tarea[] = [
  {id:'TAR-001',nombre:'Confirmar acceso al local',campana:'Lanzamiento Nestlé · CAM-0245',ubicacion:'Megamaxi 6 de Diciembre',responsable:'Andrea Ruiz',fecha:'2026-10-28',estado:'Vencida',prioridad:'Alta'},
  {id:'TAR-002',nombre:'Instalar final de góndola FG-032',campana:'Lanzamiento Nestlé · CAM-0245',ubicacion:'Quito Norte',responsable:'Daniela Muñoz',fecha:'2026-10-28',estado:'Pendiente',prioridad:'Alta'},
  {id:'TAR-003',nombre:'Cargar evidencia de montaje',campana:'Activación PepsiCo · CAM-0229',ubicacion:'Supermaxi El Bosque',responsable:'Andrea Ruiz',fecha:'2026-10-29',estado:'En ejecución',prioridad:'Media'},
  {id:'TAR-004',nombre:'Programar video patrocinado',campana:'Impulso digital P&G · CAM-0238',ubicacion:'Plataforma digital',responsable:'Diego Pérez',fecha:'2026-10-30',estado:'Pendiente',prioridad:'Media'},
  {id:'TAR-005',nombre:'Validar arte de Revista Maxi',campana:'Revista noviembre · CAM-0240',ubicacion:'Plataforma',responsable:'Carla Mena',fecha:'2026-10-31',estado:'Bloqueada',prioridad:'Alta'}
];
const PLANES: readonly Plan[] = [
  {id:'CAM-0245',nombre:'Lanzamiento Nestlé',cliente:'Nestlé · CF-00482',estado:'Sin asignar',cobertura:'3 filiales',avance:0},
  {id:'CAM-0251',nombre:'Apertura Supermaxi Norte',cliente:'CF-00914',estado:'Sin asignar',cobertura:'Quito',avance:0},
  {id:'CAM-0238',nombre:'Impulso digital P&G',cliente:'P&G · CF-00601',estado:'Planificando',cobertura:'2 plataformas',avance:72},
  {id:'CAM-0242',nombre:'Temporada Escolar',cliente:'CF-00810',estado:'Planificando',cobertura:'Costa',avance:88},
  {id:'CAM-0229',nombre:'Activación PepsiCo',cliente:'PepsiCo · CF-00207',estado:'En ejecución',cobertura:'4 locales',avance:78},
  {id:'CAM-0240',nombre:'Revista Maxi noviembre',cliente:'Nestlé · CF-00482',estado:'En ejecución',cobertura:'Plataforma',avance:65}
];
const EQUIPO: readonly Miembro[] = [
  {nombre:'Ana Pérez',perfil:'Responsable de Operaciones',alcance:'Todas las empresas · Todas las filiales',carga:84,estado:'Activo'},
  {nombre:'Andrea Ruiz',perfil:'Asistente de Operaciones',alcance:'Corporación Favorita · Todas las filiales',carga:68,estado:'Activo'},
  {nombre:'Diego Pérez',perfil:'Asistente de Operaciones',alcance:'Filiales Quito Norte y Centro',carga:46,estado:'Activo'},
  {nombre:'Carla Mena',perfil:'Asistente de Operaciones',alcance:'Filial Costa',carga:72,estado:'Activo'}
];
const PLANTILLAS = [{nombre:'Implementación · Final de góndola',canal:'Exhibición en punto de venta',tareas:5,estado:'Activa'}, {nombre:'Activación · Degustación',canal:'Activaciones',tareas:7,estado:'Activa'}, {nombre:'Publicación · TikTok Maxi',canal:'Redes sociales',tareas:4,estado:'Activa'}, {nombre:'Edición · Revista Maxi',canal:'Editorial',tareas:6,estado:'Activa'}, {nombre:'Pauta web · supermaxi.com',canal:'Canal digital propio',tareas:5,estado:'Activa'}, {nombre:'Audio · Radio interna',canal:'Audio',tareas:4,estado:'Borrador'}] as const;

export interface DatosOperacion {
  readonly tareas: readonly Tarea[];
  readonly planes: readonly Plan[];
  readonly equipo: readonly Miembro[];
  readonly plantillas: typeof PLANTILLAS;
}

export interface AdaptadorOperacion {
  consultar(): EstadoPantalla<DatosOperacion>;
}

/** Consulta exclusivamente datos locales; no dispone de operaciones de escritura o envio. */
export function crearAdaptadorOperacion(simulado: boolean, fallosIniciales = 0): AdaptadorOperacion {
  let fallosPendientes = Math.max(0, Math.floor(fallosIniciales));
  return {
    consultar(): EstadoPantalla<DatosOperacion> {
      if (!simulado) return estadoPantalla('vacio', false);
      if (fallosPendientes > 0) {
        fallosPendientes--;
        return estadoPantalla('error', true);
      }
      return estadoPantalla('exito', true, { tareas: TAREAS, planes: PLANES, equipo: EQUIPO, plantillas: PLANTILLAS });
    },
  };
}
