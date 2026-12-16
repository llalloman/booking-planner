import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { OPERACION_SIMULADA } from '../operacion-modo';
import { FlujoOperativoComponent } from './flujo-operativo.component';

describe('FlujoOperativoComponent', () => {
  async function crear(simulado: boolean) {
    await TestBed.configureTestingModule({
      imports: [FlujoOperativoComponent],
      providers: [provideRouter([]), provideNoopAnimations(),
        { provide: OPERACION_SIMULADA, useValue: simulado },
        { provide: ActivatedRoute, useValue: { data: of({ flujo: 'perfil' }) } }],
    }).compileComponents();
    const fixture = TestBed.createComponent(FlujoOperativoComponent);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    return fixture;
  }

  it('muestra la vista y sus datos identificados cuando se selecciona simulación', async () => {
    const fixture = await crear(true);
    expect(fixture.nativeElement.textContent).toContain('Vista de demostración');
    expect(fixture.nativeElement.textContent).toContain('Personas de ejemplo');
  });

  it('no muestra ejemplos ni formularios de demostración si no se selecciona simulación', async () => {
    const fixture = await crear(false);
    expect(fixture.nativeElement.textContent).toContain('No hay datos de operación disponibles');
    expect(fixture.nativeElement.textContent).not.toContain('Vista de demostración');
    expect(fixture.nativeElement.querySelector('mat-select')).toBeNull();
  });
});
