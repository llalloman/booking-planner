import { signal } from '@angular/core';
import { HttpResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import Keycloak from 'keycloak-js';
import { KEYCLOAK_EVENT_SIGNAL, KeycloakEvent, KeycloakEventType } from 'keycloak-angular';
import { KEYCLOAK_CONFIG } from './keycloak-config';
import { CurrentUserService, UserProfile } from './current-user.service';
import { SessionService } from './session.service';
import { of, Subject, throwError } from 'rxjs';

describe('SessionService', () => {
  const config = { url: 'http://localhost:8082', realm: 'ejemplo', clientId: 'frontend' };
  let keycloak: jasmine.SpyObj<Keycloak>;
  let events: ReturnType<typeof signal<KeycloakEvent>>;
  let currentUser: jasmine.SpyObj<CurrentUserService>;

  beforeEach(() => {
    events = signal<KeycloakEvent>({ type: KeycloakEventType.KeycloakAngularNotInitialized });
    currentUser = jasmine.createSpyObj<CurrentUserService>('CurrentUserService', ['resolveProfile']);
    currentUser.resolveProfile.and.returnValue(of(new HttpResponse({ body: {
      id: 'usuario-1', version: 0, username: 'ana', email: 'ana@example.test', name: 'Ana Prueba', busy: false,
      identitySubject: 'id-1', audit: { status: true, createdByUser: 'id-1', createdDate: '2026-01-01T00:00:00Z',
        lastModifiedByUser: null, lastModifiedDate: null },
    } })));
    keycloak = jasmine.createSpyObj<Keycloak>('Keycloak', ['init', 'login', 'logout', 'updateToken', 'clearToken']);
    keycloak.init.and.resolveTo(true);
    keycloak.login.and.resolveTo();
    keycloak.logout.and.resolveTo();
    keycloak.clearToken.and.resolveTo();
    Object.assign(keycloak, {
      authenticated: true, clientId: 'frontend',
      tokenParsed: { sub: 'id-1', name: 'Ana Prueba', preferred_username: 'ana', email: 'ana@example.test' },
      realmAccess: { roles: ['usuario'] }, resourceAccess: { frontend: { roles: ['editor'] } },
    });
  });

  function setup(settings = config): SessionService {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: Keycloak, useValue: keycloak },
        { provide: CurrentUserService, useValue: currentUser },
        { provide: KEYCLOAK_CONFIG, useValue: settings }, { provide: KEYCLOAK_EVENT_SIGNAL, useValue: events }],
    });
    return TestBed.inject(SessionService);
  }

  it('rechaza la configuración incompleta antes de llamar a Keycloak', async () => {
    const session = setup({ ...config, realm: '' });
    await session.initialize();
    expect(session.estado()).toBe('configuracion');
    expect(keycloak.init).not.toHaveBeenCalled();
  });

  it('inicializa con PKCE y expone solo identidad y roles', async () => {
    const session = setup();
    await session.initialize();
    expect(keycloak.init).toHaveBeenCalledWith(jasmine.objectContaining({ onLoad: 'check-sso', pkceMethod: 'S256' }));
    expect(session.estado()).toBe('autenticada');
    expect(session.identidad()?.nombre).toBe('Ana Prueba');
    expect(session.identidad()?.roles).toEqual(['editor', 'usuario']);
  });

  it('conserva ruta, parametros y fragmento locales al iniciar sesion', async () => {
    const session = setup();
    keycloak.init.and.resolveTo(false);
    await session.initialize();
    expect(await session.iniciarSesion('/inventario?estado=activo#resultados')).toBeTrue();
    expect(keycloak.login).toHaveBeenCalledWith({
      redirectUri: window.location.origin + '/inventario?estado=activo#resultados',
    });
  });

  it('rechaza la redireccion externa con barras invertidas y registra fallo de login', async () => {
    const session = setup();
    keycloak.init.and.resolveTo(false);
    await session.initialize();
    keycloak.login.and.rejectWith(new Error('login failed'));
    expect(await session.iniciarSesion('/' + String.fromCharCode(92) + 'externo.test')).toBeFalse();
    expect(keycloak.login).toHaveBeenCalledWith({ redirectUri: window.location.origin + '/starter' });
    expect(session.estado()).toBe('error');
  });

  it('limita la redirección de ingreso al origen de la aplicación', async () => {
    const session = setup();
    keycloak.init.and.resolveTo(false);
    await session.initialize();
    await session.iniciarSesion('//ejemplo-invalido.test/ruta');
    expect(keycloak.login).toHaveBeenCalledWith({ redirectUri: window.location.origin + '/starter' });
  });

  it('limpia la identidad local e inicia la salida hacia una ruta pública', async () => {
    const session = setup();
    await session.initialize();
    await session.cerrarSesion();
    expect(session.identidad()).toBeNull();
    expect(session.estado()).toBe('anonima');
    expect(keycloak.logout).toHaveBeenCalledWith({ redirectUri: window.location.origin + '/sesion/cerrada' });
  });

  it('no restaura la sesión si el perfil llega después de cerrar sesión', async () => {
    const profile = new Subject<HttpResponse<UserProfile>>();
    currentUser.resolveProfile.and.returnValue(profile);
    const session = setup();
    const initializing = session.initialize();
    await Promise.resolve();
    expect(currentUser.resolveProfile).toHaveBeenCalled();
    await session.cerrarSesion();
    profile.next(new HttpResponse({ body: {
      id: 'usuario-1', version: 0, username: 'ana', email: 'ana@example.test', name: 'Ana Prueba', busy: false,
      identitySubject: 'id-1', audit: { status: true, createdByUser: 'id-1', createdDate: '2026-01-01T00:00:00Z',
        lastModifiedByUser: null, lastModifiedDate: null },
    } }));
    profile.complete();
    await initializing;
    expect(session.estado()).toBe('anonima');
    expect(session.perfil()).toBeNull();
    expect(session.identidad()).toBeNull();
  });

  it('ignora un fallo tardío de perfil después del cierre externo', async () => {
    const profile = new Subject<HttpResponse<UserProfile>>();
    currentUser.resolveProfile.and.returnValue(profile);
    const session = setup();
    spyOn(TestBed.inject(Router), 'navigateByUrl').and.resolveTo(true);
    TestBed.tick();
    const initializing = session.initialize();
    await Promise.resolve();
    events.set({ type: KeycloakEventType.AuthLogout });
    TestBed.tick();
    profile.error(new Error('fallo tardío'));
    await initializing;
    expect(session.estado()).toBe('anonima');
    expect(session.perfil()).toBeNull();
    expect(session.identidad()).toBeNull();
  });

  it('ignora la inicialización de Keycloak completada después de cerrar sesión', async () => {
    let resolveInit!: (authenticated: boolean) => void;
    keycloak.init.and.returnValue(new Promise<boolean>(resolve => { resolveInit = resolve; }));
    const session = setup();
    const initializing = session.initialize();
    await session.cerrarSesion();
    resolveInit(true);
    await initializing;
    expect(currentUser.resolveProfile).not.toHaveBeenCalled();
    expect(session.estado()).toBe('anonima');
    expect(session.identidad()).toBeNull();
  });

  it('limpia el token e informa el error si falla la salida vigente', async () => {
    const session = setup();
    const router = TestBed.inject(Router);
    spyOn(router, 'navigateByUrl').and.resolveTo(true);
    await session.initialize();
    keycloak.logout.and.rejectWith(new Error('salida fallida'));
    await session.cerrarSesion();
    expect(keycloak.clearToken).toHaveBeenCalledTimes(1);
    expect(session.estado()).toBe('error');
    expect(session.perfil()).toBeNull();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/sesion/error');
  });

  it('no inicia sesión si el reingreso queda desplazado por un cierre', async () => {
    let resolverLimpieza!: () => void;
    keycloak.clearToken.and.returnValue(new Promise<void>(resolve => { resolverLimpieza = resolve; }));
    const session = setup();
    await session.initialize();
    const reingreso = session.reingresar();
    await session.cerrarSesion();
    resolverLimpieza();
    expect(await reingreso).toBeFalse();
    expect(keycloak.login).not.toHaveBeenCalled();
    expect(session.estado()).toBe('anonima');
    expect(session.identidad()).toBeNull();
  });

  it('ignora el fallo tardío de inicio cuando ya se solicitó el cierre', async () => {
    let rechazarIngreso!: (error: Error) => void;
    keycloak.login.and.returnValue(new Promise<void>((_, reject) => { rechazarIngreso = reject; }));
    const session = setup();
    await session.initialize();
    const ingreso = session.reingresar();
    await Promise.resolve();
    expect(keycloak.login).toHaveBeenCalled();
    await session.cerrarSesion();
    rechazarIngreso(new Error('fallo tardío'));
    expect(await ingreso).toBeFalse();
    expect(session.estado()).toBe('anonima');
    expect(session.identidad()).toBeNull();
  });

  it('no altera el reingreso cuando falla una salida anterior', async () => {
    let rejectLogout!: (error: Error) => void;
    keycloak.logout.and.returnValue(new Promise<void>((_, reject) => { rejectLogout = reject; }));
    const session = setup();
    const router = TestBed.inject(Router);
    spyOn(router, 'navigateByUrl').and.resolveTo(true);
    await session.initialize();
    const salida = session.cerrarSesion();
    expect(await session.reingresar()).toBeTrue();
    expect(keycloak.login).toHaveBeenCalled();
    expect(keycloak.clearToken).toHaveBeenCalledTimes(1);
    rejectLogout(new Error('fallo tardío'));
    await salida;
    expect(keycloak.clearToken).toHaveBeenCalledTimes(1);
    expect(session.estado()).toBe('anonima');
    expect(router.navigateByUrl).not.toHaveBeenCalledWith('/sesion/error');
  });

  it('ante fallo de inicialización no autentica al usuario', async () => {
    const session = setup();
    keycloak.init.and.rejectWith(new Error('offline'));
    await session.initialize();
    expect(session.estado()).toBe('error');
    expect(session.identidad()).toBeNull();
  });

  it('rechaza un perfil interno que corresponde a otra identidad', async () => {
    currentUser.resolveProfile.and.returnValue(of(new HttpResponse({ body: {
      id: 'usuario-2', version: 0, username: 'otro', email: 'otro@example.test', name: 'Otro', busy: false,
      identitySubject: 'id-2', audit: { status: true, createdByUser: 'id-2', createdDate: '2026-01-01T00:00:00Z',
        lastModifiedByUser: null, lastModifiedDate: null },
    } })));
    const session = setup();
    await session.initialize();
    expect(session.estado()).toBe('error-perfil');
    expect(session.perfil()).toBeNull();
    expect(session.identidad()).toBeNull();
  });

  it('rechaza un perfil con estado no booleano aunque el texto sea verdadero', async () => {
    currentUser.resolveProfile.and.returnValue(of(new HttpResponse({ body: {
      id: 'usuario-1', version: 0, username: 'ana', email: 'ana@example.test', name: 'Ana Prueba', busy: false,
      identitySubject: 'id-1', audit: { status: 'false', createdByUser: 'id-1', createdDate: '2026-01-01T00:00:00Z',
        lastModifiedByUser: null, lastModifiedDate: null },
    } as unknown as UserProfile })));
    const session = setup();
    await session.initialize();
    expect(session.estado()).toBe('error-perfil');
    expect(session.perfil()).toBeNull();
    expect(session.identidad()).toBeNull();
  });

  it('rechaza un perfil cuyo identificador no es texto', async () => {
    currentUser.resolveProfile.and.returnValue(of(new HttpResponse({ body: {
      id: { valor: 'usuario-1' }, version: 0, username: 'ana', email: 'ana@example.test', name: 'Ana Prueba', busy: false,
      identitySubject: 'id-1', audit: { status: true, createdByUser: 'id-1', createdDate: '2026-01-01T00:00:00Z',
        lastModifiedByUser: null, lastModifiedDate: null },
    } as unknown as UserProfile })));
    const session = setup();
    await session.initialize();
    expect(session.estado()).toBe('error-perfil');
    expect(session.perfil()).toBeNull();
  });

  it('rechaza un perfil recibido después de cambiar el sujeto del token', async () => {
    const profile = new Subject<HttpResponse<UserProfile>>();
    currentUser.resolveProfile.and.returnValue(profile);
    const session = setup();
    const initializing = session.initialize();
    await Promise.resolve();
    Object.assign(keycloak, { tokenParsed: { sub: 'id-2' } });
    profile.next(new HttpResponse({ body: {
      id: 'usuario-1', version: 0, username: 'ana', email: 'ana@example.test', name: 'Ana Prueba', busy: false,
      identitySubject: 'id-1', audit: { status: true, createdByUser: 'id-1', createdDate: '2026-01-01T00:00:00Z',
        lastModifiedByUser: null, lastModifiedDate: null },
    } }));
    profile.complete();
    await initializing;
    expect(session.estado()).toBe('error-perfil');
    expect(session.perfil()).toBeNull();
    expect(session.identidad()).toBeNull();
  });

  it('rechaza el perfil si el token de acceso no tiene sujeto', async () => {
    Object.assign(keycloak, { tokenParsed: {} });
    const session = setup();
    await session.initialize();
    expect(session.estado()).toBe('error-perfil');
    expect(session.perfil()).toBeNull();
    expect(session.identidad()).toBeNull();
  });

  it('no autentica si no puede resolver el perfil interno', async () => {
    currentUser.resolveProfile.and.returnValue(throwError(() => new Error('servicio no disponible')));
    const session = setup();
    await session.initialize();
    expect(session.estado()).toBe('error-perfil');
    expect(session.identidad()).toBeNull();
    expect(session.perfil()).toBeNull();
  });

  it('conserva el perfil cuando la renovación mantiene el sujeto', async () => {
    const session = setup();
    keycloak.updateToken.and.resolveTo(true);
    await session.initialize();
    TestBed.tick();
    events.set({ type: KeycloakEventType.TokenExpired });
    TestBed.tick();
    await new Promise<void>(resolve => setTimeout(resolve, 0));
    expect(session.estado()).toBe('autenticada');
    expect(session.perfil()?.identitySubject).toBe('id-1');
    expect(session.identidad()?.identificador).toBe('id-1');
    expect(keycloak.clearToken).not.toHaveBeenCalled();
  });

  it('rechaza una identidad cuyo token de identidad pertenece a otro sujeto', async () => {
    Object.assign(keycloak, { idTokenParsed: { sub: 'id-2', name: 'Otra persona' } });
    const session = setup();
    await session.initialize();
    expect(session.estado()).toBe('error-perfil');
    expect(session.perfil()).toBeNull();
    expect(session.identidad()).toBeNull();
  });

  it('cierra la sesión si el token de identidad cambia de sujeto al renovar', async () => {
    Object.assign(keycloak, { idTokenParsed: { sub: 'id-1' } });
    const session = setup();
    const router = TestBed.inject(Router);
    spyOn(router, 'navigateByUrl').and.resolveTo(true);
    await session.initialize();
    keycloak.updateToken.and.callFake(async () => {
      Object.assign(keycloak, { idTokenParsed: { sub: 'id-2' } });
      return true;
    });
    TestBed.tick();
    events.set({ type: KeycloakEventType.TokenExpired });
    TestBed.tick();
    await new Promise<void>(resolve => setTimeout(resolve, 0));
    expect(session.estado()).toBe('error');
    expect(session.perfil()).toBeNull();
    expect(session.identidad()).toBeNull();
    expect(keycloak.clearToken).toHaveBeenCalled();
  });

  it('retira el perfil si la renovación ya no mantiene la autenticación', async () => {
    const session = setup();
    await session.initialize();
    keycloak.updateToken.and.callFake(async () => {
      Object.assign(keycloak, { authenticated: false });
      return false;
    });
    TestBed.tick();
    events.set({ type: KeycloakEventType.TokenExpired });
    TestBed.tick();
    await new Promise<void>(resolve => setTimeout(resolve, 0));
    expect(session.estado()).toBe('anonima');
    expect(session.perfil()).toBeNull();
    expect(session.identidad()).toBeNull();
  });

  it('cierra la sesión si la renovación cambia el sujeto del perfil', async () => {
    const session = setup();
    const router = TestBed.inject(Router);
    spyOn(router, 'navigateByUrl').and.resolveTo(true);
    await session.initialize();
    keycloak.updateToken.and.callFake(async () => {
      Object.assign(keycloak, { tokenParsed: { sub: 'id-2' } });
      return true;
    });
    TestBed.tick();
    events.set({ type: KeycloakEventType.TokenExpired });
    TestBed.tick();
    await new Promise<void>(resolve => setTimeout(resolve, 0));
    expect(session.estado()).toBe('error');
    expect(session.perfil()).toBeNull();
    expect(session.identidad()).toBeNull();
    expect(keycloak.clearToken).toHaveBeenCalled();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/sesion/error');
  });

  it('ignora el fallo de una renovación que termina después del cierre', async () => {
    let rejectRefresh!: (error: Error) => void;
    keycloak.updateToken.and.returnValue(new Promise<boolean>((_, reject) => { rejectRefresh = reject; }));
    const session = setup();
    const router = TestBed.inject(Router);
    spyOn(router, 'navigateByUrl').and.resolveTo(true);
    await session.initialize();
    TestBed.tick();
    events.set({ type: KeycloakEventType.TokenExpired });
    TestBed.tick();
    expect(keycloak.updateToken).toHaveBeenCalled();
    await session.cerrarSesion();
    rejectRefresh(new Error('fallo tardío'));
    await new Promise<void>(resolve => setTimeout(resolve, 0));
    expect(session.estado()).toBe('anonima');
    expect(session.identidad()).toBeNull();
    expect(router.navigateByUrl).not.toHaveBeenCalledWith('/sesion/error');
  });

  it('limpia el estado y muestra error si falla la renovación', async () => {
    const session = setup();
    const router = TestBed.inject(Router);
    spyOn(router, 'navigateByUrl').and.resolveTo(true);
    keycloak.updateToken.and.rejectWith(new Error('expirada'));
    await session.initialize();
    TestBed.tick();
    events.set({ type: KeycloakEventType.TokenExpired });
    TestBed.tick();
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    expect(keycloak.updateToken).toHaveBeenCalledWith(30);
    expect(keycloak.clearToken).toHaveBeenCalled();
    expect(session.identidad()).toBeNull();
    expect(session.estado()).toBe('error');
    expect(router.navigateByUrl).toHaveBeenCalledWith('/sesion/error');
  });
});
