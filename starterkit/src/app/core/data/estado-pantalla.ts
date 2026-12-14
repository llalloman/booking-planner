type EstadoSinDatos = 'carga' | 'vacio' | 'error' | 'denegado' | 'validacion' | 'conflicto';

export type EstadoPantalla<T> =
  | { readonly estado: EstadoSinDatos; readonly simulado: boolean }
  | { readonly estado: 'exito'; readonly simulado: boolean; readonly datos: T };

export function estadoPantalla(estado: EstadoSinDatos, simulado: boolean): EstadoPantalla<never>;
export function estadoPantalla<T>(estado: 'exito', simulado: boolean, datos: T): EstadoPantalla<T>;
export function estadoPantalla<T>(estado: EstadoSinDatos | 'exito', simulado: boolean, datos?: T): EstadoPantalla<T> {
  if (estado === 'exito') {
    return { estado, simulado, datos: datos as T };
  }
  return { estado, simulado };
}
