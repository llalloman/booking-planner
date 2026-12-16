import { crearAdaptadorOperacion } from './operacion-adaptador';

describe('adaptador de operacion', () => {
  it('simula un fallo y permite reintentar una consulta sin efectos externos', () => {
    const adaptador = crearAdaptadorOperacion(true, 1);
    expect(adaptador.consultar()).toEqual({ estado: 'error', simulado: true });
    const resultado = adaptador.consultar();
    expect(resultado.estado).toBe('exito');
    expect(resultado.simulado).toBeTrue();
    if (resultado.estado === 'exito') {
      expect(resultado.datos.tareas.length).toBeGreaterThan(0);
      expect(resultado.datos.planes.length).toBeGreaterThan(0);
    }
    expect(Object.keys(adaptador)).toEqual(['consultar']);
  });

  it('no suministra ejemplos en modo real sin servicio conectado', () => {
    const adaptador = crearAdaptadorOperacion(false);
    expect(adaptador.consultar()).toEqual({ estado: 'vacio', simulado: false });
    expect(adaptador.consultar()).toEqual({ estado: 'vacio', simulado: false });
  });
});
