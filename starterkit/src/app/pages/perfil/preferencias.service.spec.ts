import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from 'src/environments/environment';
import { Preferencias, PreferenciasService } from './preferencias.service';

describe('PreferenciasService: contrato de versión', () => {
  const config: { apiBaseUrl: string } = environment;
  const original = config.apiBaseUrl;
  const url = 'http://localhost:8080/bkpServices/api/v1/me/preferences';
  let servicio: PreferenciasService;
  let http: HttpTestingController;

  beforeEach(() => {
    config.apiBaseUrl = 'http://localhost:8080/bkpServices';
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    servicio = TestBed.inject(PreferenciasService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => { http.verify(); config.apiBaseUrl = original; });

  for (const version of [null, 0, 2147483647]) {
    it(`acepta la versión representable ${version}`, () => {
      const body = { commercialNotifications: true, dailySummary: false, inventoryAlerts: false, version };
      let result: Preferencias | undefined;
      servicio.cargar().subscribe(value => { result = value; });
      http.expectOne(url).flush(body);
      expect(result).toEqual(body);
    });
  }

  it('rechaza una respuesta de guardado con versión no representable', () => {
    const submitted = { commercialNotifications: true, dailySummary: false, inventoryAlerts: false, version: 2 };
    let error: unknown;
    servicio.guardar(submitted).subscribe({ error: value => { error = value; } });
    const request = http.expectOne(url);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual(submitted);
    request.flush({ ...submitted, version: 2147483648 });
    expect(error).toEqual(jasmine.any(Error));
  });

  for (const version of [2147483648, Number.MAX_SAFE_INTEGER, -1, 1.5]) {
    it(`rechaza la versión fuera del contrato ${version}`, () => {
      let error: unknown;
      servicio.cargar().subscribe({ error: value => { error = value; } });
      http.expectOne(url).flush({ commercialNotifications: true, dailySummary: false, inventoryAlerts: false, version });
      expect(error).toEqual(jasmine.any(Error));
    });
  }
});
