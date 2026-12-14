export interface PreferenciaPerfil {
  readonly nombre: string;
  readonly descripcion: string;
  readonly icono: string;
  readonly activa: boolean;
}

// Ejemplo visual; no representa preferencias guardadas del usuario.
export const PREFERENCIAS_DEMO: readonly PreferenciaPerfil[] = [
  { nombre: 'Notificaciones comerciales', descripcion: 'Cotizaciones, reservas y vencimientos', icono: 'notifications_none', activa: true },
  { nombre: 'Resumen diario', descripcion: 'Todos los días · 08:00', icono: 'schedule', activa: true },
  { nombre: 'Alertas de inventario', descripcion: 'Solo elementos críticos', icono: 'verified_user', activa: false },
];
