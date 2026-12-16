import { estadoPantalla } from './estado-pantalla';

describe('estado de pantalla', () => {
  it('conserva los estados y el origen simulado', () => {
    for (const estado of ['carga', 'vacio', 'error', 'denegado', 'validacion', 'conflicto'] as const) {
      expect(estadoPantalla(estado, true)).toEqual({ estado, simulado: true });
    }
    expect(estadoPantalla('exito', false, ['dato'])).toEqual({ estado: 'exito', simulado: false, datos: ['dato'] });
  });
});
