import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { authGuard } from './auth.guard';
import { SessionService } from './session.service';

describe('authGuard', () => {
  const route = {} as ActivatedRouteSnapshot;
  const state = { url: '/perfil' } as RouterStateSnapshot;

  it('permite entrar a una sesión autenticada', async () => {
    const session = { estado: signal('autenticada') };
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: SessionService, useValue: session }] });
    expect(await TestBed.runInInjectionContext(() => authGuard(route, state))).toBeTrue();
  });

  it('solicita acceso preservando la ruta solicitada', async () => {
    const session = { estado: signal('anonima'), iniciarSesion: jasmine.createSpy('login').and.resolveTo(true) };
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: SessionService, useValue: session }] });
    expect(await TestBed.runInInjectionContext(() => authGuard(route, state))).toBeFalse();
    expect(session.iniciarSesion).toHaveBeenCalledWith('/perfil');
  });

  it('muestra la página pública ante una configuración incompleta', async () => {
    const session = { estado: signal('configuracion') };
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: SessionService, useValue: session }] });
    const result = await TestBed.runInInjectionContext(() => authGuard(route, state));
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/sesion/error');
  });
  it('preserva parametros de retorno en la ruta protegida', async () => {
    const session = { estado: signal('anonima'), iniciarSesion: jasmine.createSpy('login').and.resolveTo(true) };
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: SessionService, useValue: session }] });
    const requested = { url: '/inventario?estado=activo#resultados' } as RouterStateSnapshot;
    expect(await TestBed.runInInjectionContext(() => authGuard(route, requested))).toBeFalse();
    expect(session.iniciarSesion).toHaveBeenCalledWith(requested.url);
  });

  it('redirige a error si no puede iniciarse la sesion', async () => {
    const session = { estado: signal('anonima'), iniciarSesion: jasmine.createSpy('login').and.resolveTo(false) };
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: SessionService, useValue: session }] });
    const result = await TestBed.runInInjectionContext(() => authGuard(route, state));
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/sesion/error');
  });

  it('no inicia login ante error al resolver el perfil', async () => {
    const session = { estado: signal('error-perfil'), iniciarSesion: jasmine.createSpy('login') };
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: SessionService, useValue: session }] });
    const result = await TestBed.runInInjectionContext(() => authGuard(route, state));
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/sesion/error');
    expect(session.iniciarSesion).not.toHaveBeenCalled();
  });

});
