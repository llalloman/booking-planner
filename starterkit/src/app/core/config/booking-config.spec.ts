import { ConfiguracionBooking, validarConfiguracionBooking } from './booking-config';

describe('configuración de Booking', () => {
  const config = {
    production: false, apiBaseUrl: 'http://localhost:8080/bkpServices', modoDatos: 'real' as const,
    keycloak: { url: 'http://localhost:8082', realm: 'booking', clientId: 'frontend' },
  };

  it('acepta la configuración completa', () => {
    expect(validarConfiguracionBooking(config)).toEqual(config);
  });

  it('rechaza todos los campos obligatorios vacíos', () => {
    for (const invalid of [
      { ...config, apiBaseUrl: ' ' },
      { ...config, keycloak: { ...config.keycloak, url: '' } },
      { ...config, keycloak: { ...config.keycloak, realm: '' } },
      { ...config, keycloak: { ...config.keycloak, clientId: '' } },
    ]) {
      expect(() => validarConfiguracionBooking(invalid)).toThrow();
    }
  });

  it('rechaza datos simulados en producción', () => {
    expect(() => validarConfiguracionBooking({ ...config, production: true, modoDatos: 'simulado' })).toThrow();
  });
  it('exige un indicador de producci\u00f3n booleano para seleccionar datos simulados', () => {
    for (const production of [undefined, null, 0, 'false']) {
      const invalid = { ...config, production, modoDatos: 'simulado' } as unknown as ConfiguracionBooking;
      expect(() => validarConfiguracionBooking(invalid)).toThrowError(/producci\u00f3n/i);
    }
  });

});
