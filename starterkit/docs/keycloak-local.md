# Keycloak local

La aplicación usa Keycloak como proveedor de identidad mediante Authorization Code y PKCE S256.
Los tokens permanecen en memoria y no se envían a ninguna API de negocio por defecto.

## Configuración de desarrollo

1. En src/environments/environment.development.ts conserva la URL http://localhost:8082 y completa
   realm y clientId con los valores reales del cliente de Angular en Keycloak. No incluyas secretos.
2. En Keycloak configura ese cliente como público (Client authentication desactivado), habilita
   Standard Flow y PKCE S256. Los valores exactos deben corresponder al realm y cliente elegidos.
3. Con Angular en http://localhost:4200, configura Web Origins como http://localhost:4200.
   Añade como Valid Redirect URIs las rutas que vaya a usar la aplicación, por ejemplo
   http://localhost:4200/, http://localhost:4200/starter, http://localhost:4200/perfil,
   http://localhost:4200/sample-page, http://localhost:4200/sesion/error,
   http://localhost:4200/sesion/cerrada y http://localhost:4200/authentication/error.
   El retorno de salida http://localhost:4200/sesion/cerrada debe figurar también entre las
   Valid Post Logout Redirect URIs. Si se habilitan rutas nuevas, agrega sus URI.
4. Ejecuta npm start y abre http://localhost:4200/. Usa un usuario de prueba autorizado.
   Una URL de host o puerto diferente requiere registrarla expresamente en Keycloak.
5. Prueba acceso directo a /perfil, recarga, cierre de sesión y reingreso. Comprueba en la consola
   del proveedor los ajustes cuando existan errores; no copies tokens ni contraseñas en informes.

environment.ts corresponde a producción; sus valores están vacíos hasta configurar ese ambiente.
Los archivos environment se incorporan al paquete del navegador y no admiten secretos.

El interceptor de tokens para una API se implementará solo cuando exista una URL autorizada
y el backend valide el token. Los guards del navegador no sustituyen la autorización del servidor.
El adaptador usa checkLoginIframe: false; el cierre en otra pestaña no se detecta inmediatamente,
sino cuando se intente renovar la sesión o se recargue la aplicación.

Comprobaciones automáticas: npm run build y npm test -- --watch=false --browsers=ChromeHeadless.
