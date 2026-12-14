import { inject } from '@angular/core';
import { CanActivateChildFn, Router } from '@angular/router';
import { SessionService } from './session.service';

export const authGuard: CanActivateChildFn = async (_route, state) => {
  const session = inject(SessionService);
  const router = inject(Router);
  if (session.estado() === 'autenticada') {
    return true;
  }
  if (session.estado() === 'configuracion' || session.estado() === 'error' || session.estado() === 'error-perfil') {
    return router.parseUrl('/sesion/error');
  }
  const started = await session.iniciarSesion(state.url);
  return started ? false : router.parseUrl('/sesion/error');
};
