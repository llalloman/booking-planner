# Datos ficticios para especificaciones SDD

`escenario-base.json` es un ejemplo coherente entre cliente, usuario, campaña, inventario, paquete, plan y tarea. Sus identificadores, cifras y estados son ficticios. No es un contrato API aprobado, no implementa endpoints, autorización, concurrencia, persistencia, correo, IA ni reserva y no está conectado a la aplicación.

## Uso propuesto

1. El equipo funcional compara los campos con la especificación de cada dominio y acuerda datos mínimos.
2. Al disponer de OpenAPI, crear un adaptador mock explícito que cumpla sus solicitudes, respuestas y errores. Mantenerlo aislado de los adaptadores HTTP reales.
3. Crear escenarios separados para vacío, validación, 401, 403, 409, indisponibilidad, revisión desactualizada y retrasos. No simular éxito en operaciones sensibles sin identificarlas como ficticias.
4. Deshabilitar mocks en entornos reales. Mantener el login existente y los tokens Keycloak reales en desarrollo mientras se simulan exclusivamente dependencias de negocio no disponibles.
5. Reemplazar cada adaptador por la integración real mediante la misma interfaz y verificar el contrato y autorización contra el servicio real.

Los datos actuales de ejemplo del frontend siguen en `starter-demo.data.ts`, `inventario-datos.ts`, `operacion-datos.ts` y constantes de componentes; conviene migrarlos gradualmente después de acordar las interfaces. No utilizar estos datos para verificar integridad transaccional o concurrencia de PostgreSQL.

## Estado confirmado por el usuario

CF aún no ha entregado integraciones ni contratos. `escenarios.json` complementa el conjunto base con datos vacíos y errores ilustrativos. Estos archivos no exponen endpoints ni cambian la fuente de datos del frontend. Los nombres de operaciones, errores y formas de datos son provisionales.

Para permitir el cambio posterior de fuente, definir una interfaz de aplicación por dependencia, implementar adaptadores de demostración a partir de estos fixtures y adaptadores HTTP cuando exista el contrato, y seleccionar explícitamente la implementaci?n por configuración. Los formularios y consultas deben identificar el modo demostración. La sesión, perfil y Keycloak existentes continúan usando sus integraciones actuales; no usar el mock como control de seguridad. Conservar el modelo de dominio estable solo cuando sea posible y mapear el contrato real en el adaptador.
