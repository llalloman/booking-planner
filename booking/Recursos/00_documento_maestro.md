# Documento maestro — CF Media Booking Planner

**Versión de trabajo:** 0.1 · **Fecha:** 10/11/2026  
**Estado:** borrador consolidado para revisión. No representa aprobación de CF, DDL ejecutable ni certificación de integraciones.

## 1. Propósito y alcance

Este documento reúne lo revisado hasta ahora sobre el proyecto: arquitectura, tecnologías, dominios, flujo principal, entidades/tablas, auditoría, hallazgos, pendientes y siguientes entregables. Sirve como punto único de entrada; el diagrama completo con atributos y la transcripción permanecen en anexos enlazados.

El proyecto busca una plataforma interna para administrar, buscar, comercializar, cotizar, reservar, ejecutar y medir inventario publicitario físico, digital, editorial, sonoro, promocional y consumible de CF.

### Fuentes y precedencia

1. El Markdown inicial de entrega del 05/11 es la línea base consolidada disponible. Sus categorías Definido, Propuesto y Pendiente CF se conservan.
2. La reunión del 29/10 aporta evidencia de lo expresado oralmente; no se reconstruyen segmentos inaudibles.
3. El diseño del compañero es una propuesta técnica; sus decisiones no se convierten por sí solas en requisitos de CF.
4. Las decisiones y convenciones expresas del usuario se aplican a este trabajo.

Las carpetas referenciadas S1–S7 no existen en el material disponible; por ello el Markdown inicial se usa como consolidado. No se ha verificado en vivo Figma, los servicios CF, Keycloak, repositorios ni infraestructura.

## 2. Estado de tecnologías

| Capa | Versión/tecnología de trabajo | Estado |
|---|---|---|
| Frontend | Angular 22 | Solicitada por el usuario; falta fijar patch y comprobar compatibilidad del conjunto final de paquetes. |
| Node.js | 24.22.1 | Versión indicada por el usuario para construcción/herramientas del frontend. |
| Componentes Angular | Paquetes oficiales necesarios; Material/CDK y Spike Admin según especificación visual | Usar solo los paquetes requeridos por las funciones; no instalar todo el ecosistema indiscriminadamente. |
| Backend | Java 21 candidato | Recomendación de trabajo; confirmar estándar de CF y runtime/despliegue. |
| Spring Boot | 3.5.x propuesto por compañero; otra línea 4.x fue recomendada previamente | No decidido. La frase “Spring Boot 25” necesita aclaración antes de fijar el framework. |
| Base de datos | PostgreSQL 18 | Versión mayor indicada por el usuario; patch y configuración corresponden a infraestructura CF. |
| Identidad | Keycloak CF 26.6.0 | Versión comunicada por el usuario; realm, clientes, claims, roles y ambientes siguen pendientes. |
| Asistencia | Python, versión pendiente | Propuesta de servicio separado; no es autoridad transaccional. |

Las versiones anteriores son el estado de conversación, no una matriz de compatibilidad aprobada. El JDK que ejecute Keycloak administrado por CF es independiente del JDK de la API.

## 3. Arquitectura lógica propuesta

```mermaid
flowchart LR
    PERSONA[Usuario interno]
    subgraph SISTEMA[CF Media Booking Planner]
        WEB[Aplicación web<br/>Angular 22<br/>Spike Admin + Angular Material/CDK]
        API[Backend modular<br/>Java 21 + Spring Boot por decidir<br/>API, permisos y reglas]
        IA[Asistencia<br/>Python por decidir<br/>Interpreta y explica]
        DB[(PostgreSQL 18<br/>Fuente de verdad)]
    end
    KC[Keycloak CF 26.6.0]
    WS[WS clientes/proveedores CF]
    EXT[Correo y Flux]
    FILES[Almacenamiento privado<br/>Proveedor pendiente]
    MODEL[Vertex AI / Gemini<br/>Pendiente de contrato]
    PERSONA -->|HTTPS| WEB
    WEB -.->|OIDC Authorization Code + PKCE| KC
    WEB -->|REST/JSON + Bearer| API
    API -.->|issuer y claves públicas para validar JWT| KC
    API -->|SQL y transacciones| DB
    API -.->|Consulta, contrato pendiente| WS
    API -.-> EXT
    API -.-> FILES
    API -.-> IA
    IA -.-> MODEL
```

**Lectura:** Angular autentica al usuario mediante Keycloak como cliente público con PKCE; envía el access token a Java. Spring Security valida el token y Java aplica autorización/alcance en cada operación. Keycloak autentica, pero no confirma reservas. Java controla reglas y transacciones con PostgreSQL. Python/IA no accede por SQL libre, no escribe en la base ni confirma operaciones. Las flechas discontinuas son contratos externos por cerrar.

El diseño preferido para iniciar es un monolito modular Java; no se ha aprobado desplegar cada módulo como microservicio. Node se usa como herramienta de build, no como backend en ejecución. Almacenamiento de binarios, correo, Flux, WS CF y proveedor de IA necesitan contratos y ambientes CF.

## 4. Módulos y responsabilidades

| Módulo | Responsabilidad |
|---|---|
| Acceso | Identidad Keycloak, permisos por capacidad y alcance. |
| Organización | País, compañía, sucursal, formato, local, emplazamiento, plataforma y territorio. |
| Inventario | Canales, medios, variantes, activos, vigencias, periodos, capacidad, bloqueos y paquetes. |
| Tarifas | Precios de referencia, reglas versionadas, descuentos y comisiones internas de Partner. |
| Comercial | Clientes CF referenciados, campañas, ítems, clasificación, versiones y cotizaciones. |
| Reserva | Confirmación, asignaciones, ocupación, cambios y cancelaciones. |
| Documentos | Metadatos, archivos privados, documentos de campaña y versiones. |
| Operación | Planes, revisiones, componentes, frentes, tareas, evidencias, incidencias, retiros y cierres. |
| Finanzas | Condición financiera y referencias manuales/externas, separadas de documentos y operación. |
| Notificaciones | Eventos/notificaciones, entregas, reglas, preferencias y plantillas. |
| Auditoría y sistema | Eventos técnicos, actividad, outbox e idempotencia. |
| Reportes e integración | Exportaciones, salud de integraciones e interacción de asistencia. |

## 5. Flujo principal

### Buscar y cotizar

1. Angular envía filtros; Java autentica y aplica el alcance del usuario.
2. Java consulta inventario, capacidad y tarifas.
3. La búsqueda, preselección y cotización **no bloquean** inventario.
4. La cotización conserva una fotografía económica versionada; enviarla no confirma una reserva.

### Confirmar reserva

1. Java valida usuario, permiso, alcance, revisión esperada, versión económica y fechas.
2. Dentro de PostgreSQL vuelve a validar disponibilidad, demanda agregada y concurrencia.
3. Persiste reserva, asignaciones, condición inicial, fotografía y plan operativo inicial en forma consistente.
4. En la misma transacción registra los eventos para correo/Flux/notificaciones; los efectos externos se procesan después del commit y se reintentan sin duplicar.
5. Un conflicto no debe dejar una reserva parcial silenciosa. Una repetición idempotente devuelve el resultado original.

La estrategia exacta de intervalos, bloqueos, concurrencia, paquetes indivisibles y cancelación todavía requiere decisiones/ADR.

## 6. Inventario de tablas identificado

El diseño del compañero enumera 90 tablas detalladas; su resumen dice aproximadamente 95 y los subtotales suman 96. Esta lista es un inventario de trabajo, no una aprobación del conteo ni del esquema físico.

| Módulo | Tablas propuestas con convención de trabajo `SSBKPT...` |
|---|---|
| Acceso (6) | `SSBKPTUSUARIO`, `SSBKPTROL`, `SSBKPTCAPACIDAD`, `SSBKPTROLCAPACIDAD`, `SSBKPTCONCESIONROL`, `SSBKPTALCANCE` |
| Organización (9) | `SSBKPTPAIS`, `SSBKPTCOMPANIA`, `SSBKPTSUCURSAL`, `SSBKPTFORMATO`, `SSBKPTTERRITORIO`, `SSBKPTCONTEXTO`, `SSBKPTUBICACION`, `SSBKPTPLATAFORMA`, `SSBKPTRESPONSABLE` |
| Inventario (16) | `SSBKPTUNIDAD`, `SSBKPTCANAL`, `SSBKPTCANALATRIBUTO`, `SSBKPTMEDIO`, `SSBKPTMEDIOCONTEXTO`, `SSBKPTVARIANTE`, `SSBKPTVARIANTECONTEXTO`, `SSBKPTACTIVO`, `SSBKPTACTIVOCONTEXTO`, `SSBKPTPERIODO`, `SSBKPTCIERREPERIODO`, `SSBKPTCAPACIDADINVENTARIO`, `SSBKPTBLOQUEO`, `SSBKPTPAQUETE`, `SSBKPTVERSIONPAQUETE`, `SSBKPTCOMPONENTEPAQUETE` |
| Tarifas (7) | `SSBKPTPRECIOREFERENCIA`, `SSBKPTREGLATARIFA`, `SSBKPTVERSIONREGLATARIFA`, `SSBKPTPOLITICADESCUENTO`, `SSBKPTPARTNER`, `SSBKPTCOMISIONPARTNER`, `SSBKPTHISTORIALCOMISION` |
| Comercial (15) | `SSBKPTCLIENTECF`, `SSBKPTDEPARTAMENTO`, `SSBKPTCLASIFICACIONAUX`, `SSBKPTSECTOR`, `SSBKPTCAMPANIA`, `SSBKPTTERCEROCAMPANIA`, `SSBKPTCONTACTOCAMPANIA`, `SSBKPTPARTICIPANTECAMPANIA`, `SSBKPTITEMCAMPANIA`, `SSBKPTRANGOITEM`, `SSBKPTHISTORIALCLASIFICACION`, `SSBKPTVERSIONCAMPANIA`, `SSBKPTLINEAVERSION`, `SSBKPTCOTIZACION`, `SSBKPTENVIOCOTIZACION` |
| Reserva (6) | `SSBKPTRESERVA`, `SSBKPTASIGNACION`, `SSBKPTOCUPACIONACTIVO`, `SSBKPTCAMBIORESERVA`, `SSBKPTANULACION`, `SSBKPTLINEAANULACION` |
| Documentos (3) | `SSBKPTARCHIVO`, `SSBKPTDOCUMENTO`, `SSBKPTVERSIONDOCUMENTO` |
| Operación (15) | `SSBKPTPLANOPERATIVO`, `SSBKPTVERSIONPLAN`, `SSBKPTCOMPONENTEPLAN`, `SSBKPTPLANTILLA`, `SSBKPTTAREAPLANTILLA`, `SSBKPTFRENTE`, `SSBKPTTAREA`, `SSBKPTASIGNACIONTAREA`, `SSBKPTDEPENDENCIATAREA`, `SSBKPTLISTACONTROL`, `SSBKPTEVIDENCIA`, `SSBKPTEVIDENCIAARCHIVO`, `SSBKPTINCIDENTE`, `SSBKPTRETIRO`, `SSBKPTCIERREOPERATIVO` |
| Finanzas (1) | `SSBKPTREFERENCIAFINANCIERA` |
| Notificaciones (5) | `SSBKPTPLANTILLANOTIFICACION`, `SSBKPTREGLANOTIFICACION`, `SSBKPTPREFERENCIANOTIFICACION`, `SSBKPTNOTIFICACION`, `SSBKPTENTREGANOTIFICACION` |
| Auditoría/sistema (4) | `SSBKPTAUDITORIA`, `SSBKPTNOTAACTIVIDAD`, `SSBKPTOUTBOX`, `SSBKPTIDEMPOTENCIA` |
| Reportes/integración (3) | `SSBKPTEXPORTACION`, `SSBKPTSALUDINTEGRACION`, `SSBKPTINTERACCIONIA` |
| **Total identificado (90)** | El resumen de módulos del compañero totaliza 96; reconciliar antes de cerrar el catálogo. |

### Atributos y convención CF

En el ERD se incorporan `USUARIOREGISTRO`, `FECHAREGISTRO`, `USUARIOMODIFICACION` y `FECHAMODIFICACION` en todas las tablas, más `REVISION` para entidades mutables. La tabla `SSBKPTAUDITORIA` incluye además `FECHAAUDITORIA`. En registros históricos append-only no se deben alterar los valores tras su creación.

Los nombres de tabla/columna y los tipos siguen siendo propuestas para este borrador. Confirmar con CF los tipos de PK/FK, longitudes, nulabilidad y reglas de auditoría. PostgreSQL convierte identificadores no entrecomillados a minúsculas; si se requieren mayúsculas físicas como `SSBKPTCANAL`, se debe decidir el uso consistente de identificadores citados. [Documentación PostgreSQL 18: identificadores](https://www.postgresql.org/docs/18/sql-syntax-lexical.html).

## 7. Alineación y discrepancias principales

### Alineado con la línea base

- Backend modular y fuente de verdad Java/PostgreSQL.
- WS CF como maestro de clientes, sin alta local alternativa.
- Cotización sin bloqueo y reserva solo al confirmar.
- Versiones económicas inmutables, historial, auditoría e idempotencia como respuestas técnicas razonables.
- Separación de estado comercial, estado operativo y condición financiera.
- Plan operativo generado desde la confirmación y efectos externos reintentables post-commit.

### Contradicciones o puntos por definir

- **Activo/variante:** el Markdown posterior indica variante obligatoria; el audio describe pantalla LCD sin variante comercial. Dejar la cardinalidad provisional hasta que CF explique ese caso.
- **Revistas y capacidad:** edición, medias páginas, unidades y cantidades requieren cerrar el modelo de capacidad; la reunión reconoce excepciones por resolver.
- **Fechas:** inclusividad, franjas y zona de servicio siguen P-07. No fijar rangos finales por supuesto.
- **Tarifas:** precedencia, descuentos, sugerida cero, impuestos, redondeo y comisión siguen P-04.
- **Paquetes:** confirmar demanda agregada, clasificación por componente, indivisibilidad y distribución de precio.
- **Finanzas:** confirmar cómo diferenciar factura, pago, pago parcial, nota de crédito, anulación y sustitución. `TIPOMOVIMIENTO` es un campo candidato, no un acuerdo.
- **Permisos:** claims Keycloak, roles, alcances y rol financiero siguen P-06/P-14.
- **Operación:** la propuesta tiene estructura útil, pero faltan transiciones, excepciones, plantillas, SLA y evidencia autorizada P-08/P-10.
- **Integraciones:** contratos WS CF, correo/Flux, archivos y asistencia siguen pendientes P-05/P-11/P-12/P-16.
- **Duplicidad/planimetría:** no incluir la integración Habituvi como alcance de esta fase; la reunión la deja para después.
- **Conteo:** 90 tablas detalladas frente a subtotales de 96; no inventar entidades para cuadrar el número.

### Observaciones técnicas

- Un `CHECK` no garantiza sumas/reglas que dependen de otras filas; definir una garantía transaccional adecuada.
- Revisar exclusiones temporales cuando algunos ámbitos son `NULL` y las relaciones polimórficas que no tienen FK real.
- Definir una única reserva lógica por campaña y proteger la ocupación frente a asignaciones y bloqueos.
- No todas las funciones requieren tabla. Vistas de métricas, pantallas, filtros y APIs no deben convertirse automáticamente en entidades persistentes.

## 8. Pendientes CF del Markdown inicial

| ID | Decisión/insumo |
|---|---|
| P-01 | Catálogo real de canales, medios, variantes, recursos, capacidades y unidades. |
| P-02 | Organización, ubicaciones/plataformas, coordenadas y movilidad. |
| P-03 | Departamentos, clasificación auxiliar y sectores. |
| P-04 | Tarifas, precedencia, máximos, sugerida cero, impuestos y comisiones. |
| P-05 | Contrato/pruebas WS clientes-proveedores y cobertura Partner. |
| P-06 | Keycloak, claims y composición permisos/alcance. |
| P-07 | Fechas inclusivas, franjas, zona de servicio y precisión por unidad. |
| P-08 | Transiciones y autoridad de excepciones. |
| P-09 | Cancelación parcial, indivisibilidad, devolución y penalidades. |
| P-10 | Plantillas, evidencias, retiros, SLA y multas. |
| P-11 | Correo/Flux, destinatarios, preferencias y escalamiento. |
| P-12 | Archivo: proveedor, tipos, tamaños, retención y permisos. |
| P-13 | Fórmulas, elegibilidad, imputación e interanual de reportes. |
| P-14 | Permiso financiero y alcance de referencias/pagos iniciales. |
| P-15 | Versiones/licencias, volumetría, SLA, entornos y recuperación. |
| P-16 | IA: región/modelo, datos autorizados, coste e histórico. |
| P-17 | Cobertura y aprobación del Figma vigente. |
| P-18 | Equipo, dedicación, responsables y cronograma revalidado. |

No todos bloquean el ERD conceptual. Los que alteran cardinalidad, restricciones, cálculo, permisos o estados deben resolverse antes de congelar el esquema físico y los contratos productivos.

## 9. Orden acordado para continuar

1. Trazar los requisitos del Markdown y cada AC-01…26 contra interfaz, API, regla, datos, permiso y prueba.
2. Reconciliar el inventario de 90/96 tablas y justificar cada entidad.
3. Cerrar primero las decisiones de inventario, unidad/periodo, precio, reserva y permisos que cambian las relaciones.
4. Revisar el ERD completo por módulo; luego normalizar atributos y tipos CF.
5. Cerrar diagrama de contenedores/despliegue, decisiones técnicas, OpenAPI, matriz de permisos/transiciones e integraciones.
6. Alinear QA con criterios AC; incluir PostgreSQL real en concurrencia y pruebas de permisos E2E.
7. Revalidar cronograma con equipo, dedicación e infraestructura antes de comprometer fecha de salida.

## 10. Artefactos detallados

- [Arquitectura de referencia y diagrama C4](./arquitectura_cf_media_booking_planner_v0_1.md)
- [ERD por módulos con atributos](./erd_cf_media_booking_planner_v0_1.md)
- [Matriz de alineación integral](./matriz_alineacion_integral_cf_media_booking_planner.md)
- [Transcripción y contraste de reunión](./transcripcion_y_resumen_cf_media.md)
- [Transcripción SRT con marcas de tiempo](./transcripcion_cf_media.srt)

Este documento maestro consolida el estado actual; cuando se cierre una decisión, actualizar aquí el estado y registrar su fuente/fecha antes de modificar ERD, arquitectura o contratos.
