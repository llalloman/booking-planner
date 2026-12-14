import { InjectionToken } from '@angular/core';

export interface ConfiguracionKeycloak {
  readonly url: string;
  readonly realm: string;
  readonly clientId: string;
}

export const KEYCLOAK_CONFIG = new InjectionToken<ConfiguracionKeycloak>('KEYCLOAK_CONFIG');
