import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { ConfiguracionBooking } from 'src/app/core/config/booking-config';
import { CAMPANAS_CONFIG, CampanasComponent } from './campanas.component';

describe('CampanasComponent', () => {
  const config: ConfiguracionBooking = {
    production: false, modoDatos: 'simulado', apiBaseUrl: 'http://localhost:8080/bkpServices',
    keycloak: { url: 'http://localhost:8082', realm: 'booking', clientId: 'frontend' },
  };

  async function crear(settings: ConfiguracionBooking) {
    await TestBed.configureTestingModule({
      imports: [CampanasComponent],
      providers: [provideRouter([]), provideNoopAnimations(), provideHttpClient(), provideHttpClientTesting(),
        { provide: CAMPANAS_CONFIG, useValue: settings }],
    }).compileComponents();
    const fixture = TestBed.createComponent(CampanasComponent);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    return fixture;
  }

  it('presenta cotizacion temporal sin reservar ni permitir generar o confirmar', async () => {
    const fixture = await crear(config);
    const component = fixture.componentInstance;
    component.nueva();
    component.alternarActivo('FG-032', true);
    component.paso.set(4);
    await fixture.whenStable();
    const generar = Array.from(fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>)
      .find(button => button.textContent?.includes('Generar cotización'));
    expect(generar?.disabled).toBeTrue();
    expect(fixture.nativeElement.textContent).toContain('no crea ni reserva');
    component.paso.set(5);
    await fixture.whenStable();
    const confirmar = Array.from(fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>)
      .find(button => button.textContent?.includes('Confirmar reserva'));
    expect(confirmar?.disabled).toBeTrue();
    expect(fixture.nativeElement.textContent).toContain('Reserva no realizada');
    TestBed.inject(HttpTestingController).expectNone(() => true);
  });

  it('rechaza rangos de ejemplo que se solapan sin reservar', async () => {
    const fixture = await crear(config);
    const component = fixture.componentInstance;
    component.fechaItem.set({ id: 'FG-032', nombre: 'Activo' });
    component.agregarRango(new Date(2026, 0, 1), new Date(2026, 0, 5));
    component.agregarRango(new Date(2026, 0, 5), new Date(2026, 0, 8));
    component.aplicarFechas();
    expect(component.errorFechas()).toContain('no pueden tener fechas en común');
    expect(component.fechasBorrador()).toEqual({});
    TestBed.inject(HttpTestingController).expectNone(() => true);
  });

  it('oculta todos los ejemplos y acciones demo en modo real sin servicio conectado', async () => {
    const fixture = await crear({ ...config, modoDatos: 'real' });
    expect(fixture.nativeElement.textContent).toContain('El servicio de campañas no está conectado');
    expect(fixture.nativeElement.textContent).not.toContain('CMP-2026-018');
    expect(fixture.nativeElement.textContent).not.toContain('Nueva campaña');
    TestBed.inject(HttpTestingController).expectNone(() => true);
  });

  it('rechaza simulación en producción', async () => {
    await expectAsync(crear({ ...config, production: true })).toBeRejected();
  });
  it('conserva los rangos anteriores al rechazar una fecha inv\u00e1lida', async () => {
    const fixture = await crear(config);
    const component = fixture.componentInstance;
    const existing = [{ desde: new Date(2026, 0, 1), hasta: new Date(2026, 0, 2) }];
    component.fechasBorrador.set({ 'FG-032': existing });
    component.fechaItem.set({ id: 'FG-032', nombre: 'Activo' });
    component.agregarRango(new Date(NaN), new Date(2026, 0, 10));
    component.aplicarFechas();
    expect(component.fechasBorrador()['FG-032']).toEqual(existing);
    expect(component.errorFechas()).toContain('fecha v\u00e1lida');
    TestBed.inject(HttpTestingController).expectNone(() => true);
  });

  it('distingue fechas inv\u00e1lidas del orden de fechas en la cotizaci\u00f3n y la programaci\u00f3n', async () => {
    const fixture = await crear(config);
    const component = fixture.componentInstance;
    component.cotizacionForm.setValue({ emision: new Date(NaN), vigencia: new Date(2026, 0, 10) });
    expect(component.fechasCotizacionNoValidas()).toBeTrue();
    expect(component.vigenciaInvalida()).toBeFalse();
    component.generarCuotas();
    component.convenioForm.controls.cuotas.at(0).setValue({ emision: new Date(NaN), vencimiento: new Date(2026, 0, 10), importe: 10 });
    expect(component.resumenConvenio().fechasNoValidas).toBeTrue();
    expect(component.resumenConvenio().fechasInvalidas).toBeFalse();
    TestBed.inject(HttpTestingController).expectNone(() => true);
  });

  it('no presenta importes infinitos en la composición de canje', async () => {
    const fixture = await crear(config);
    const component = fixture.componentInstance;
    component.canjeForm.patchValue({ valor: 100, porcentaje: 60 });
    expect(component.repartoCanje()?.canje).toBe(60);
    expect(component.repartoCanje()?.monetario).toBe(40);
    component.canjeForm.patchValue({ valor: 1e308, porcentaje: 60 });
    expect(component.repartoCanje()).toBeNull();
    component.detalle(component.campanas[0]);
    component.pestanaFicha.set(3);
    component.canjeForm.patchValue({ valor: 1e308, porcentaje: 60 });
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent)
      .toContain('No es posible calcular la composici\u00f3n');
    TestBed.inject(HttpTestingController).expectNone(() => true);
  });

  it('asocia el error comercial al formulario del diálogo y lo retira al corregir', async () => {
    const fixture = await crear(config);
    const component = fixture.componentInstance;
    component.nueva();
    component.alternarActivo('FG-032', true);
    component.paso.set(3);
    await fixture.whenStable();
    const abrir = Array.from(fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>)
      .find(button => button.textContent?.includes('Editar condiciones'))!;
    abrir.click();
    await fixture.whenStable();
    const dialog = document.querySelector('[role="dialog"]')!;
    const form = dialog.querySelector('form')!;
    component.precioForm.controls.cantidad.setValue(Number.MAX_SAFE_INTEGER + 1);
    component.guardarPrecio();
    await fixture.whenStable();
    const error = dialog.querySelector('[role="alert"]')!;
    expect(error.textContent).toContain('entero');
    expect(error.id).not.toBe('');
    expect(form.getAttribute('aria-describedby')).toBe(error.id);
    component.precioForm.controls.cantidad.setValue(2);
    component.guardarPrecio();
    await fixture.whenStable();
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    TestBed.inject(HttpTestingController).expectNone(() => true);
  });

  it('rechaza cantidades que no pueden representarse como enteros exactos', async () => {
    const fixture = await crear(config);
    const component = fixture.componentInstance;
    const item = { id: 'FG-032', nombre: 'Activo', precio: 100, unidad: 'día' };
    const anterior = { tarifa: 'Normal', precio: 100, cantidad: 2, justificacion: '' };
    component.precioItem.set(item);
    component.precioBorradores.set({ [item.id]: anterior });
    component.precioForm.setValue({ ...anterior, cantidad: Number.MAX_SAFE_INTEGER + 1 });
    component.guardarPrecio();
    expect(component.errorPrecio()).toContain('entero');
    expect(component.precioBorradores()[item.id]).toEqual(anterior);
    component.precioForm.controls.cantidad.setValue(3);
    component.guardarPrecio();
    expect(component.errorPrecio()).toBe('');
    expect(component.precioBorradores()[item.id].cantidad).toBe(3);
    TestBed.inject(HttpTestingController).expectNone(() => true);
  });

  it('evita totales y diferencias no finitos en la programación de ejemplo', async () => {
    const fixture = await crear(config);
    const component = fixture.componentInstance;
    component.generarCuotas();
    component.convenioForm.controls.importe.setValue(100);
    component.convenioForm.controls.cuotas.at(0).controls.importe.setValue(20);
    expect(component.resumenConvenio().total).toBe(20);
    expect(component.resumenConvenio().diferencia).toBe(80);
    component.convenioForm.controls.cuotas.at(0).controls.importe.setValue(1e308);
    expect(component.resumenConvenio().total).toBeNull();
    expect(component.resumenConvenio().diferencia).toBeNull();
    component.convenioForm.controls.cuotas.at(0).controls.importe.setValue(20);
    component.convenioForm.controls.importe.setValue(1e308);
    expect(component.resumenConvenio().total).toBe(20);
    expect(component.resumenConvenio().diferencia).toBeNull();
    component.detalle(component.campanas[0]);
    component.pestanaFicha.set(2);
    component.generarCuotas();
    component.convenioForm.controls.cuotas.at(0).controls.importe.setValue(1e308);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent)
      .toContain('No es posible calcular la programaci\u00f3n');
    TestBed.inject(HttpTestingController).expectNone(() => true);
  });

  it('solicita confirmación antes de eliminar cuotas con datos y rechaza una confirmación desactualizada', async () => {
    const fixture = await crear(config);
    const component = fixture.componentInstance;
    component.detalle(component.campanas[0]);
    component.pestanaFicha.set(2);
    component.facturas.setValue(3);
    component.generarCuotas();
    component.convenioForm.controls.cuotas.at(2).controls.importe.setValue(50);
    component.facturas.setValue(2);
    component.generarCuotas();
    await fixture.whenStable();
    expect(component.convenioForm.controls.cuotas.length).toBe(3);
    expect(fixture.nativeElement.textContent).toContain('Se eliminarán cuotas con datos');
    component.facturas.setValue(1);
    component.confirmarReduccionCuotas();
    expect(component.convenioForm.controls.cuotas.length).toBe(3);
    component.generarCuotas();
    await fixture.whenStable();
    const confirmar = Array.from(fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>)
      .find(button => button.textContent?.includes('Eliminar cuotas'))!;
    confirmar.click();
    expect(component.convenioForm.controls.cuotas.length).toBe(1);
    TestBed.inject(HttpTestingController).expectNone(() => true);
  });

  it('reduce cuotas vacías sin pedir confirmación', async () => {
    const fixture = await crear(config);
    const component = fixture.componentInstance;
    component.facturas.setValue(3);
    component.generarCuotas();
    component.facturas.setValue(1);
    component.generarCuotas();
    expect(component.convenioForm.controls.cuotas.length).toBe(1);
    expect(component.reduccionCuotasPendiente()).toBeNull();
  });

  it('conserva las cuotas si sus datos cambian después de solicitar la reducción', async () => {
    const fixture = await crear(config);
    const component = fixture.componentInstance;
    component.facturas.setValue(3);
    component.generarCuotas();
    const cuotas = component.convenioForm.controls.cuotas;
    cuotas.at(2).controls.importe.setValue(50);
    component.facturas.setValue(1);
    component.generarCuotas();
    cuotas.at(1).controls.importe.setValue(75);
    component.confirmarReduccionCuotas();
    expect(cuotas.length).toBe(3);
    expect(cuotas.at(1).controls.importe.value).toBe(75);
    expect(component.errorReduccionCuotas()).toContain('cambiaron');
    component.generarCuotas();
    component.confirmarReduccionCuotas();
    expect(cuotas.length).toBe(1);
    TestBed.inject(HttpTestingController).expectNone(() => true);
  });

});
