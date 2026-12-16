import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { SessionService } from 'src/app/core/auth/session.service';
import { INICIO_SIMULADO, StarterComponent } from './starter.component';
import { estadoPantalla } from 'src/app/core/data/estado-pantalla';

describe('StarterComponent', () => {
  it('muestra la identidad autenticada y los indicadores ilustrativos', async () => {
    const session = { identidad: signal({ nombre: 'Ana Prueba' }) };
    await TestBed.configureTestingModule({
      imports: [StarterComponent],
      providers: [provideRouter([]), provideNoopAnimations(), { provide: INICIO_SIMULADO, useValue: true }, { provide: SessionService, useValue: session }],
    }).compileComponents();
    const fixture = TestBed.createComponent(StarterComponent);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('h1')?.textContent).toContain('Ana Prueba');
    expect(element.querySelectorAll('.indicador').length).toBe(6);
    expect(element.querySelectorAll('.campana').length).toBe(3);
    expect(element.querySelector('[data-testid="origen-datos"]')?.textContent).toContain('simulados');
    expect(Array.from(element.querySelectorAll('button')).every((button) => button.disabled)).toBeTrue();
  });

  it('no muestra datos de ejemplo cuando la simulación está desactivada', async () => {
    await TestBed.configureTestingModule({
      imports: [StarterComponent],
      providers: [provideRouter([]), provideNoopAnimations(), { provide: INICIO_SIMULADO, useValue: false },
        { provide: SessionService, useValue: { identidad: signal(null) } }],
    }).compileComponents();
    const fixture = TestBed.createComponent(StarterComponent);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('No hay datos');
    expect(fixture.nativeElement.querySelectorAll('.indicador').length).toBe(0);
    expect(fixture.nativeElement.querySelectorAll('.campana').length).toBe(0);
  });

  it('muestra estados de consulta sin presentar indicadores ficticios', async () => {
    await TestBed.configureTestingModule({
      imports: [StarterComponent],
      providers: [provideRouter([]), provideNoopAnimations(),
        { provide: SessionService, useValue: { identidad: signal(null) } }],
    }).compileComponents();
    const fixture = TestBed.createComponent(StarterComponent);
    fixture.autoDetectChanges();
    for (const [estado, mensaje] of [['carga', 'Cargando'], ['vacio', 'No hay datos'], ['error', 'No se pudieron cargar']] as const) {
      fixture.componentInstance.estado.set(estadoPantalla(estado, false));
      await fixture.whenStable();
      expect(fixture.nativeElement.textContent).toContain(mensaje);
      expect(fixture.nativeElement.querySelectorAll('.indicador').length).toBe(0);
    }
  });
});
