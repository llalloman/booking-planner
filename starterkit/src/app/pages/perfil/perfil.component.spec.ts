import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { MatSlideToggleHarness } from '@angular/material/slide-toggle/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { importProvidersFrom, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { of, Subject, throwError } from 'rxjs';
import { TablerIconsModule } from 'angular-tabler-icons';
import * as TablerIcons from 'angular-tabler-icons/icons';
import { SessionService } from 'src/app/core/auth/session.service';
import { PerfilComponent } from './perfil.component';
import { PreferenciasService, PREFERENCIAS_INICIALES } from './preferencias.service';

describe('PerfilComponent', () => {
  const session = {
    identidad: signal({ nombre: 'Ana Prueba', usuario: 'ana', correo: 'ana@example.test', identificador: 'id-1', iniciales: 'AP', roles: ['editor'] }),
    cerrarSesion: jasmine.createSpy('cerrarSesion').and.resolveTo(),
    abrirCuenta: jasmine.createSpy('abrirCuenta').and.returnValue(true),
  };
  let preferencias: jasmine.SpyObj<PreferenciasService>;

  beforeEach(async () => {
    session.identidad.set({ nombre: 'Ana Prueba', usuario: 'ana', correo: 'ana@example.test', identificador: 'id-1', iniciales: 'AP', roles: ['editor'] });
    preferencias = jasmine.createSpyObj<PreferenciasService>('PreferenciasService', ['cargar', 'guardar']);
    preferencias.cargar.and.returnValue(of({ ...PREFERENCIAS_INICIALES }));
    await TestBed.configureTestingModule({
      imports: [PerfilComponent],
      providers: [provideRouter([]), provideNoopAnimations(), importProvidersFrom(TablerIconsModule.pick(TablerIcons)),
        { provide: SessionService, useValue: session },
        { provide: PreferenciasService, useValue: preferencias }],
    }).compileComponents();
  });

  it('bloquea el borrador anterior cuando cambia el usuario antes de guardar', async () => {
    const fixture = TestBed.createComponent(PerfilComponent);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const component = fixture.componentInstance;
    component.cambiar('dailySummary', true);
    session.identidad.set({ ...session.identidad(), identificador: 'id-2' });
    component.guardar();
    await fixture.whenStable();
    expect(preferencias.guardar).not.toHaveBeenCalled();
    expect(component.estado()).toBe('sesion');
    expect(component.valores()).toEqual(PREFERENCIAS_INICIALES);
  });

  it('descarta la carga anterior si cambia la identidad antes de recibirla', async () => {
    const respuesta = new Subject<typeof PREFERENCIAS_INICIALES>();
    preferencias.cargar.and.returnValue(respuesta);
    const fixture = TestBed.createComponent(PerfilComponent);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    session.identidad.set({ ...session.identidad(), identificador: 'id-2' });
    respuesta.next({ ...PREFERENCIAS_INICIALES, dailySummary: true, version: 3 });
    respuesta.complete();
    await fixture.whenStable();
    expect(fixture.componentInstance.estado()).toBe('sesion');
    expect(fixture.componentInstance.valores()).toEqual(PREFERENCIAS_INICIALES);
  });

  it('advierte que un guardado en curso puede haber sido aplicado si cambia la identidad', async () => {
    const fixture = TestBed.createComponent(PerfilComponent);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const respuesta = new Subject<typeof PREFERENCIAS_INICIALES>();
    preferencias.guardar.and.returnValue(respuesta);
    const component = fixture.componentInstance;
    component.cambiar('dailySummary', true);
    component.guardar();
    session.identidad.set({ ...session.identidad(), identificador: 'id-2' });
    respuesta.next({ ...PREFERENCIAS_INICIALES, dailySummary: true, version: 1 });
    respuesta.complete();
    await fixture.whenStable();
    expect(component.estado()).toBe('sesion');
    expect(component.valores()).toEqual(PREFERENCIAS_INICIALES);
    expect(component.mensaje()).toContain('No fue posible confirmar');
  });

  it('mantiene la advertencia si cambia la identidad durante la recarga de un guardado incierto', async () => {
    const fixture = TestBed.createComponent(PerfilComponent);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const component = fixture.componentInstance;
    component.cambiar('dailySummary', true);
    preferencias.guardar.and.returnValue(throwError(() => new Error('sin conexión')));
    component.guardar();
    const respuesta = new Subject<typeof PREFERENCIAS_INICIALES>();
    preferencias.cargar.and.returnValue(respuesta);
    component.cargar();
    session.identidad.set({ ...session.identidad(), identificador: 'id-2' });
    respuesta.next({ ...PREFERENCIAS_INICIALES });
    respuesta.complete();
    await fixture.whenStable();
    expect(component.estado()).toBe('sesion');
    expect(component.mensaje()).toContain('No fue posible confirmar');
  });

  it('muestra la identidad y permite cerrar sesión', async () => {
    const fixture = TestBed.createComponent(PerfilComponent);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    expect(element.textContent).toContain('Ana Prueba');
    expect(element.textContent).toContain('editor');
    expect(element.querySelectorAll('.preferencia').length).toBe(3);
    element.querySelector<HTMLButtonElement>('button.cerrar')?.click();
    expect(session.cerrarSesion).toHaveBeenCalled();
  });

  it('solo guarda cambios explícitos y actualiza la versión', () => {
    const fixture = TestBed.createComponent(PerfilComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.guardar();
    expect(preferencias.guardar).not.toHaveBeenCalled();
    component.cambiar('dailySummary', true);
    preferencias.guardar.and.returnValue(of({ ...PREFERENCIAS_INICIALES, dailySummary: true, version: 0 }));
    component.guardar();
    expect(preferencias.guardar).toHaveBeenCalledWith({ ...PREFERENCIAS_INICIALES, dailySummary: true });
    expect(component.valores().version).toBe(0);
    expect(component.cambios()).toBeFalse();
  });

  it('conserva los cambios si el guardado falla', () => {
    const fixture = TestBed.createComponent(PerfilComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.cambiar('inventoryAlerts', true);
    preferencias.guardar.and.returnValue(throwError(() => new Error('sin conexión')));
    component.guardar();
    expect(component.estado()).toBe('indeterminado');
    expect(component.valores().inventoryAlerts).toBeTrue();
    expect(component.cambios()).toBeTrue();
    expect(component.mensaje()).toContain('No fue posible confirmar');
    component.guardar();
    expect(preferencias.guardar).toHaveBeenCalledTimes(1);
  });

  it('permite recargar el resultado incierto antes de un nuevo guardado', async () => {
    const fixture = TestBed.createComponent(PerfilComponent);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const component = fixture.componentInstance;
    component.cambiar('dailySummary', true);
    preferencias.guardar.and.returnValue(throwError(() => new HttpErrorResponse({ status: 0 })));
    component.guardar();
    await fixture.whenStable();
    expect(component.estado()).toBe('indeterminado');
    const guardar: HTMLButtonElement = fixture.nativeElement.querySelector('button.perfil__guardar');
    expect(guardar.disabled).toBeTrue();
    const recargar: HTMLButtonElement = fixture.nativeElement.querySelector('button.preferencias__recargar');
    expect(recargar).not.toBeNull();
    expect(fixture.nativeElement.textContent).toContain('El resultado del guardado no está confirmado');
    preferencias.cargar.and.returnValue(of({ ...PREFERENCIAS_INICIALES, dailySummary: true, version: 4 }));
    recargar.click();
    await fixture.whenStable();
    expect(component.estado()).toBe('listo');
    expect(component.valores().version).toBe(4);
    expect(component.cambios()).toBeFalse();
  });

  it('mantiene el resultado indeterminado y el borrador si falla la recarga', () => {
    const fixture = TestBed.createComponent(PerfilComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.cambiar('dailySummary', true);
    preferencias.guardar.and.returnValue(throwError(() => new HttpErrorResponse({ status: 0 })));
    component.guardar();
    preferencias.cargar.and.returnValue(throwError(() => new HttpErrorResponse({ status: 0 })));
    component.cargar();
    expect(component.estado()).toBe('indeterminado');
    expect(component.valores().dailySummary).toBeTrue();
    expect(component.mensaje()).toContain('No fue posible confirmar');
    component.guardar();
    expect(preferencias.guardar).toHaveBeenCalledTimes(1);
  });

  for (const [status, estado] of [[401, 'sesion'], [403, 'denegado']] as const) {
  it(`no afirma que el guardado falló si la recarga posterior recibe ${status}`, () => {
    const fixture = TestBed.createComponent(PerfilComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.cambiar('dailySummary', true);
    preferencias.guardar.and.returnValue(throwError(() => new HttpErrorResponse({ status: 0 })));
    component.guardar();
    preferencias.cargar.and.returnValue(throwError(() => new HttpErrorResponse({ status })));
    component.cargar();
    expect(component.estado()).toBe(estado);
    expect(component.valores().dailySummary).toBeTrue();
    expect(component.mensaje()).toContain('No fue posible confirmar');
    expect(component.mensaje()).not.toContain('no se han guardado');
  });
  }

  it('detecta conflictos y exige recargar antes de guardar', () => {
    const fixture = TestBed.createComponent(PerfilComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.cambiar('commercialNotifications', true);
    preferencias.guardar.and.returnValue(throwError(() => new HttpErrorResponse({ status: 409 })));
    component.guardar();
    expect(component.estado()).toBe('conflicto');
    component.guardar();
    expect(preferencias.guardar).toHaveBeenCalledTimes(1);
    component.cargar();
    expect(component.estado()).toBe('listo');
    expect(component.cambios()).toBeFalse();
  });

  it('indica que se requiere soporte si la versión agotada no permite guardar', () => {
    preferencias.cargar.and.returnValue(of({ ...PREFERENCIAS_INICIALES, version: 2147483647 }));
    const fixture = TestBed.createComponent(PerfilComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.cambiar('dailySummary', true);
    preferencias.guardar.and.returnValue(throwError(() => new HttpErrorResponse({ status: 409 })));
    component.guardar();
    expect(component.estado()).toBe('conflicto');
    expect(component.mensaje()).toContain('soporte');
    expect(component.valores().dailySummary).toBeTrue();
  });

  it('evita recargas simultáneas y permite volver a cargar al finalizar', () => {
    const respuesta = new Subject<typeof PREFERENCIAS_INICIALES>();
    preferencias.cargar.and.returnValue(respuesta);
    const fixture = TestBed.createComponent(PerfilComponent);
    fixture.detectChanges();
    fixture.componentInstance.cargar();
    expect(preferencias.cargar).toHaveBeenCalledTimes(1);
    respuesta.next({ ...PREFERENCIAS_INICIALES });
    respuesta.complete();
    fixture.componentInstance.cargar();
    expect(preferencias.cargar).toHaveBeenCalledTimes(2);
  });

  it('no inicia una recarga mientras se guardan preferencias', () => {
    const fixture = TestBed.createComponent(PerfilComponent);
    fixture.detectChanges();
    const respuesta = new Subject<typeof PREFERENCIAS_INICIALES>();
    preferencias.guardar.and.returnValue(respuesta);
    fixture.componentInstance.cambiar('dailySummary', true);
    fixture.componentInstance.guardar();
    fixture.componentInstance.cargar();
    expect(preferencias.cargar).toHaveBeenCalledTimes(1);
    expect(fixture.componentInstance.estado()).toBe('guardando');
    respuesta.next({ ...PREFERENCIAS_INICIALES, dailySummary: true, version: 1 });
    respuesta.complete();
    expect(fixture.componentInstance.valores().dailySummary).toBeTrue();
  });

  it('advierte que recargar tras un conflicto reemplaza el borrador', () => {
    const fixture = TestBed.createComponent(PerfilComponent);
    fixture.detectChanges();
    fixture.componentInstance.cambiar('dailySummary', true);
    preferencias.guardar.and.returnValue(throwError(() => new HttpErrorResponse({ status: 409 })));
    fixture.componentInstance.guardar();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Al recargar se reemplazarán');
  });

  it('permite preparar cambios sin conexión y los conserva si falla el reintento', async () => {
    preferencias.cargar.and.returnValue(throwError(() => new Error('sin conexión')));
    const fixture = TestBed.createComponent(PerfilComponent);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const toggle = (await loader.getAllHarnesses(MatSlideToggleHarness))[1];
    expect(await toggle.isDisabled()).toBeFalse();
    await toggle.toggle();
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button.perfil__guardar') as HTMLButtonElement;
    expect(button.disabled).toBeFalse();
    button.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.estado()).toBe('error');
    expect(await toggle.isChecked()).toBeTrue();
    expect(fixture.nativeElement.textContent).toContain('todavía no se han guardado');
    expect(preferencias.guardar).not.toHaveBeenCalled();
  });

  it('recupera la versión y guarda el borrador cuando vuelve el servicio', () => {
    preferencias.cargar.and.returnValue(throwError(() => new Error('sin conexión')));
    const fixture = TestBed.createComponent(PerfilComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.cambiar('dailySummary', true);
    const actual = { ...PREFERENCIAS_INICIALES, inventoryAlerts: true, version: 2 };
    preferencias.cargar.and.returnValue(of(actual));
    preferencias.guardar.and.returnValue(of({ ...actual, dailySummary: true, version: 3 }));
    component.guardar();
    expect(preferencias.guardar).toHaveBeenCalledWith({ ...actual, dailySummary: true });
    expect(component.valores().version).toBe(3);
    expect(component.cambios()).toBeFalse();
  });
  for (const [status, expected, message] of [
    [401, 'sesion', 'iniciar sesi\u00f3n'],
    [403, 'denegado', 'No tienes permiso'],
  ] as const) {
    it(`distingue ${status} al cargar preferencias y bloquea la edicion`, async () => {
      preferencias.cargar.and.returnValue(throwError(() => new HttpErrorResponse({ status })));
      const fixture = TestBed.createComponent(PerfilComponent);
      fixture.autoDetectChanges();
      await fixture.whenStable();
      expect(fixture.componentInstance.estado()).toBe(expected);
      expect(fixture.nativeElement.textContent).toContain(message);
      const toggles = await TestbedHarnessEnvironment.loader(fixture).getAllHarnesses(MatSlideToggleHarness);
      expect(await toggles[0].isDisabled()).toBeTrue();
      fixture.componentInstance.cambiar('dailySummary', true);
      fixture.componentInstance.guardar();
      expect(preferencias.guardar).not.toHaveBeenCalled();
    });

    it(`conserva cambios y bloquea reenvio ante ${status} al guardar`, async () => {
      const fixture = TestBed.createComponent(PerfilComponent);
      fixture.autoDetectChanges();
      await fixture.whenStable();
      const component = fixture.componentInstance;
      component.cambiar('dailySummary', true);
      preferencias.guardar.and.returnValue(throwError(() => new HttpErrorResponse({ status })));
      component.guardar();
      await fixture.whenStable();
      expect(component.estado()).toBe(expected);
      expect(component.valores().dailySummary).toBeTrue();
      expect(component.cambios()).toBeTrue();
      expect(fixture.nativeElement.textContent).toContain(message);
      component.guardar();
      expect(preferencias.guardar).toHaveBeenCalledTimes(1);
    });
  }

  it('conserva el borrador si se deniega la recarga previa al guardado', () => {
    preferencias.cargar.and.returnValue(throwError(() => new Error('offline')));
    const fixture = TestBed.createComponent(PerfilComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.cambiar('dailySummary', true);
    preferencias.cargar.and.returnValue(throwError(() => new HttpErrorResponse({ status: 403 })));
    component.guardar();
    expect(component.estado()).toBe('denegado');
    expect(component.valores().dailySummary).toBeTrue();
    expect(preferencias.guardar).not.toHaveBeenCalled();
  });

  it('informa cuando no se puede abrir la cuenta', () => {
    const fixture = TestBed.createComponent(PerfilComponent);
    fixture.detectChanges();
    session.abrirCuenta.and.returnValue(false);
    fixture.componentInstance.abrirCuenta();
    expect(fixture.componentInstance.cuentaError()).toBeTrue();
    session.abrirCuenta.and.returnValue(true);
  });
});


