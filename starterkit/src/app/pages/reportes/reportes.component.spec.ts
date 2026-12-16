import { importProvidersFrom } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { TablerIconsModule } from 'angular-tabler-icons';
import * as icons from 'angular-tabler-icons/icons';
import { ConfiguracionBooking } from 'src/app/core/config/booking-config';
import { REPORTES_CONFIG, ReportesComponent } from './reportes.component';

describe('ReportesComponent', () => {
  const config: ConfiguracionBooking = {
    production: false, modoDatos: 'simulado', apiBaseUrl: 'http://localhost:8080/bkpServices',
    keycloak: { url: 'http://localhost:8082', realm: 'booking', clientId: 'frontend' },
  };

  async function crear(settings: ConfiguracionBooking) {
    await TestBed.configureTestingModule({
      imports: [ReportesComponent],
      providers: [provideNoopAnimations(), importProvidersFrom(TablerIconsModule.pick(icons)),
        { provide: REPORTES_CONFIG, useValue: settings }],
    }).compileComponents();
    const fixture = TestBed.createComponent(ReportesComponent);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    return fixture;
  }

  it('identifica las cifras simuladas y distingue los estados comerciales, operativos y financieros', async () => {
    const fixture = await crear(config);
    const contenido: string = fixture.nativeElement.textContent;
    expect(contenido).toContain('Indicadores ilustrativos');
    expect(contenido).toContain('comercial, operativo y financiero son independientes');
    expect(fixture.nativeElement.querySelectorAll('.metrica').length).toBeGreaterThan(0);
  });

  it('conserva por separado los filtros comercial, operativo y financiero sin alterar las cifras demo', async () => {
    const fixture = await crear(config);
    const component = fixture.componentInstance;
    const commercial = component.filtro.get('estadoComercial');
    const operational = component.filtro.get('estadoOperativo');
    const financial = component.filtro.get('facturacion');
    expect(commercial).not.toBeNull();
    expect(operational).not.toBeNull();
    expect(financial).not.toBeNull();
    if (!commercial || !operational || !financial) { return; }
    commercial.setValue('Cotizaci\u00f3n');
    operational.setValue('En ejecuci\u00f3n');
    financial.setValue('Facturada');
    await fixture.whenStable();
    expect(commercial.value).toBe('Cotizaci\u00f3n');
    expect(operational.value).toBe('En ejecuci\u00f3n');
    expect(financial.value).toBe('Facturada');
    expect(fixture.nativeElement.textContent).toContain('los valores no se actualizan');
    expect(fixture.nativeElement.textContent).toContain('USD 124.800');
    component.limpiarFiltros();
    expect(commercial.value).toBe('Todos');
    expect(operational.value).toBe('Todos');
    expect(financial.value).toBe('Todos');
  });

  it('no muestra cifras ficticias sin simulación explícita', async () => {
    const fixture = await crear({ ...config, modoDatos: 'real' });
    expect(fixture.nativeElement.textContent).toContain('El servicio de reportes no está conectado');
    expect(fixture.nativeElement.querySelectorAll('.metrica').length).toBe(0);
    expect(fixture.nativeElement.textContent).not.toContain('USD 124.800');
  });

  it('rechaza modo simulado en producción', async () => {
    await expectAsync(crear({ ...config, production: true })).toBeRejected();
  });
  it('identifica cada fecha del periodo y de la comparaci\u00f3n para lectores de pantalla', async () => {
    const fixture = await crear(config);
    fixture.componentInstance.periodo.set('rango');
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('input[formcontrolname="desde"]').getAttribute('aria-label'))
      .toBe('Inicio del periodo de consulta');
    expect(fixture.nativeElement.querySelector('input[formcontrolname="hasta"]').getAttribute('aria-label'))
      .toBe('Fin del periodo de consulta');

    fixture.componentInstance.vista.set('comparar');
    await fixture.whenStable();
    const inputs: HTMLInputElement[] = Array.from(fixture.nativeElement.querySelectorAll('.comparacion__rangos input'));
    expect(inputs.map(input => input.getAttribute('aria-label'))).toEqual([
      'Inicio del Periodo A', 'Fin del Periodo A', 'Inicio del Periodo B', 'Fin del Periodo B',
    ]);
  });

});
