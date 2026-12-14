import { ConfiguracionBooking } from '../config/booking-config';
import { seleccionarAdaptador } from './seleccion-adaptador';
import { TestBed } from '@angular/core/testing';
import { environment } from 'src/environments/environment';
import { INVENTARIO_SIMULADO } from 'src/app/pages/inventario/inventario.component';
import { OPERACION_SIMULADA } from 'src/app/pages/operacion/operacion-modo';

describe('selección de adaptador', () => {
  const config: ConfiguracionBooking = {
    production: false,
    modoDatos: 'real',
    apiBaseUrl: 'http://localhost:8080/bkpServices',
    keycloak: { url: 'http://localhost:8082', realm: 'booking', clientId: 'frontend' },
  };

  it('elige el adaptador real sin instanciar la fixture', () => {
    const real = jasmine.createSpy('real').and.returnValue('real');
    const simulado = jasmine.createSpy('simulado').and.returnValue('fixture');
    expect(seleccionarAdaptador(config, { real, simulado })).toBe('real');
    expect(real).toHaveBeenCalledTimes(1);
    expect(simulado).not.toHaveBeenCalled();
  });

  it('elige la fixture solo cuando se selecciona explícitamente en desarrollo', () => {
    const real = jasmine.createSpy('real').and.returnValue('real');
    const simulado = jasmine.createSpy('simulado').and.returnValue('fixture');
    expect(seleccionarAdaptador({ ...config, modoDatos: 'simulado' }, { real, simulado })).toBe('fixture');
    expect(real).not.toHaveBeenCalled();
    expect(simulado).toHaveBeenCalledTimes(1);
  });

  it('rechaza simulación en producción antes de crear cualquier adaptador', () => {
    const real = jasmine.createSpy('real');
    const simulado = jasmine.createSpy('simulado');
    expect(() => seleccionarAdaptador({ ...config, production: true, modoDatos: 'simulado' }, { real, simulado })).toThrow();
    expect(real).not.toHaveBeenCalled();
    expect(simulado).not.toHaveBeenCalled();
  });

  it('rechaza configuración incompleta sin recurrir a fixture', () => {
    const real = jasmine.createSpy('real');
    const simulado = jasmine.createSpy('simulado');
    expect(() => seleccionarAdaptador({ ...config, apiBaseUrl: '' }, { real, simulado })).toThrow();
    expect(real).not.toHaveBeenCalled();
    expect(simulado).not.toHaveBeenCalled();
  });
  it('rechaza simulaci\u00f3n en producci\u00f3n en los proveedores de inventario y operaci\u00f3n', () => {
    const mutable = environment as unknown as { production: boolean; modoDatos: string };
    const original = { production: mutable.production, modoDatos: mutable.modoDatos };
    try {
      mutable.production = true;
      mutable.modoDatos = 'simulado';
      expect(() => TestBed.inject(INVENTARIO_SIMULADO)).toThrow();
      expect(() => TestBed.inject(OPERACION_SIMULADA)).toThrow();
    } finally {
      Object.assign(mutable, original);
    }
  });

});
