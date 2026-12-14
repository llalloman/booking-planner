export interface Indicador {
  readonly titulo: string;
  readonly valor: string;
  readonly detalle: string;
  readonly icono: string;
  readonly tono: 'azul' | 'verde' | 'ambar' | 'vino';
}

export interface Campana {
  readonly cliente: string;
  readonly codigo: string;
  readonly nombre: string;
  readonly estado: string;
  readonly actualizacion: string;
  readonly tono: 'rojo' | 'azul' | 'verde';
}

export interface Actividad {
  readonly hora: string;
  readonly titulo: string;
  readonly detalle: string;
  readonly icono: string;
  readonly tono: 'rojo' | 'azul' | 'vino';
}


export const INDICADORES: readonly Indicador[] = [
    { titulo: 'Campañas activas', valor: '18', detalle: 'Confirmadas + en ejecución hoy', icono: 'campaign', tono: 'azul' },
    { titulo: 'Venta confirmada', valor: '$124,8k', detalle: 'Valor imputable a hoy', icono: 'paid', tono: 'verde' },
    { titulo: 'Ocupación', valor: '68,4%', detalle: 'Activos ocupados hoy', icono: 'trending_up', tono: 'verde' },
    { titulo: 'Pendientes', valor: '4', detalle: '2 vencen hoy', icono: 'task_alt', tono: 'ambar' },
    { titulo: 'Índice de valorización', valor: '76,2%', detalle: 'USD 124.800 / USD 163.779,53', icono: '', tono: 'vino' },
    { titulo: 'Oportunidades IA', valor: '6', detalle: 'Potencial disponible hoy', icono: 'search', tono: 'vino' },
  ];
  export const CAMPANAS: readonly Campana[] = [
    { cliente: 'Plumrose', codigo: 'CF-CLI-00510', nombre: 'Navidad 2026', estado: 'En negociación', actualizacion: 'Actualizada hace 2 h', tono: 'rojo' },
    { cliente: 'Nestlé', codigo: 'CF-CLI-00482', nombre: 'Cereales diciembre', estado: 'Cotización', actualizacion: 'Vence mañana', tono: 'azul' },
    { cliente: 'Pronaca', codigo: 'CF-CLI-00612', nombre: 'Lanzamiento', estado: 'Confirmada', actualizacion: 'Actualizada hoy', tono: 'verde' },
  ];
  export const AGENDA: readonly Actividad[] = [
    { hora: '09:30', titulo: 'Revisar cotización V2', detalle: 'Campaña Plumrose · CF-CLI-00510', icono: 'task_alt', tono: 'rojo' },
    { hora: '11:00', titulo: 'Validar disponibilidad', detalle: '12 activos · Quito Norte', icono: 'calendar_today', tono: 'azul' },
    { hora: '15:30', titulo: 'Seguimiento comercial', detalle: 'Actividad prioritaria', icono: 'group', tono: 'vino' },
  ];
