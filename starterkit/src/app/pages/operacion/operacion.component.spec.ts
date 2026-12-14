import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { estadoPantalla } from 'src/app/core/data/estado-pantalla';
import { OperacionComponent } from './operacion.component';
import { OPERACION_SIMULADA } from './operacion-modo';

describe('OperacionComponent', () => {
  async function crear(simulado: boolean) {
    await TestBed.configureTestingModule({
      imports: [OperacionComponent],
      providers: [provideRouter([]), provideNoopAnimations(), { provide: OPERACION_SIMULADA, useValue: simulado }],
    }).compileComponents();
    const fixture = TestBed.createComponent(OperacionComponent);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    return fixture;
  }

  it('identifica los datos de ejemplo y permite consultar un plan', async () => {
    const fixture = await crear(true);
    expect(fixture.nativeElement.textContent).toContain('Datos de demostración');
    const boton: HTMLButtonElement = fixture.nativeElement.querySelector('.plan-card');
    expect(boton).not.toBeNull();
    boton.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.modo()).toBe('detalle-plan');
    expect(fixture.nativeElement.textContent).toContain('Plan operativo');
  });

  it('no presenta datos de ejemplo sin simulación explícita y anuncia los estados', async () => {
    const fixture = await crear(false);
    for (const [estado, mensaje] of [['carga', 'Cargando'], ['vacio', 'No hay datos'], ['error', 'No se pudieron cargar']] as const) {
      fixture.componentInstance.estadoConsulta.set(estadoPantalla(estado, false));
      await fixture.whenStable();
      expect(fixture.nativeElement.textContent).toContain(mensaje);
      expect(fixture.nativeElement.querySelector('.plan-card')).toBeNull();
    }
    fixture.componentInstance.estadoConsulta.set(estadoPantalla('exito', false, true));
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('.plan-card')).toBeNull();
  });

  it('enfoca el diálogo informativo y permite cerrarlo', async () => {
    const fixture = await crear(true);
    const plantilla = fixture.debugElement.queryAllNodes(node => !!node.references['servicio'])[0];
    expect(plantilla).toBeDefined();
    fixture.componentInstance.abrir(plantilla!.references['servicio']);
    await fixture.whenStable();
    const dialogo = document.querySelector('[role="dialog"]');
    expect(dialogo).not.toBeNull();
    const cerrar = Array.from(dialogo!.querySelectorAll('button')).find(boton => boton.textContent?.includes('Cerrar'));
    expect(cerrar).toBeDefined();
    expect(document.activeElement === cerrar || dialogo!.contains(document.activeElement)).toBeTrue();
    cerrar!.click();
    await fixture.whenStable();
  });
});
