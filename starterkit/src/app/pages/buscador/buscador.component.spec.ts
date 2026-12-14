import { importProvidersFrom } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { TablerIconsModule } from 'angular-tabler-icons';
import * as icons from 'angular-tabler-icons/icons';
import { ConfiguracionBooking } from 'src/app/core/config/booking-config';
import { BUSCADOR_CONFIG, BuscadorComponent } from './buscador.component';

describe('BuscadorComponent', () => {
  const config: ConfiguracionBooking = {
    production: false, modoDatos: 'simulado', apiBaseUrl: 'http://localhost:8080/bkpServices',
    keycloak: { url: 'http://localhost:8082', realm: 'booking', clientId: 'frontend' },
  };

  async function crear(settings: ConfiguracionBooking) {
    await TestBed.configureTestingModule({
      imports: [BuscadorComponent],
      providers: [provideRouter([]), provideNoopAnimations(), provideHttpClient(), provideHttpClientTesting(),
        importProvidersFrom(TablerIconsModule.pick(icons)), { provide: BUSCADOR_CONFIG, useValue: settings }],
    }).compileComponents();
    const fixture = TestBed.createComponent(BuscadorComponent);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    return fixture;
  }

  it('mantiene filtros y selección al cambiar de vista sin efectuar reservas', async () => {
    const fixture = await crear(config);
    const component = fixture.componentInstance;
    component.ubicacion = 'Quito';
    component.categoria.set('Punto de venta');
    component.buscar();
    component.alternar('FG-032');
    component.vista.set('cronograma');
    await fixture.whenStable();
    expect(component.ubicacion).toBe('Quito');
    expect(component.categoria()).toBe('Punto de venta');
    expect(component.seleccion()).toEqual(['FG-032']);
    expect(fixture.nativeElement.textContent).toContain('no bloquea inventario');
    expect(fixture.nativeElement.textContent).toContain('no representan disponibilidad real');
    TestBed.inject(HttpTestingController).expectNone(() => true);
  });

  it('no muestra ejemplos en modo real sin servicio de inventario', async () => {
    const fixture = await crear({ ...config, modoDatos: 'real' });
    fixture.componentInstance.buscar();
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('servicio de inventario no está conectado');
    expect(fixture.nativeElement.querySelector('.resultado')).toBeNull();
    expect(fixture.componentInstance.seleccion()).toEqual([]);
  });

  it('rechaza simulación en producción', async () => {
    await expectAsync(crear({ ...config, production: true })).toBeRejected();
  });
  it('identifica el espacio en las acciones de selecci\u00f3n y retirada', async () => {
    const fixture = await crear(config);
    fixture.componentInstance.buscar();
    await fixture.whenStable();
    const results: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll('.resultado'));
    const first = results[0];
    const name = first.querySelector('h3')!.textContent!.trim();
    const action = first.querySelector('button')!;
    expect(action.getAttribute('aria-label')).toBe('A\u00f1adir ' + name + ' a la selecci\u00f3n');
    action.click();
    await fixture.whenStable();
    expect(action.getAttribute('aria-label')).toBe('Quitar ' + name + ' de la selecci\u00f3n');
    const remove = fixture.nativeElement.querySelector('.seleccion__item button') as HTMLButtonElement;
    expect(remove.getAttribute('aria-label')).toBe('Quitar ' + name + ' de la selecci\u00f3n');
    remove.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.seleccion()).toEqual([]);
  });

});
