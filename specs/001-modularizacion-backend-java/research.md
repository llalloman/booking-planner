# Investigación: modularización del backend Booking

**Funcionalidad:** 001-modularizacion-backend-java  
**Fecha:** 2026-12-09

## Decisiones

### R1. Monolito y cuatro proyectos existentes
**Decisión:** Partir de `bkp-root-services`, `bkp-root-core`, `bkp-root-client` y `bkp-root-vo`; no agregar subproyectos por dominio, JPMS ni despliegues independientes.
**Razón:** Es el alcance de la especificación y coincide con la propuesta arquitectónica. La separación física actual existe, aunque las capacidades estén distribuidas.
**Alternativas:** Subproyecto por dominio, `module-info.java`, microservicios. Se posponen por falta de necesidad y de aprobación de compatibilidad/operación.

### R2. Migración gradual por slices
**Decisión:** Mantener el grafo declarado: `services -> core`, `core -> client, vo`, `client -> vo`, `vo` sin dependencia de proyecto. Auditar dependencias, propiedad y consumidores antes de mover clases; reducir dependencias `api` solo con compatibilidad demostrada.
**Razón:** Entidades e interfaces están distribuidas en `client`, implementaciones en `core` y controladores/configuración en `services`; hay carpetas de dominio duplicadas entre proyectos.
**Alternativas:** Reescritura o traslado en bloque. Riesgo de regresión y cambio de consumidores antes de tener línea base.

### R3. TDD por capacidad
**Decisión:** En cada cambio escribir primero prueba de regla/frontera; confirmar fallo esperado (RED), implementar mínimo (GREEN), refactorizar con suite verde. Las pruebas de arquitectura capturan primero las excepciones heredadas.
**Razón:** Solicitud explícita y constitución; el backend ya tiene JUnit 5/Mockito y Spring Boot Test, aunque el CI integra scripts corporativos remotos.
**Alternativas:** Pruebas posteriores o mocks para toda validación. No demuestran regresiones a tiempo ni semántica PostgreSQL.

### R4. Pruebas según riesgo
**Decisión:** Unitarias para reglas/casos de uso; integración para persistencia/transacciones; contrato para Keycloak/WS CF/Gateway/servicios; sistema para recorridos críticos. Usar PostgreSQL real para bloqueos y restricciones que dependan del motor.
**Razón:** Booking exige autorización por alcance, integridad, idempotencia y concurrencia. H2 puede acelerar algunas pruebas existentes, pero no sustituye esas evidencias.

### R5. ERD como propuesta
**Decisión:** Usar el modelo UUID para mapear capacidades y propiedad lógica, no como DDL aprobado. Sin tablas/migraciones en esta funcionalidad; revisar esquema real y estrategia antes de cambios funcionales.
**Razón:** El documento se declara inventario de revisión, con discrepancias de etiquetas; la constitución exige UUID para nuevas entidades dentro del alcance y excepciones verificadas.
**Alternativa:** Generar DDL de todo el inventario. Se descarta porque elevaría una propuesta a compromiso de esquema.

### R6. Versiones observadas, no matriz aprobada
**Decisión:** El backend auditado documenta JDK 25 y fija Gradle Wrapper 9.2.1. Confirmar Java/toolchain y Spring Boot efectivo; no fijar versiones de los PDFs.
**Razón:** Build importa scripts/BOM remotos con `HEAD`/`latest`, riesgo de variación.
**Alternativas:** Adoptar Java 21/Boot 4.1.2 de propuesta anterior o stack histórico 2023. Ninguno está aprobado como matriz vigente.

## Requisitos de investigación resueltos
- Pruebas existentes: JUnit 5, Mockito, Spring Boot Test; `src/test/java` en client/core/services e integración en core/services. La tarea exacta de CI debe confirmarse.
- PostgreSQL destino; H2 presente en pruebas. Concurrencia de reserva exige PostgreSQL real.
- Límites propuestos: services entrada REST/arranque; core casos de uso, reglas y transacciones; client interfaces/contratos heredados por auditar; vo DTO/VO. El frontend consume API, no paquetes Java.
- No hay cambio de DDL en modularización.
- TDD no implica ejecutar ahora las pruebas; las prescribe para la implementación.

## Fuentes y autoridad
1. `.specify/memory/constitution.md` y `spec.md`: autoridad de principios y alcance.
2. `Recursos/03_arquitectura.md`: propuesta v0.2 y ADR-01..09 pendientes.
3. `CF_MEDIA_ESPECIFICACIONES_INICIO_DESARROLLO_2026-11-05.md` §§13–15: secuencia y pendientes; no fechas comprometidas.
4. `modelo-base-datos-cf-media-uuid.md`: inventario/trazabilidad propuesta, no DDL aprobado.
5. PDFs: referencias corporativas históricas; principios compatibles sin fijar sus versiones.
6. Auditoría de solo lectura de `../bkp-root`; frontend fuera del alcance de código.

## Riesgos y dependencias abiertos
- ADR-01: versión Java/Spring Boot efectiva y dependencias reproducibles.
- ADR-02/03: estándar CI/seguridad, despliegue, ambientes y recuperación.
- ADR-04: Gateway/CORS y ubicación de secretos.
- ADR-05: migraciones reproducibles compartidas.
- ADR-06: realm/claims y capacidad/alcance.
- ADR-07: fechas, zona, bloqueos, idempotencia y cancelación antes de DEV-10.
- ADR-08: propietarios/contratos WS CF, archivos, correo/Flux.
- ADR-09: IA pendiente.
- Confirmar tarea de integración y su ejecución/reporte en CI, configurados parcialmente por scripts remotos.
