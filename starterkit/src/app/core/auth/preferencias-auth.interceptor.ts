import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import Keycloak from 'keycloak-js';
import { catchError, from, map, switchMap, throwError } from 'rxjs';
import { profileUrl } from './current-user.service';
import { preferenciasUrl } from 'src/app/pages/perfil/preferencias.service';

export const preferenciasAuthInterceptor: HttpInterceptorFn = (request, next) => {
  const allowed = preferenciasUrl();
  const profile = profileUrl();
  if ((!allowed && !profile)) { return next(request); }
  let requested: string;
  try { requested = new URL(request.url, window.location.origin).href; }
  catch { return next(request); }
  if (!((requested === allowed && ['GET', 'PUT'].includes(request.method))
      || (requested === profile && request.method === 'POST'))) { return next(request); }

  const keycloak = inject(Keycloak);
  const subject = keycloak.tokenParsed?.sub;
  if (!keycloak.authenticated || !subject) { return throwError(() => new Error('Sesión no disponible')); }
  const sameSession = () => keycloak.authenticated && keycloak.tokenParsed?.sub === subject;
  return from(keycloak.updateToken(30)).pipe(
    switchMap(() => sameSession() && keycloak.token
      ? next(request.clone({ setHeaders: { Authorization: 'Bearer ' + keycloak.token } })).pipe(
        map(event => {
          if (!sameSession()) { throw new Error('Sesión no disponible'); }
          return event;
        }),
        catchError(error => throwError(() => sameSession() ? error : new Error('Sesión no disponible'))),
      )
      : throwError(() => new Error('Sesión no disponible'))),
  );
};
