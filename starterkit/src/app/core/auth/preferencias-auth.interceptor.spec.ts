import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import Keycloak from 'keycloak-js';
import { environment } from 'src/environments/environment';
import { preferenciasAuthInterceptor } from './preferencias-auth.interceptor';

describe('preferenciasAuthInterceptor', () => {
  const testEnvironment: { apiBaseUrl: string } = environment;
  const previousUrl = testEnvironment.apiBaseUrl;
  const keycloak = { authenticated: true, token: 'token-test', tokenParsed: { sub: 'usuario-a' }, updateToken: jasmine.createSpy('updateToken').and.resolveTo(true) };
  let http: HttpClient;
  let backend: HttpTestingController;

  beforeEach(() => {
    testEnvironment.apiBaseUrl = 'http://localhost:8080/bkpServices';
    keycloak.authenticated = true;
    keycloak.token = 'token-test';
    keycloak.tokenParsed = { sub: 'usuario-a' };
    keycloak.updateToken.calls.reset();
    keycloak.updateToken.and.resolveTo(true);
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([preferenciasAuthInterceptor])),
        provideHttpClientTesting(),
        { provide: Keycloak, useValue: keycloak },
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
  });

  afterEach(() => { backend.verify(); testEnvironment.apiBaseUrl = previousUrl; });

  it('renueva y envía el token exclusivamente al endpoint de preferencias', async () => {
    const response = new Promise<void>((resolve) => {
      http.get('http://localhost:8080/bkpServices/api/v1/me/preferences').subscribe(() => resolve());
    });
    await Promise.resolve();
    const req = backend.expectOne('http://localhost:8080/bkpServices/api/v1/me/preferences');
    expect(req.request.headers.get('Authorization')).toBe('Bearer token-test');
    expect(keycloak.updateToken).toHaveBeenCalledWith(30);
    req.flush({});
    await response;
  });

  it('adjunta el token al actualizar preferencias y resolver el perfil', async () => {
    for (const [method, url] of [
      ['PUT', 'http://localhost:8080/bkpServices/api/v1/me/preferences'],
      ['POST', 'http://localhost:8080/bkpServices/api/v1/me/profile'],
    ] as const) {
      const response = new Promise<void>((resolve, reject) => {
        http.request(method, url, { body: {} }).subscribe({ next: () => resolve(), error: reject });
      });
      await Promise.resolve();
      const request = backend.expectOne(url);
      expect(request.request.method).toBe(method);
      expect(request.request.headers.get('Authorization')).toBe('Bearer token-test');
      request.flush({});
      await response;
    }
    expect(keycloak.updateToken).toHaveBeenCalledTimes(2);
  });

  it('no adjunta el token a terceros ni rutas o metodos parecidos', () => {
    const urls = [
      'https://tercero.example/bkpServices/api/v1/me/preferences',
      'http://localhost.ejemplo.test:8080/bkpServices/api/v1/me/preferences',
      'http://localhost:8080/bkpServices/api/v1/me/preferences-extra',
    ];
    for (const url of urls) {
      http.get(url).subscribe();
      const request = backend.expectOne(url);
      expect(request.request.headers.has('Authorization')).toBeFalse();
      request.flush({});
    }
    const profile = 'http://localhost:8080/bkpServices/api/v1/me/profile';
    http.get(profile).subscribe();
    const request = backend.expectOne(profile);
    expect(request.request.headers.has('Authorization')).toBeFalse();
    request.flush({});
    expect(keycloak.updateToken).not.toHaveBeenCalled();
  });

  it('no envía una operación iniciada con otra identidad tras renovar', async () => {
    let resolverRenovacion!: (refreshed: boolean) => void;
    keycloak.updateToken.and.returnValue(new Promise<boolean>(resolve => { resolverRenovacion = resolve; }));
    const url = 'http://localhost:8080/bkpServices/api/v1/me/preferences';
    let failed = false;
    http.put(url, {}).subscribe({ error: () => { failed = true; } });
    keycloak.tokenParsed = { sub: 'usuario-b' };
    keycloak.token = 'token-otro-usuario';
    resolverRenovacion(true);
    await Promise.resolve();
    expect(failed).toBeTrue();
    backend.expectNone(url);
  });

  it('rechaza respuestas recibidas después de cambiar de identidad', async () => {
    for (const [method, url] of [
      ['GET', 'http://localhost:8080/bkpServices/api/v1/me/preferences'],
      ['PUT', 'http://localhost:8080/bkpServices/api/v1/me/preferences'],
      ['POST', 'http://localhost:8080/bkpServices/api/v1/me/profile'],
    ] as const) {
      keycloak.tokenParsed = { sub: 'usuario-a' };
      let received = false;
      let failed = false;
      http.request(method, url, { body: {} }).subscribe({
        next: () => { received = true; },
        error: () => { failed = true; },
      });
      await Promise.resolve();
      const request = backend.expectOne(url);
      keycloak.tokenParsed = { sub: 'usuario-b' };
      request.flush({ datos: 'usuario-a' });
      expect(received).toBeFalse();
      expect(failed).toBeTrue();
    }
  });

  it('oculta errores de una respuesta perteneciente a otra identidad', async () => {
    const url = 'http://localhost:8080/bkpServices/api/v1/me/preferences';
    let failure: unknown;
    http.get(url).subscribe({ error: error => { failure = error; } });
    await Promise.resolve();
    const request = backend.expectOne(url);
    keycloak.tokenParsed = { sub: 'usuario-b' };
    request.flush({ detalle: 'usuario-a' }, { status: 403, statusText: 'Forbidden' });
    expect(failure).toEqual(new Error('Sesión no disponible'));
  });

  it('rechaza la petición si el token no identifica al usuario', () => {
    keycloak.tokenParsed = { sub: '' };
    const url = 'http://localhost:8080/bkpServices/api/v1/me/preferences';
    let failed = false;
    http.get(url).subscribe({ error: () => { failed = true; } });
    expect(failed).toBeTrue();
    expect(keycloak.updateToken).not.toHaveBeenCalled();
    backend.expectNone(url);
  });

  it('no envia la peticion cuando falla la renovacion', async () => {
    keycloak.updateToken.and.rejectWith(new Error('refresh failed'));
    const url = 'http://localhost:8080/bkpServices/api/v1/me/preferences';
    const failure = new Promise<unknown>(resolve => http.get(url).subscribe({ error: resolve }));
    expect(await failure).toEqual(jasmine.any(Error));
    backend.expectNone(url);
  });

  it('no envia la peticion si la renovacion no entrega token', async () => {
    keycloak.token = '';
    const url = 'http://localhost:8080/bkpServices/api/v1/me/preferences';
    const failure = new Promise<unknown>(resolve => http.get(url).subscribe({ error: resolve }));
    expect(await failure).toEqual(jasmine.any(Error));
    backend.expectNone(url);
  });

  it('no envía el token a otros destinos', () => {
    http.get('http://localhost:8080/bkpServices/api/v1/other').subscribe();
    const req = backend.expectOne('http://localhost:8080/bkpServices/api/v1/other');
    expect(req.request.headers.has('Authorization')).toBeFalse();
    expect(keycloak.updateToken).not.toHaveBeenCalled();
    req.flush({});
  });

  it('no envía la petición si no hay sesión', () => {
    keycloak.authenticated = false;
    let failed = false;
    http.get('http://localhost:8080/bkpServices/api/v1/me/preferences').subscribe({ error: () => { failed = true; } });
    expect(failed).toBeTrue();
    backend.expectNone('http://localhost:8080/bkpServices/api/v1/me/preferences');
  });
});


