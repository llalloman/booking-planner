import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';

export interface Preferencias {
  readonly commercialNotifications: boolean;
  readonly dailySummary: boolean;
  readonly inventoryAlerts: boolean;
  readonly version: number | null;
}

export const PREFERENCIAS_INICIALES: Preferencias = {
  commercialNotifications: false, dailySummary: false, inventoryAlerts: false, version: null,
};

export function preferenciasUrl(): string | null {
  const base = environment.apiBaseUrl.trim();
  if (!base) { return null; }
  try {
    const url = new URL(base);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
      return null;
    }
    return url.href.replace(/\/+$/, '') + '/api/v1/me/preferences';
  } catch {
    return null;
  }
}

export const MAX_VERSION_ENTERO_JAVA = 2_147_483_647;

function validarRespuesta(value: unknown): Preferencias {
  if (typeof value !== 'object' || value === null) { throw new Error('Respuesta inválida'); }
  const data = value as Record<string, unknown>;
  if (typeof data['commercialNotifications'] !== 'boolean'
      || typeof data['dailySummary'] !== 'boolean'
      || typeof data['inventoryAlerts'] !== 'boolean'
      || (data['version'] !== null && (!Number.isInteger(data['version']) || (data['version'] as number) < 0
        || (data['version'] as number) > MAX_VERSION_ENTERO_JAVA))) {
    throw new Error('Respuesta inválida');
  }
  return {
    commercialNotifications: data['commercialNotifications'],
    dailySummary: data['dailySummary'],
    inventoryAlerts: data['inventoryAlerts'],
    version: data['version'] as number | null,
  };
}

@Injectable({ providedIn: 'root' })
export class PreferenciasService {
  private readonly http = inject(HttpClient);

  cargar(): Observable<Preferencias> {
    const url = preferenciasUrl();
    return url ? this.http.get<unknown>(url).pipe(map(validarRespuesta)) : throwError(() => new Error('API no configurada'));
  }

  guardar(preferencias: Preferencias): Observable<Preferencias> {
    const url = preferenciasUrl();
    return url ? this.http.put<unknown>(url, preferencias).pipe(map(validarRespuesta)) : throwError(() => new Error('API no configurada'));
  }
}
