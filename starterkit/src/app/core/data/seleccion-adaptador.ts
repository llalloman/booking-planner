import { ConfiguracionBooking, validarConfiguracionBooking } from '../config/booking-config';

export interface FabricasAdaptador<T> {
  readonly real: () => T;
  readonly simulado: () => T;
}

/** Selecciona una sola fuente después de validar la configuración del ambiente. */
export function seleccionarAdaptador<T>(config: ConfiguracionBooking, fabricas: FabricasAdaptador<T>): T {
  const configuracion = validarConfiguracionBooking(config);
  return configuracion.modoDatos === 'simulado' ? fabricas.simulado() : fabricas.real();
}
