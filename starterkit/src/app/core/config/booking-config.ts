import { ConfiguracionKeycloak } from '../auth/keycloak-config';

export interface ConfiguracionBooking {
  readonly production: boolean;
  readonly apiBaseUrl: string;
  readonly modoDatos: 'real' | 'simulado';
  readonly keycloak: ConfiguracionKeycloak;
}

export function validarConfiguracionBooking(config: ConfiguracionBooking): ConfiguracionBooking {
  if (typeof config.production !== 'boolean') {
    throw new Error('El indicador de producción debe ser booleano.');
  }
  const campos = [config.apiBaseUrl, config.keycloak.url, config.keycloak.realm, config.keycloak.clientId];
  if (campos.some((valor) => typeof valor !== 'string' || !valor.trim())) {
    throw new Error('La configuración de API y Keycloak está incompleta.');
  }
  if (config.modoDatos !== 'real' && config.modoDatos !== 'simulado') {
    throw new Error('El modo de datos debe ser explícito.');
  }
  if (config.production && config.modoDatos === 'simulado') {
    throw new Error('El modo simulado no está permitido en producción.');
  }
  return config;
}
