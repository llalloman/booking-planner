import { importProvidersFrom } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { TablerIconsModule } from 'angular-tabler-icons';
import * as icons from 'angular-tabler-icons/icons';
import { estadoPantalla } from 'src/app/core/data/estado-pantalla';
import { INVENTARIO_SIMULADO, InventarioComponent } from './inventario.component';

describe('InventarioComponent', () => {
  async function crear(simulado: boolean) {
    await TestBed.configureTestingModule({
      imports: [InventarioComponent],
      providers: [provideRouter([]), provideNoopAnimations(), importProvidersFrom(TablerIconsModule.pick(icons)),
        { provide: INVENTARIO_SIMULADO, useValue: simulado }],
    }).compileComponents();
    const fixture = TestBed.createComponent(InventarioComponent);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    return fixture;
  }

  it('identifica los ejemplos y ofrece controles accesibles', async () => {
    const fixture = await crear(true);
    expect(fixture.nativeElement.textContent).toContain('Datos de demostración');
    expect(fixture.nativeElement.querySelector('nav[aria-label="Ruta de navegación"]')).not.toBeNull();
    const enlaces: HTMLAnchorElement[] = Array.from(fixture.nativeElement.querySelectorAll('a'));
    expect(enlaces.some(enlace => !!enlace.getAttribute('href'))).toBeTrue();
  });

  it('no muestra ejemplos sin selección explícita de simulación', async () => {
    const fixture = await crear(false);
    expect(fixture.nativeElement.textContent).toContain('No hay datos');
    expect(fixture.nativeElement.textContent).not.toContain('Datos de demostración');
    expect(fixture.nativeElement.querySelector('.tarjetas-resumen')).toBeNull();
    fixture.componentInstance.estadoConsulta.set(estadoPantalla('exito', false, true));
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).not.toContain('Datos de demostración');
    expect(fixture.nativeElement.querySelector('.tarjetas-resumen')).toBeNull();
  });

  it('anuncia carga y error sin mostrar datos de ejemplo', async () => {
    const fixture = await crear(true);
    for (const [estado, mensaje] of [['carga', 'Cargando'], ['vacio', 'No hay datos'], ['error', 'No se pudieron cargar']] as const) {
      fixture.componentInstance.estadoConsulta.set(estadoPantalla(estado, false));
      await fixture.whenStable();
      expect(fixture.nativeElement.textContent).toContain(mensaje);
      expect(fixture.nativeElement.querySelector('.tarjetas-resumen')).toBeNull();
    }
  });

  it('mantiene una sola selección por componente y permite retirarla', async () => {
    const fixture = await crear(true);
    const component = fixture.componentInstance;
    component.seccion.set('paquetes');
    component.nuevo();
    const codigo = component.componentesEjemplo[0].codigo;
    component.alternarComponente(codigo, true);
    component.alternarComponente(codigo, true);
    await fixture.whenStable();
    expect(component.componentes.value).toEqual([codigo]);
    const resumen = Array.from(fixture.nativeElement.querySelectorAll('.datos.columna div') as NodeListOf<HTMLElement>)
      .find(item => item.textContent?.includes('Componentes seleccionados'));
    expect(resumen?.querySelector('strong')?.textContent?.trim()).toBe('1');
    component.alternarComponente(codigo, false);
    expect(component.componentes.value).toEqual([]);
  });
});
