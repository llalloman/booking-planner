import { InjectionToken } from '@angular/core';
import { environment } from 'src/environments/environment';
import { seleccionarAdaptador } from 'src/app/core/data/seleccion-adaptador';

export const OPERACION_SIMULADA = new InjectionToken<boolean>('OPERACION_SIMULADA', {
  factory: () => seleccionarAdaptador(environment, { real: () => false, simulado: () => true }),
});
