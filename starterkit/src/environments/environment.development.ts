export const environment = {
  production: false,
  modoDatos: 'simulado',
  apiBaseUrl: 'http://localhost:8080/bkpServices',
  keycloak: {
    url: 'http://localhost:8082',
    realm: 'booking',
    clientId: 'angular-client',
  },
} as const;

