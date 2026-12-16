# Contrato de integración del frontend

El backend `bkp-root` implementa las reglas y expone los DTO; el frontend `starterkit` consume el contrato público. Este documento coordina ambos extremos y no aprueba rutas nuevas.

**Estado:** reglas de diseño propuestas. Endpoints, payloads y roles concretos requieren OpenAPI/matriz aprobados por CF/backend.

## Límites

1. Angular consume exclusivamente API pública documentada; no comparte paquetes Java ni accede a persistencia.
2. Keycloak autentica; backend resuelve autorización efectiva con capacidad y alcance. Guard, menú y botones no son controles de seguridad.
3. API key privada o secreto nunca se configura en Angular. Si Gateway exige secreto, lo agrega gateway/componente servidor autorizado.
4. Cada servicio de frontend depende de una interfaz/adaptador estable para poder intercambiar transporte real y fixture de desarrollo.
5. La fixture indica `demo/simulado`, se limita a desarrollo/pruebas y falla cerrada al intentar activarla en producción.
6. DTO/errores/revisiones/paginación se derivan de contrato; este documento no crea rutas orientativas.
7. Estados de UI se derivan del resultado HTTP/contrato: carga, vacío, validación, 401/403, conflicto, indisponibilidad, reintento y éxito confirmado.
8. No reintentar automáticamente mutaciones no idempotentes sin clave/contrato de idempotencia.
9. Buscar, seleccionar, editar campaña y cotizar no reservan inventario. Solo respuesta autorizada de backend informa reserva confirmada.
10. El frontend evita persistir o registrar tokens/datos sensibles en logs, analítica o fixtures.

## Criterios de integración real

Por cada dependencia registrar OpenAPI/contrato, ambiente, propietario, roles/cuentas de prueba, configuración CORS/TLS, errores/revisiones/idempotencia y fecha de validación. La validación mock prueba estados y UX; no acredita autorización, concurrencia, persistencia ni contrato real.

Las integraciones aún pendientes (CF, inventario/tarifas, archivos, correo/Flux, reportes, IA/mapas) no se consideran conectadas hasta probar contra ambiente real de prueba. El contrato del frontend no presume su endpoint.

## Acuerdo por capacidad de extremo a extremo

Antes de cada DEV, registrar responsable, versión de OpenAPI, operaciones y DTO, validaciones, autenticación, capacidad y alcance, errores y conflictos, paginación, revisión/idempotencia cuando aplique, datos de prueba y compatibilidad. Java debe validar reglas y autorización en cada operación; Angular muestra estados derivados de las respuestas. Una prueba de contrato verifica proveedor y consumidor, y la integración real comprueba permisos, persistencia y resultados. Para reserva, el contrato de conflicto/idempotencia requiere ADR-07 y pruebas concurrentes con PostgreSQL real. Las llamadas WS CF/correo/Flux requieren contrato, responsable y ambiente externo aprobados.

## Inventario inicial de rutas y estado observado (T003)

Revisión de código local del 2026-12-09, contrastada con `Recursos/analisis-frontend-sdd.md`. La existencia de una ruta o pantalla no acredita persistencia, autorización ni datos de producción.

| Superficie | Archivos de entrada | Estado y datos |
|---|---|---|
| Sesión, inicio y perfil | `starterkit/src/app/app.routes.ts`, `core/auth/session.service.ts`, `pages/perfil/` | Rutas protegidas y sesión Keycloak existentes; perfil/preferencias HTTP dependen del backend y ambiente; autenticación local reportada como funcional, sin revalidación real en este inventario. |
| Inicio, buscador y campañas | `pages/starter/`, `pages/buscador/`, `pages/campanas/` | Rutas existentes. Inicio y buscador muestran ejemplos identificados solo con modo simulado explícito fuera de producción; sin fuente real muestran estado vacío o servicio no conectado. Los filtros reales siguen pendientes. Campañas muestra datos ilustrativos solo en modo simulado; en modo real informa que no está conectado. El backend tiene implementación parcial de borradores, sin acreditar reservas o cotizaciones completas. |
| Inventario | `pages/inventario/inventario.routes.ts`, `inventario-datos.ts` | Rutas resumen, canales, medios, activos, periodos y paquetes. Los datos locales de muestra se muestran solo con simulación explícita fuera de producción; sin fuente real se presenta estado vacío. |
| Operación | `pages/operacion/operacion.routes.ts`, `operacion-adaptador.ts` | El componente principal y los flujos contextuales presentan ejemplos solo con simulación explícita fuera de producción; sin fuente real muestran vacío. La conexión con el servicio sigue pendiente. |
| Reportes | `pages/reportes/` | Las cifras de ejemplo se muestran solo con simulación explícita fuera de producción; en modo real se informa que el servicio no está conectado. Las fórmulas, fuentes y la comprobación de estados independientes siguen pendientes. |
| Navegación heredada | `layouts/full/vertical/header/header.component.html`, `layouts/full/full.component.html` | La cabecera de plantilla contiene `/theme-pages/faq` y otros enlaces ilustrativos, pero no está montada en el layout principal actual, que usa su propia cabecera. No se acreditan esos destinos; revisar superficies activas y alternativas antes de cerrar T023. |

Los JSON en `starterkit/docs/sdd-mocks/` son fixtures no conectados como servicios. La disponibilidad de contratos externos, permisos, responsables y ambientes sigue pendiente de verificación con CF.

## Trazabilidad de pantallas existentes (T027)

La referencia de diseño procede del inventario de `Recursos/analisis-frontend-sdd.md`, sección «Inventario de rutas y pantallas». Identifica recursos Figma por nombre; la versión aprobada y la fidelidad visual siguen pendientes de confirmación. Las pruebas indicadas son locales y no acreditan integración o autorización real.

| Requisito | Ruta y componentes | Diseño inventariado | Estado y evidencia local |
|---|---|---|---|
| Historia 1 y requisito de inicio con fuente y alcance | `/starter`; `starter/starter.component.ts` y `.html` | HOME-01 | Métricas simuladas identificadas; sin fuente real se muestra vacío. `starter.component.spec.ts`; datos y alcance reales pendientes. |
| Historia 3; AC-03, AC-11 y AC-22: consulta y selección sin reservar | `/buscador`; `buscador/buscador.component.ts` y `.html` | BUS-00 a BUS-04, EXPORT-01 | Ejemplos solo en simulación; modo real informa servicio no conectado. Selección de ejemplo no reserva; ubicación y fechas no filtran resultados reales. `buscador.component.spec.ts`; contrato y búsqueda reales pendientes. |
| Historia 3; AC-03 y AC-13: cotización sin reserva ni envío implícito | `/campanas`; `campanas/campanas.component.ts` y `.html` | CAM-01 a CAM-11 | Ejemplos solo en simulación, con generación y confirmación deshabilitadas; modo real informa servicio no conectado. `campanas.component.spec.ts`; conflicto y confirmación real pendientes T040/T045. |
| Historia 1; DEV-04/05: visualizar inventario, periodos y paquetes | `/inventario/{resumen,canales,medios,activos,periodos,paquetes}`; `inventario/inventario.routes.ts` y `inventario.component.ts` | INV2-01, CAN2-01/02, MED2-01 a 04, AST2-01/02, PER2-01 a 04 y PAQ2-01 a 05 | Datos de ejemplo solo en simulación; modo real vacío. `inventario.component.spec.ts`; capacidad, disponibilidad y contratos pendientes. |
| Historia 1; DEV-11/12: consultar planes y operación | `/operacion/{centro,trabajo,calendario,planes,equipo,configuracion}` y rutas contextuales en `operacion/operacion.routes.ts`; `operacion.component.ts`, `flujo-operativo/flujo-operativo.component.ts` | OPE2-01 a OPE2-18 y OPE3, según ruta inventariada | Datos de ejemplo servidos por `operacion-adaptador.ts`; modo real vacío. Pruebas `operacion.component.spec.ts`, `flujo-operativo.component.spec.ts` y `operacion-adaptador.spec.ts`; sin envío ni persistencia real. |
| Historia 3; DEV-15 y AC-20/21/23/24: reportes y exportación autorizados | `/reportes`; `reportes/reportes.component.ts` y `.html` | MON, DASH, LOC y ventanas de apoyo | Cifras fijas identificadas en simulación; modo real informa servicio no conectado. Filtros de ejemplo no recalculan; exportación real, fuentes, fórmulas y autorización pendientes. `reportes.component.spec.ts`. |

## Registro de integraciones y decisiones (T005)

Revisión documental y local del 2026-12-09. «Responsable pendiente» indica que no se encontró una asignación aprobada; no implica que el equipo correspondiente haya aceptado la responsabilidad.

| Dependencia | Contrato y ambiente observados | Responsable | Bloqueo para integración real |
|---|---|---|---|
| Keycloak y perfil | Configuración de desarrollo local y cliente de perfil existentes; producción sin configuración completa. | Pendiente de asignación por CF. | Realm, claims, cuentas, permisos, alcance y ambientes aprobados; ADR-06. |
| API y gateway | Existen controladores y consumidores locales; no se dispone aquí de un contrato integral aprobado por capacidad. | Pendiente de asignación por CF/backend. | OpenAPI acordado, CORS, TLS y política de secretos; ADR-04. |
| WS CF | Contrato y ambiente externos no entregados en los insumos revisados. | Pendiente de asignación por CF. | Operaciones, autenticación, datos y acceso de prueba; ADR-08. |
| Archivos | Existe conector backend; su presencia no acredita integración del flujo Booking. | Pendiente de asignación por CF. | Contrato, almacenamiento, validación y ambiente; ADR-08. |
| Mensajería, correo y Flux | Sin contrato o ambiente verificado para Booking. | Pendiente de asignación por CF. | Contrato, reintentos, idempotencia y acceso de prueba; ADR-08. |
| Despliegue y migración compartida | Build local disponible; infraestructura y estrategia compartida no aprobadas. | Pendiente de asignación por CF/operaciones. | Ambientes, CI, recuperación y estrategia de migración; ADR-02, ADR-03 y ADR-05. |

La matriz de permisos y transiciones sigue pendiente de aprobación: debe relacionar actor, capacidad, alcance, estado de origen y destino, condiciones y efectos. La sección 13 y los criterios del documento CF orientan la secuencia, pero no aprueban automáticamente las transiciones. ADR-01 sigue pendiente para versiones y reproducibilidad; ADR-07 para fechas, concurrencia, idempotencia y cancelación; ADR-09 para IA. El estado y contenido resumido de ADR-01 a ADR-09 se encuentran en `specs/001-modularizacion-backend-java/research.md`.

## Plantilla común de ficha por DEV (T169)

- DEV y fuentes: requisitos y criterios de aceptación aplicables.
- Responsable y propietario del dominio: pendiente de asignación o nombre confirmado.
- Rutas y entidades reales; operaciones, campos, DTO y versión del contrato.
- Archivos exactos frontend/backend y consumidores existentes.
- Permisos, alcance, transiciones, errores y compatibilidad.
- Pruebas de dominio, contrato, UI e integración y evidencia.
- UUID, auditoría, baja lógica y migración: indicar aplicabilidad, justificación y estrategia aprobada.
- Ambiente, decisiones, dependencias y bloqueos, con responsables de resolución.

### Ficha DEV-01: entornos, CI y migraciones (T171)

| Campo | Estado y evidencia |
|---|---|
| Fuente y aceptación | `Recursos/CF_MEDIA_ESPECIFICACIONES_INICIO_DESARROLLO_2026-11-05.md`, §13, y `spec.md`, fila DEV-01: compilar, desplegar en prueba y aplicar migración reproducible. |
| Responsable | Pendiente de asignación por CF para infraestructura, CI y administración de datos. |
| Rutas, entidades y operaciones | No crea operaciones comerciales ni entidades propias. Las rutas Angular existentes están en `starterkit/src/app/app.routes.ts`; el esquema físico real aún debe verificarse. |
| Archivos | `starterkit/src/environments/environment.ts`, `environment.development.ts`, `src/app/core/config/booking-config.ts`, `src/app/app.config.ts`; `bkp-root/settings.gradle`, `build.gradle`, `gradle/wrapper/gradle-wrapper.properties` y `README.md`. El destino de migraciones compartidas está pendiente de decisión. |
| Campos y contrato | Configuración pública de API y Keycloak y modo de datos; no define DTO, versión ni rutas API nuevas. Los valores productivos aprobados están pendientes. |
| Permisos | No crea permisos de negocio; acceso a ambientes y cambios de esquema requiere responsables y controles operativos aprobados. |
| Pruebas | Pruebas y build locales documentados en `quickstart.md`; faltan aplicación, repetición y recuperación de migración y despliegue de prueba reales (T188, T016, T017). |
| UUID, auditoría y baja | No aplica a configuración y despliegue por no crear entidades; cualquier entidad de una migración posterior se evalúa en su ficha correspondiente. |
| Migración y recuperación | Aplicables al cierre de DEV-01. Esquema real, herramienta, recuperación, entorno y responsables pendientes de aprobación; no generar DDL desde el ERD propuesto. |
| Bloqueos | ADR-01 a ADR-05, estándar CI/seguridad, infraestructura, esquema y estrategia compartida pendientes. Los fundamentos locales pueden avanzar con sus dependencias. |


### Ficha DEV-02: sesión y autorización (T172)

| Campo | Estado y evidencia |
|---|---|
| Fuentes y aceptación | `Recursos/CF_MEDIA_ESPECIFICACIONES_INICIO_DESARROLLO_2026-11-05.md`, §13 DEV-02 y AC-20; `spec.md` y `plan.md` de esta funcionalidad. Dos organizaciones y roles combinados deben conservar el alcance de cada concesión; no deben exponerse datos ajenos por ID, filtros, agregados o exportaciones. |
| Responsables y propiedad | Asignación pendiente de CF para identidad/Keycloak, matriz de capacidades, propiedad de autorización y administración de datos; no se infiere aprobación de los responsables a partir del código. |
| Rutas y operaciones existentes | Frontend: `/sesion/cerrada`, `/sesion/error`, `/perfil` y rutas protegidas de `src/app/app.routes.ts`. Backend: `POST /api/v1/me/profile`, `GET /api/v1/me/capabilities`, `GET /api/v1/me/enterprises`, `GET /api/v1/me/subsidiaries`, `GET` y `PUT /api/v1/me/preferences`; el contexto base se configura por ambiente. El endpoint de perfil y la cadena Keycloak local están sujetos al perfil `CONSOLA` y su propiedad de habilitación. |
| Entidades y campos reales | `UserEntity` contiene UUID, identidad externa y estado; `RoleEntity`, `RoleCapabilityEntity` y `UserRoleAssignmentEntity` modelan rol, capacidad, empresa y alcance de empresa/filial. `UserResponse`, `EnterpriseCapabilityResponse` y `PreferencesRequest`/`PreferencesResponse` son contratos existentes; las preferencias incluyen `commercialNotifications`, `dailySummary`, `inventoryAlerts` y versión. La compatibilidad y aprobación definitiva de campos/claims están pendientes. |
| Archivos frontend | `starterkit/src/app/core/auth/session.service.ts`, `auth.guard.ts`, `preferencias-auth.interceptor.ts`, `current-user.service.ts`; `starterkit/src/app/pages/perfil/perfil.component.ts`, `perfil.component.html`, `preferencias.service.ts`; configuración en `src/app/app.config.ts` y `src/environments/`. |
| Archivos backend | `bkp-root/bkp-root-core/src/main/java/ec/com/smx/bkp/role/service/CapabilityAuthorizationService.java` y `role/repository/CapabilityAuthorizationRepository.java`; entidades en `bkp-root-client/src/main/java/ec/com/smx/bkp/role/entity/` y `user/entity/`; controladores `bkp-root-services/src/main/java/ec/com/smx/bkp/controller/user/`, `controller/preferences/` y configuración `config/LocalKeycloakCatalogSecurityConfiguration.java`. Campañas usa `bkp-root-core/src/main/java/ec/com/smx/bkp/campaign/service/CampaignAccessPolicy.java`. |
| Permisos, transiciones y errores | El backend verifica capacidad y alcance en los servicios existentes; la matriz actor/capacidad/alcance y los claims definitivos están pendientes de CF. La prueba de campañas observa 401 sin autenticación, 403 al denegar creación y 404 para ID fuera de alcance. Preferencias distingue 401, 403 y 409 en UI. Estos ejemplos no aprueban el comportamiento de todos los endpoints ni las transiciones de negocio. |
| Pruebas y evidencia | `starterkit/src/app/core/auth/session.service.spec.ts`, `auth.guard.spec.ts`, `preferencias-auth.interceptor.spec.ts`, `pages/perfil/perfil.component.spec.ts`; `bkp-root-core/src/test/java/ec/com/smx/bkp/security/CapacityScopeAuthorizationTest.java` y `bkp-root-services/src/test/java/ec/com/smx/bkp/security/AuthorizationContractTest.java`. Los resultados y sus límites están en `quickstart.md`: Keycloak y partes del contrato REST simulados; capacidad y alcance ejercitados con H2 aislado. Falta verificación integrada real T037 y cobertura completa de AC-20. |
| UUID, auditoría y baja | Son aplicables a usuarios, roles y concesiones existentes por sus entidades y `BookingAuditableEntity`. La sesión se identifica por el sujeto validado; las políticas de auditoría, baja y excepciones heredadas requieren verificación por operación y aprobación. |
| Migración y recuperación | Los cambios de esquema de identidad y autorización requieren comparar el esquema compartido real y una estrategia aprobada con recuperación; H2 y el modelo propuesto no acreditan migración productiva. Responsable y ambiente pendientes de asignación. |
| Bloqueos y dependencias | Pendientes realm, clientes, issuer/audiencia, claims, matriz de permisos y alcance, cuentas de prueba, contratos y ambientes aprobados por CF; estrategia de esquema y migración compartida. Responsables de resolución pendientes; T036 y T037 permanecen abiertas. |


### Ficha DEV-03: organización y catálogos (T173)

| Campo | Estado y evidencia |
|---|---|
| Fuente y aceptación | `Recursos/CF_MEDIA_ESPECIFICACIONES_INICIO_DESARROLLO_2026-11-05.md`, §13 DEV-03 y AC-20; `spec.md` y `plan.md`. Validar contextos local, emplazamiento y plataforma sin exigir local a medios digitales/editoriales; los catálogos y consultas deben respetar el alcance autorizado. |
| Responsables y propiedad | CF debe asignar responsables de datos organizacionales, catálogos, permisos, contratos e infraestructura. La ubicación actual de clases describe implementación observada y no confirma ownership definitivo. |
| Rutas y operaciones existentes | `GET /api/v1/inet/companies` y `GET /api/v1/catalogs/{catalogType}` usan conectores existentes. `/api/v1/countries`, `/api/v1/enterprises`, `/api/v1/regions`, `/api/v1/cities`, `/api/v1/formats`, `/api/v1/establishments` y `/api/v1/subsidiaries` tienen operaciones de listado, consulta, creación, actualización y baja; las listas son paginadas donde lo define el controlador. La disponibilidad y compatibilidad de cada ruta deben validarse con OpenAPI y ambiente acordados. |
| Entidades y DTO | En `bkp-root-client/src/main/java/ec/com/smx/bkp/` existen entidades de país, empresa, región, ciudad, formato, establecimiento y filial. Los DTO de `bkp-root-vo/src/main/java/ec/com/smx/bkp/enterprise/` y `establishment/` incluyen identificador, versión, campos descriptivos, referencias UUID y auditoría; los demás dominios mantienen sus DTO propios. La clasificación y el modelo definitivo de contextos están pendientes; no se deducen entidades nuevas de esta ficha. |
| Archivos frontend | `starterkit/src/app/pages/inventario/inventario.routes.ts`, `inventario.component.ts`, `inventario.component.html` e `inventario-datos.ts`; actualmente la vista usa datos de ejemplo en simulación y no consume estos catálogos como adaptador real. |
| Archivos backend | Servicios y contratos existentes bajo `bkp-root-core/src/main/java/ec/com/smx/bkp/company/`, `catalog/`, `enterprise/`, `establishment/`, `country/`, `region/`, `city/`, `format/` y `subsidiary/`; entidades/repositorios bajo `bkp-root-client/src/main/java/ec/com/smx/bkp/`; controladores correspondientes bajo `bkp-root-services/src/main/java/ec/com/smx/bkp/controller/`. `CatalogAccess` y `CatalogDependencyGuard` son controles existentes sujetos a revisión por caso de uso. |
| Permisos, errores y compatibilidad | Los controladores de empresa y establecimiento invocan actualmente `CatalogAccess.globalContext(request, true)` también en lecturas; esto no equivale a una matriz de capacidad/alcance aprobada. Validar permisos por actor, aislamiento, campos, paginación y errores antes de consumir o ampliar rutas. El contexto y los catálogos de CF necesitan contrato y datos confirmados. |
| Pruebas y criterios | Existen pruebas locales `CompanyServiceTest`, `CatalogServiceTest`, `CountryServiceTest`, `CityServiceTest` y `CatalogConcurrencyIntegrationTest`; el frontend tiene `inventario.component.spec.ts`. T048–T057 requieren completar pruebas de reglas, alcance, contrato y extremo a extremo según matriz y datos aprobados; estas pruebas existentes no acreditan el criterio completo de DEV-03. |
| UUID, auditoría y baja | Aplicables a las entidades organizacionales que extienden `BookingAuditableEntity`: verificar UUID, versión, estado, auditoría y dependientes para cada operación. Los conectores externos de company/catalog no crean por sí solos una entidad local; estos controles se determinan por contrato y caso de uso. |
| Migración y recuperación | El modelo de código y el ERD propuesto no confirman el esquema compartido. Contrastar base autorizada, compatibilidad, migración y recuperación antes de aplicar cambios; responsables y ambiente pendientes de asignación. |
| Bloqueos y dependencias | DEV-02 requiere matriz/claims y validación real; faltan fuentes de datos CF, definiciones de contextos, permisos, versión OpenAPI, ambiente y responsables. T048–T057 no se consideran entregadas. |

### Ficha DEV-04: canales, medios y activos (T174)

| Campo | Estado y evidencia |
|---|---|
| Fuente y aceptación | `Recursos/CF_MEDIA_ESPECIFICACIONES_INICIO_DESARROLLO_2026-11-05.md`, secciones 4 y 13 DEV-04; `Recursos/modelo-base-datos-cf-media-uuid.md`, secciones 8 y 13.3. Canal es taxonomía; medio define modelo y contextos; el activo representa inventario. |
| Responsables y propiedad | Dominio candidato `inventory`; responsables funcionales, datos CF y autorización pendientes de asignación. |
| Operaciones y rutas | El frontend dispone de vistas demo en `/inventario`; no se ha acordado contrato REST de canales, medios o activos. Las rutas y DTO reales quedan por definir. |
| Entidades y campos | `inventory/entity/ChannelEntity.java` modela canal; `ChannelAttributeEntity.java` sus etiquetas; `MediaEntity.java` y `MediaContextEntity.java` modelan medio y sus tipos de contexto; `VariantEntity.java` modela variante, medio y unidad opcional. Las entidades heredan auditoría. `unit/entity/UnitEntity.java` existe; activo aún no tiene entidad equivalente. Reglas, nulabilidad restante, precisión de medidas y unicidad de negocio requieren definición. |
| Archivos | Backend: `bkp-root-client/src/main/java/ec/com/smx/bkp/inventory/entity/ChannelEntity.java` y `bkp-root-core/src/test/java/ec/com/smx/bkp/inventory/ChannelEntityMappingTest.java`; frontend: `starterkit/src/app/pages/inventario/inventario.component.ts`, `inventario.component.html` e `inventario-datos.ts`. |
| Permisos y compatibilidad | Pendientes matriz de capacidad/alcance y contrato de catálogo CF; no se exponen nuevas operaciones desde este mapeo. |
| Pruebas y aceptación | Las pruebas H2 comprueban persistencia y dependencias; `InventoryPostgresIntegrationTest` crea un esquema aislado en PostgreSQL local y verifica creación de entidades, referencia UUID, cinco FK y cinco índices. Faltan pruebas completas de reglas de medios, autorización, contrato y consumidor T058–T066. |
| UUID, auditoría y baja | UUID y auditoría aplicables. La baja de unidad consulta variantes activas; no se ha verificado la carrera con escrituras de variantes en PostgreSQL. Cualquier futura escritura de variante debe coordinarse con el bloqueo de la unidad. No existe baja funcional de canal ni variante. |
| Esquema y recuperación | El usuario indicó el modelo UUID como referencia para Hibernate local. Las tablas de canal, etiqueta, medio, contexto y variante están habilitadas en el filtro local. Hibernate creó las tablas y restricciones en un esquema temporal PostgreSQL, posteriormente eliminado; no se han aplicado a `booking2.public`. La baja de unidades requiere que exista la tabla de variantes; preparar el esquema antes de desplegar el cambio. Evolución compartida y recuperación permanecen pendientes. |
| Bloqueos | Definiciones de medios y contextos, matriz de permisos, datos CF, contrato API y estrategia de integración; no se afirma que DEV-04 esté terminada. |

**Base local actual (13-12-2026):** el perfil `CONSOLA` apunta a `booking3`; las observaciones anteriores sobre `booking2` son históricas. La consulta local encontró cero tablas de base visibles en `booking3.public`; la preparación del esquema y las operaciones de inventario siguen pendientes de verificación.


### Ficha DEV-05: periodos, capacidad, bloqueos y paquetes (T175)

| Campo | Estado y evidencia |
|---|---|
| Fuentes y aceptación | `Recursos/CF_MEDIA_ESPECIFICACIONES_INICIO_DESARROLLO_2026-11-05.md`, §13 DEV-05 y AC-01, AC-02, AC-03, AC-05 y AC-06; `spec.md`, capacidad 05, y `Recursos/modelo-base-datos-cf-media-uuid.md`, §§11.2 y 13.3. La disponibilidad debe considerar la demanda por componente; revista, TikTok y web no requieren activos artificiales. Consultar o cotizar no compromete disponibilidad. La confirmación concurrente y la atomicidad se completan con DEV-10. |
| Responsables y propiedad | Dominio candidato `inventory`; CF debe asignar responsables funcionales de inventario, periodos, unidades, permisos y datos, además de responsables técnicos del contrato y del esquema. La ubicación candidata no constituye una asignación aprobada. |
| Rutas y operaciones existentes | Angular ofrece `/inventario/periodos` y `/inventario/paquetes` por `inventario.routes.ts`; el componente usa ejemplos en modo simulado y no hay adaptador real identificado para estas capacidades. Las operaciones de periodo, capacidad, bloqueo y paquetes, su alcance y rutas REST están pendientes de contrato; no se ha constatado un endpoint específico de DEV-05. |
| Entidades, campos y contratos | El ERD propone periodo, cierre, capacidad de inventario, bloqueo, paquete, versión y componente; enumera referencias a medio, contexto, variante y unidad y campos de fechas, estado y cantidades. Son propuestas, no DTO ni esquema compartido aprobado. Existen `VariantEntity`, `MediaEntity` y `UnitEntity`; no se identificaron entidades de periodo, capacidad, bloqueo o paquete. El diagrama de `04_erd_tablas_atributos.md` vincula variante-contexto con `SSBKPTCONTEXTO`, mientras su tabla de atributos solo declara `TIPOCONTEXTO`: resolver la relación antes de fijar su cardinalidad. Campos, DTO, versión, paginación, errores y compatibilidad de API siguen pendientes. |
| Archivos frontend | Existentes: `starterkit/src/app/pages/inventario/inventario.routes.ts`, `inventario.component.ts`, `inventario.component.html`, `inventario-datos.ts` e `inventario.component.spec.ts`. Destino previsto para pruebas de capacidad: `starterkit/src/app/pages/inventario/capacidad.spec.ts` (T067); nombre y ubicación del adaptador real sujetos al contrato. |
| Archivos backend | Existentes: `bkp-root-client/src/main/java/ec/com/smx/bkp/inventory/entity/`, `bkp-root-client/src/main/java/ec/com/smx/bkp/unit/entity/UnitEntity.java` y `bkp-root-core/src/integration-test/java/ec/com/smx/bkp/inventory/`. Destinos previstos por T067–T074: casos de uso en `bkp-root-core/src/main/java/ec/com/smx/bkp/inventory/`, pruebas en sus directorios `src/test` y `src/integration-test`, DTO en `bkp-root-vo` y límites REST en `bkp-root-services`; los nombres concretos se decidirán con el contrato y propietario. |
| Permisos, transiciones y errores | Lectura y escritura deben comprobar capacidad y alcance en backend; falta matriz por actor, operación y contexto. Están pendientes reglas de publicación, cierre, vigencia, baja, conflictos, unidades y compatibilidad. No se presupone un código HTTP ni una transición por el mero hecho de que exista la pantalla. |
| Pruebas y evidencia | T067–T074 deben cubrir vigencias y cierres, capacidad y unidades, bloqueos, demanda agrupada de componentes, UUID, auditoría, autorización, contratos y consumidor. La concurrencia y ausencia de escrituras parciales requieren pruebas en PostgreSQL con la implementación de reserva de DEV-10. Las pruebas locales actuales de `InventoryPostgresIntegrationTest` cubren el mapeo existente, no estos casos. |
| UUID, auditoría y baja | Aplicables a las futuras entidades persistentes según la constitución y el modelo UUID indicado por el usuario: probar PK/FK nativas, actor autenticado, revisión obsoleta y dependientes activos cuando corresponda. Determinar por entidad si el evento es append-only y si procede baja lógica; aún no están aprobadas todas las reglas. |
| Migración y recuperación | El modelo permite preparar Hibernate en una base local limpia. Antes de evolucionar un esquema compartido se necesitan contraste del esquema real, estrategia, recuperación, ambiente y responsables aprobados. Las pruebas de esquema temporal anteriores no constituyen una migración ni prueban concurrencia. |
| Bloqueos y dependencias | DEV-04, P-01 catálogo de medios/variantes/recursos/capacidades/unidades y P-02 contextos y ubicaciones; matriz de permisos, contrato API, precisión y rangos, reglas de solapamiento y concurrencia ADR-07, datos y ambientes. CF debe asignar responsables de las decisiones. T067–T074 y la entrega DEV-05 permanecen abiertas. |

### Estado de regresión local (10-12-2026)

Frontend: 83 pruebas y build aprobados. Backend: build aprobado; cliente, núcleo, servicios y VO superan PMD con la configuración actual y sus advertencias. La evidencia local no valida contratos, permisos o servicios externos de CF; ver quickstart para detalle y pendientes.
