# Plan de implementación: Modularización del backend Java para Booking

**Rama**: `001-modularizacion-backend-java` | **Fecha**: 2026-12-09 | **Especificación**: [spec.md](spec.md)

**Entrada**: [spec.md](spec.md), constitución y documentos vigentes de `Recursos/`.

## Resumen
Establecer en DEV-01 la línea base verificable para evolucionar Booking como monolito modular, conservando inicialmente los cuatro proyectos Gradle y contratos observables. Aplicar límites gradualmente en DEV-02..DEV-17 al implementar cada capacidad, sin etapa de producto adicional ni cambio del orden propuesto. §13 es secuencia técnica de referencia, no cambio de alcance ni compromiso de fechas.

El método es test-first: prueba primero, fallo esperado (RED), implementación mínima (GREEN), refactor con suite verde. Esta especificación planea modularización como habilitador; no planifica ni implementa todas las capacidades funcionales de Booking ni aprueba el ERD.

## Contexto técnico
**Lenguaje/versión**: Java; el repo auditado documenta JDK 25, sujeto a matriz aprobada (ADR-01).  
**Dependencias**: Spring Boot configurado por scripts/BOM corporativos remotos; versión efectiva pendiente. Gradle Wrapper 9.2.1.  
**Persistencia**: PostgreSQL destino; H2 existe en algunas pruebas. Concurrencia/restricciones del motor se verifican en PostgreSQL real.  
**Pruebas**: JUnit 5, Mockito, Spring Boot Test observados; unitarias en client/core/services, integración en core/services. Confirmar tareas/CI configuradas parcialmente por scripts remotos.  
**Plataforma**: backend Spring como monolito inicialmente; despliegue/ambientes sujetos a ADR-03.  
**Tipo**: backend web modular con frontend Angular consumidor de API.  
**Rendimiento**: cifras se definirán en DEV-17 según criterios aprobados.  
**Restricciones**: preservar services/core/client/vo; evitar ciclos, migración masiva y entidades JPA como DTO; autorización backend por capacidad+alcance; secretos fuera del frontend; sin DDL en esta funcionalidad.  
**Alcance**: límites verificables, ownership y TDD incremental; no microservicios, proyectos por dominio, JPMS ni producto completo.

## Fuentes y autoridad
La constitución y la especificación gobiernan principios y alcance. `03_arquitectura.md` es propuesta v0.2 con ADR-01..09 pendientes. CF Media §13–15 es secuencia/entregables propuestos, no fechas comprometidas. El modelo UUID es inventario, no DDL aprobado ni esquema inspeccionado. Los PDFs son históricos: conservar principios compatibles sin asumir versiones antiguas. Se auditó `../bkp-root` en solo lectura; frontend queda como consumidor de API pública.

## Puertas de constitución

### Antes de investigación
- **Alcance: PASS.** Base en DEV-01, aplicación progresiva DEV-02..17 sin reorden ni etapa nueva.
- **Arquitectura: PASS.** Monolito modular/cuatro proyectos existentes; sin complejidad física adicional no aprobada.
- **Seguridad/datos: PASS.** DTO separado de JPA, autorización backend por capacidad/alcance, secretos fuera del frontend.
- **Integridad: PASS.** Búsqueda/cotización no reservan; confirmación autoritativa; concurrencia PostgreSQL donde aplique.
- **Calidad: PASS.** TDD y niveles de prueba según riesgo.
- **Estado documental: PASS.** ERD, arquitectura, PDFs y recorrido vertical no se tratan como aprobación.
- **Pendientes: controlados.** ADRs permanecen abiertos hasta las entregas que dependan de ellos.

### Después del diseño
- **Sin violaciones constitucionales.** No se crean esquema, endpoints ni módulos físicos.
- **Complejidad:** N/A; se conserva estructura actual.
- **Pruebas de arquitectura:** herramienta compatible queda por decidir en DEV-01; no se presupone ArchUnit o Spring Modulith.

## Estructura del proyecto

### Documentación de esta feature
```text
specs/001-modularizacion-backend-java/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── contracts/module-boundaries.md
└── quickstart.md
```
`tasks.md` es paso posterior y no se crea aquí.

### Backend existente (repositorio hermano)
```text
../bkp-root/
├── bkp-root-services/src/{main,test,integration-test}/java/ec/com/smx/bkp/
├── bkp-root-core/src/{main,test,integration-test}/java/ec/com/smx/bkp/
├── bkp-root-client/src/{main,test}/java/ec/com/smx/bkp/
├── bkp-root-vo/src/main/java/ec/com/smx/bkp/
├── settings.gradle
└── gradlew
```
Los dominios incluyen campaign, catalog, company, establishment, role y user, repartidos entre módulos. No mover en bloque. Frontend starterkit fuera del cambio de código; consume API pública.

**Decisión de estructura**: organizar capacidades por dominio lógico dentro de los cuatro Gradle actuales; registrar ownership y API interna por slice. Evitar ciclos, acceso persistente ajeno y entidades como contrato. Capturar legado antes de endurecer reglas.

## Secuencia y TDD

### DEV-01 — Línea base dentro de la entrega existente
1. Inventariar grafo Gradle, dependencias api/implementation, paquetes, entidades/repositorios, transacciones, REST y pruebas; registrar excepciones.
2. Escribir primero prueba de frontera/contrato representativa; confirmar rojo por condición esperada.
3. Implementar regla mínima; verde; refactorizar sin cambiar contrato externo.
4. Confirmar ejecución local/CI de unitarias e integración, scripts y reproducibilidad.
5. Resolver ADRs antes de acciones dependientes. No crear DEV adicional.

**Salida**: ownership, grafo, baseline, compatibilidad y excepciones documentados.

### DEV-02..DEV-09 — Límites aplicados durante entregas funcionales
Mantener orden §13; en cada DEV, criterios aprobados → prueba roja → implementación mínima → verde → refactor:
- **02:** identidad y capacidad/alcance; permitir y denegar; contrato Keycloak aprobado.
- **03:** organización/contextos/catálogos; propiedad, estado, alcance.
- **04/05:** medios, activos, capacidad, periodos/paquetes; compatibilidad y vigencia.
- **06:** tarifas/descuentos/Partner; cálculo decimal y precedencia una vez aprobada.
- **07/08:** WS CF/campañas/ítems/explorador; fixture diferenciada de contrato real; selección no reserva.
- **09:** cotización/documentos/envío; versiones inmutables y envío no reserva.
Cada slice usa API interna y documenta ownership.

### DEV-10 — Reserva y concurrencia
Aprobar ADR-07 primero. Escribir pruebas PostgreSQL para doble confirmación concurrente, límite, idempotencia, cambio/cancelación y conservación del estado previo ante fallo. Unitarias cubren reglas aislables; mocks no prueban semántica del motor. Implementar transacción/restricciones aprobadas; refactorizar en verde.

### DEV-11..DEV-17 — Operación y aceptación
- **11/12:** creación idempotente del plan, tareas, transiciones, evidencia y cierre.
- **13/14:** notificación reintentable y finanzas independientes; fallo tras commit no revierte reserva.
- **15:** autorización por alcance antes de paginar, agregar o exportar.
- **16:** solo con aprobación; límites de permisos/datos y flujo manual disponible.
- **17:** aceptación, carga/recuperación con objetivos aprobados; mocks no acreditan integración completa.

No se intercala otra etapa. Recorrido vertical §13 es referencia propuesta de arquitectura, no alcance aprobado.

## Dependencias y riesgos
- ADR-01 Java/Spring Boot y reproducibilidad; build usa HEAD/latest remotos.
- ADR-02/03 estándar CI/seguridad, operación, despliegue, recuperación.
- ADR-04 Gateway/CORS/secretos.
- ADR-05 migraciones compartidas.
- ADR-06 Keycloak y capacidad/alcance.
- ADR-07 concurrencia, fecha/zona, idempotencia y cancelación antes de DEV-10.
- ADR-08 contratos/propietarios de WS CF, archivos, correo/Flux.
- ADR-09 IA pendiente.
- Entidades/repositorios heredados en client requieren ownership por slice.
- Confirmar tarea integration-test y CI.

## Criterios de validación
- Cada cambio ligado a criterio y prueba escrita antes de implementación.
- No se altera orden/alcance DEV-01..17.
- Sin ciclos nuevos o acceso persistente transversal no documentado.
- Sin entidad JPA como contrato público.
- Riesgos dependientes de PostgreSQL probados con PostgreSQL.
- Mocks y propuestas ERD identificados; decisiones pendientes no se cierran implícitamente.

## Complejidad
Sin excepciones constitucionales que justifiquen módulos físicos, microservicios o abstracciones adicionales.
