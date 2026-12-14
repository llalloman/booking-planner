<!--
Informe de impacto de sincronización
- Cambio de versión: 1.1.0 -> 1.2.0 (incorporación de límites de arquitectura,
  seguridad de frontend/API y calidad de entrega)
- Principios modificados: III. Autorización por capacidad y alcance;
  V. Cambios auditables y revisables
- Secciones añadidas: ninguna
- Secciones eliminadas: ninguna
- Pendientes: confirmar la fecha original de ratificación; decidir la estrategia
  de evolución del esquema en entornos compartidos; aprobar una matriz única de
  versiones backend/frontend y confirmar los estándares actuales de CI/CD, API
  Gateway y despliegue con CF
-->

# Constitución de CF Media Booking Planner

## Principios fundamentales

### I. Requisitos trazables y estado transparente
Los requisitos y las decisiones de implementación DEBEN conservar su fuente y su
estado: definido, propuesto, implementado o pendiente de validación/aprobación.
Las decisiones explícitas posteriores del equipo prevalecen sobre decisiones
anteriores incompatibles; la especificación funcional es la línea base de los
requisitos definidos. Los documentos consolidados y de arquitectura aportan
trazabilidad, pero no convierten propuestas en acuerdos. El ERD es un modelo para
revisión, no un esquema aprobado. El código demuestra el comportamiento actual,
pero no prueba que este sea una regla permanente del producto ni que esté validado
en todos los entornos. Cuando las fuentes discrepen, se DEBE registrar el conflicto,
su impacto, la fuente aplicable y quién debe decidir; una suposición no DEBE
presentarse como un hecho aprobado. Los cambios DEBEN conservar motivo, fecha,
solicitante, validador e impacto en datos, UX, API, permisos, pruebas y cronograma.

### II. Identidad estable e integridad referencial
Las nuevas entidades persistentes propias del producto, incluidas las tablas puente,
DEBEN usar claves primarias UUID nativas (`java.util.UUID` y PostgreSQL `uuid`);
las claves foráneas internas DEBEN referenciar esos UUID. Los códigos de negocio,
SKU, números de campaña, referencias CF y valores `sub` de Keycloak DEBEN conservar
los tipos y reglas que exijan sus contratos externos.
Los UUID identifican registros y NO DEBEN tratarse como evidencia de autorización.
La referencia actual de País usa UUID v7; sus implicaciones de ordenamiento y
exposición DEBEN evaluarse sin considerarlo un control de seguridad. `PersonEntity`
y `ParametersEntity` son ejemplos del proyecto base y NO DEBEN modificarse por
inercia. `PersonEntity` representa un UUID generado como `String` sobre una clase
corporativa de auditoría; `CountryEntity` de CF Media usa `UUID` y
`BookingAuditableEntity`. Son patrones distintos y NO DEBEN describirse como
idénticos ni generalizarse sin verificar el código y sus dependencias.

### III. Autorización por capacidad y alcance
Keycloak autentica a los usuarios; el backend de la aplicación DEBE autorizar cada
operación según las capacidades internas y el alcance organizacional aplicable.
El rol `ADMIN` de Keycloak NO DEBE otorgar automáticamente todos los permisos de
negocio. Los roles pueden combinarse, pero un permiso concedido en una organización
NO DEBE extenderse a otra mediante una asignación diferente. El alcance DEBE
aplicarse antes de devolver opciones, filtros, listas, conteos, resultados de
búsqueda, exportaciones, documentos u otros datos derivados. Los guards de Angular,
las opciones visibles, los identificadores de registros y los campos de actor
enviados por quien llama NO sustituyen la autorización del backend. La identidad
autenticada DEBE obtenerse del contexto de seguridad validado.
El frontend DEBE enviar el access token solo a orígenes API permitidos. Los guards
de Angular controlan navegación y experiencia, pero NO autorizan operaciones. Una
clave o variable incluida en un bundle del navegador es visible para el usuario y
NO DEBE contener secretos ni considerarse credencial privada. Si el Gestor de APIs
exige una `apikey` secreta, esta DEBE añadirse en un gateway o componente servidor
autorizado según el contrato de CF; CORS, URI de retorno e issuer se configuran
explícitamente por ambiente.

### IV. Integridad del dominio en reservas y operaciones
El WS de CF es la fuente de verdad para los maestros de clientes y proveedores; el
producto NO DEBE reemplazarlos por maestros locales editables ni crear registros
sustitutos cuando el WS no esté disponible. Los mocks y datos ficticios DEBEN estar
identificados y separados de las integraciones reales. La búsqueda, selección,
edición de campaña y cotización NO DEBEN reservar inventario. La confirmación DEBE
volver a validar disponibilidad, demanda agregada, revisión y concurrencia dentro
de la transacción autoritativa. Si un recurso aparece en un paquete y también como
línea individual, su demanda DEBE contabilizarse una sola vez y no superar la
disponibilidad. Los paquetes indivisibles NO DEBEN confirmarse parcialmente.

Los estados comerciales, operativos y financieros DEBEN permanecer independientes;
ninguno se infiere automáticamente de otro. Adjuntar una factura o finalizar una
campaña NO demuestra que se haya pagado. Las fotografías económicas aceptadas,
versiones contractuales y eventos históricos DEBEN ser inmutables cuando su
propósito lo requiera; un cambio confirmado genera una nueva versión y preserva
la ejecución histórica. Los importes DEBEN usar aritmética decimal y moneda
explícita; las cantidades DEBEN conservar unidad y precisión, y las unidades
indivisibles NO admiten fracciones. Los criterios sobre rangos de fechas,
redondeo, impuestos, tarifas, cancelación, disponibilidad e integraciones siguen
sin aprobar hasta que se decidan expresamente.

### V. Cambios auditables y revisables
Las entidades mutables DEBEN incluir datos de auditoría y controles adecuados de
revisión y concurrencia; la identidad del actor DEBE derivarse del contexto
autenticado y no de datos enviados por el cliente. El patrón actual
`BookingAuditableEntity` registra actor, fechas, estado y versión; `CorporateAudit`
lo aplica explícitamente en servicios. Las rutas de escritura DEBEN invocar el
mecanismo correspondiente. `AuditInfo` y los DTO exponen datos de respuesta, pero
no crean por sí mismos un historial de cambios. Los registros mutables DEBEN darse
de baja lógicamente, y la baja o modificación de un padre DEBE coordinarse con
todas sus dependencias activas bajo controles consistentes de revisión y
concurrencia. Los eventos append-only NO DEBEN actualizarse ni borrarse. La
auditoría de columnas, el historial de cambios, los eventos del dominio, las notas
de actividad y las versiones contractuales son registros distintos y tienen
propósitos distintos. Las pruebas y revisiones DEBEN cubrir autorización por
alcance, integridad de datos, concurrencia y contratos de integración pertinentes.
Toda complejidad y abstracción nuevas DEBEN tener una justificación de dominio u
operativa.
Los cambios de arquitectura DEBEN mantener límites verificables entre interfaz,
casos de uso, dominio, persistencia y adaptadores externos. El diseño debe
favorecer módulos cohesionados dentro de un monolito modular mientras no exista
una decisión aprobada que justifique separar despliegues.

## Restricciones técnicas y de datos

- La pila de trabajo del producto comprende Angular, Java, PostgreSQL y Keycloak.
  Las versiones específicas de frameworks y runtimes, la topología de despliegue
  y los contratos de servicios externos quedan sujetos a revisión de compatibilidad
  y a decisiones del equipo y de CF. La forma inicial preferida para el backend es
  un núcleo Java modular; no se exigen microservicios.
- Los lineamientos corporativos disponibles de 2023 citan Java 8, Spring Boot
  2.2.6, Gradle 4.10.3, Hibernate 5.4.9, Angular 13 y Node 14.15; estas versiones
  son históricas y NO DEBEN imponerse a los repositorios actuales sin validación
  de CF. El backend `bkp-root` documenta JDK 25 y Gradle 9.2.1, mientras que
  propuestas anteriores mencionan Java 21/Spring Boot 4.1.2. Antes de fijar el
  stack, el equipo DEBE aprobar una matriz coherente, verificar la versión de
  Spring Boot resuelta por la configuración corporativa y registrar la decisión.
  El frontend actual usa Angular 22.2.x y TypeScript 6.0.x; Node/npm y los patches
  DEBEN fijarse y validarse contra CI.
- El backend existente se organiza en los módulos Gradle `bkp-root-client`,
  `bkp-root-core`, `bkp-root-services` y `bkp-root-vo`. Se preservan inicialmente
  esos límites: contratos e interfaces compartidos en `client`, casos de uso y
  reglas transaccionales en `core`, arranque Spring/controladores REST en
  `services`, y DTO/VO de API en `vo`. Los controladores delegan en casos de uso;
  no contienen reglas de negocio ni exponen entidades JPA. Los paquetes internos
  se organizan por dominio sin crear un módulo Gradle por entidad o dominio salvo
  que una decisión justifique ese nuevo límite. No se permiten ciclos entre
  módulos ni escrituras directas sobre tablas propiedad de otro módulo.
- El frontend continúa sobre `starterkit`: `core` para servicios singleton,
  autenticación y configuración; `layouts` para la estructura de navegación;
  `shared` solo para UI reutilizable; y `pages` organizadas por funcionalidad,
  con rutas diferidas cuando sean pesadas. La lógica de presentación y estado no
  debe convertirse en fuente de verdad de reglas comerciales o permisos.
- Los contratos REST DEBEN usar DTO explícitos, validación de entrada y
  documentación versionada. No se deben serializar entidades Hibernate ni
  relaciones lazy como contrato público. Los módulos deben comunicarse mediante
  interfaces/casos de uso y no alterando directamente la persistencia ajena.
- `BookingAuditableEntity`, `CorporateAudit`, `AuditInfo`, los DTO y las interfaces
  de repositorio y servicio son las referencias actuales de implementación para
  CF Media. Deben reutilizarse o modificarse según su responsabilidad y
  comportamiento verificado. Existe `PersonVo`; antes de exigir una clase
  equivalente, se DEBEN revisar las necesidades reales de VO/API de cada entidad.
- La base local de desarrollo limpia solicitada puede usar Hibernate para crear o
  actualizar tablas a partir de las entidades mediante la configuración local
  autorizada (`CONSOLA` y `bkp.catalog.local-keycloak-enabled`). Hibernate no crea
  por sí mismo el servidor ni la base PostgreSQL. `hibernate.hbm2ddl.auto=update`
  NO
  DEBE considerarse un mecanismo seguro para renombrar elementos, cambiar tipos,
  modificar restricciones o índices, ni transformar datos. Antes de adoptar una
  estrategia de esquema para entornos compartidos o que preserven datos, el equipo
  DEBE registrar una decisión de evolución reproducible. Este requisito no impone
  migraciones retroactivamente a la base local limpia solicitada. La skill de
  Spring Boot recomienda Flyway y validación del esquema; esa recomendación debe
  resolverse para entornos compartidos y no reemplaza la instrucción para el
  desarrollo local.
- El diseño de base de datos DEBE revisar explícitamente nulabilidad, claves
  foráneas, unicidad, índices, precisión monetaria y concurrencia. Las decisiones
  de dominio no resueltas DEBEN marcarse como pendientes, no codificarse como
  reglas de producto aprobadas.
- Los instantes técnicos DEBEN almacenarse e intercambiarse como UTC. La zona de
  negocio documentada para fechas de servicio es inicialmente `America/Guayaquil`;
  los límites inclusivos, franjas y normalización interna siguen pendientes de
  decisión. No asumir que la zona del servidor define la fecha de negocio.
- Las claves foráneas validan existencia, pero no sustituyen la validación de
  estado activo, empresa y alcance. Cada código de negocio DEBE definir alcance,
  normalización, sensibilidad a mayúsculas y reutilización tras la baja. Las
  restricciones de unicidad activa, índices parciales y exclusión temporal requieren
  una decisión compatible con PostgreSQL y con la estrategia reproducible del
  entorno.
- La API de campañas documentada actualmente es un flujo preliminar de borradores.
  La selección de clientes CF, los ítems, paquetes, inventario, precios, cotización
  y reserva siguen pendientes; la documentación y la interfaz DEBEN distinguir
  los borradores implementados de estas capacidades aún no implementadas.

## Seguridad y reglas funcionales

- El backend DEBE aplicar privilegio mínimo y alcance organizacional en consultas
  y acciones, incluido el acceso indirecto mediante participantes, archivos,
  informes, exportaciones e integraciones. Un servicio externo caído o no disponible
  NO DEBE permitir eludir silenciosamente la autorización ni sustituir datos
  maestros sin verificar.
- La autorización efectiva DEBE conservar el vínculo entre capacidad y alcance de
  cada asignación de rol; capacidades de una concesión NO DEBEN cruzarse con el
  alcance de otra. El alcance DEBE aplicarse antes de paginar y calcular conteos,
  indicadores, exportaciones o resultados de IA. Una FK o un UUID no demuestran
  que la persona pueda acceder al registro.
- Cuando la integridad del dominio lo requiera, un registro padre con dependientes
  activos DEBE permanecer activo. Las fotografías históricas y los eventos de solo
  inserción DEBEN conservar el significado de la transacción original.
- Las reservas confirmadas DEBEN protegerse contra revisiones obsoletas, cambios
  concurrentes de disponibilidad y solicitudes duplicadas. Los resultados de
  búsqueda y cotización son informativos hasta que la confirmación se complete.
- Las modificaciones y cancelaciones DEBEN preservar el resultado anterior si falla
  la nueva operación, conservar la historia y liberar únicamente la capacidad
  futura afectada. Los efectos externos que fallen después del commit no revierten
  una reserva confirmada; DEBEN quedar trazables y admitir reintentos sin duplicar
  efectos.
- Los filtros combinados de una campaña DEBEN coincidir en el mismo ítem cuando
  así lo requiera la regla del producto; distintos ítems no pueden satisfacer por
  separado esos filtros. Una reserva de impresiones NO acredita impresiones
  entregadas. No se DEBEN presentar ROAS, ventas incrementales, audiencia, entrega
  ni rentabilidad sin fuentes y fórmulas aprobadas.
- La asistencia de IA NO DEBE ejecutar SQL libre, escribir datos comerciales,
  cambiar tarifas, confirmar ni asignar reservas por sí sola. Java valida alcance
  y permisos antes y después de la interpretación, controla toda escritura y
  mantiene disponible el flujo manual cuando la IA falla. No se envían datos
  productivos a un proveedor hasta aprobar datos, región, proveedor y condiciones.
- Ninguna regla de precedencia de precios, impuestos, redondeo, límites de
  intervalos, confirmación/cancelación parcial o comportamiento de integraciones
  será definitiva hasta que se registren su responsable y su fuente.

## Flujo de desarrollo y calidad

- Antes de modificar una funcionalidad, se DEBEN revisar las instrucciones
  aplicables del repositorio, los documentos de requisitos que la rigen, el código
  pertinente y las skills del proyecto que correspondan. Se DEBE mantener evidencia
  que distinga el comportamiento implementado de la conducta propuesta.
- Cada repositorio DEBE incluir un README con prerrequisitos, instalación segura,
  configuración, compilación, ejecución, pruebas y notas de versión. La
  configuración y las credenciales se separan por ambiente; los secretos NO DEBEN
  guardarse en el repositorio, en artefactos del frontend ni en logs.
- Los conflictos se DEBEN resolver documentando la fuente, el impacto y la decisión
  necesaria. Una propuesta, un ERD, un prototipo o una implementación existente no
  aprueban por sí solos una regla funcional.
- Los cambios del backend DEBEN validar la autorización en el límite de datos o
  acciones y preservar las invariantes transaccionales y de concurrencia. Los
  cambios del frontend DEBEN seguir la estructura existente de `starterkit` y la
  skill aplicable de Angular; la presentación del frontend NO DEBE ser el único
  control de acceso.
- Las interfaces DEBEN representar estados, errores, permisos y disponibilidad sin
  sugerir que una acción pendiente ya se completó. Los filtros y cambios entre
  vistas equivalentes DEBEN preservar su significado; las exclusiones y los datos
  no disponibles DEBEN explicarse. El equipo DEBE mantener trazabilidad entre
  requisito, interfaz/API, regla, datos, permisos y pruebas cuando corresponda.
- Las revisiones DEBEN comprobar la cobertura unitaria, de integración, de contrato
  y de extremo a extremo que corresponda a los riesgos del cambio, incluida la
  concurrencia real en PostgreSQL cuando aplique. Las integraciones externas DEBEN
  distinguir los mocks de los contratos reales verificados.
- La entrega continua DEBE usar el Gradle Wrapper y el lockfile npm del proyecto,
  análisis de dependencias, escaneo de secretos y análisis estático con reglas
  vigentes para Java. Las reglas PMD específicas de Apex NO se aplican a Java. La
  organización de la pipeline, políticas OWASP y publicación de artefactos deben
  alinearse con el estándar corporativo vigente confirmado por CF; los documentos
  corporativos de 2023 no fijan la matriz actual de herramientas o versiones.
- Antes de adoptar cambios de esquema o API en entornos compartidos, se DEBEN
  documentar, cuando corresponda, la compatibilidad, la migración de datos, la
  recuperación y los consumidores afectados. Las decisiones sin resolver DEBEN
  registrarse como trabajo pendiente explícito.
- Una integración no se declara terminada mientras su contrato externo esté
  pendiente o solo se haya validado con mocks. Las transacciones y pruebas de
  concurrencia DEBEN verificarse con PostgreSQL cuando el comportamiento dependa
  de sus bloqueos o restricciones; los mocks no bastan para probarlo.

## Gobierno

Esta constitución rige las decisiones de producto e ingeniería de CF Media Booking
Planner. Las enmiendas DEBEN actualizar este documento, explicar el motivo y el
impacto, y ser revisadas por la persona responsable del proyecto y por las partes
técnicas y de producto afectadas. Se aplica versionado semántico: MAJOR para
cambios incompatibles de gobierno, MINOR para nuevos principios o requisitos
ampliados de forma sustancial, y PATCH para aclaraciones que no cambien
obligaciones. Cada enmienda DEBE actualizar la fecha de última modificación e
incluir un breve informe de impacto para su revisión.

Los planes de funcionalidades y las revisiones de implementación y de entrega
DEBEN comprobar los requisitos pertinentes de esta constitución. Toda excepción
DEBE indicar la regla afectada, el motivo, el alcance, el riesgo y quién la aprobó;
las excepciones sin resolver permanecen como trabajo pendiente. La fecha inicial
de ratificación no consta en las fuentes del proyecto y debe confirmarla la persona
responsable del proyecto.

**Versión**: 1.2.0 | **Ratificada**: TODO(FECHA_DE_RATIFICACIÓN): confirmar con la persona responsable del proyecto | **Última enmienda**: 2026-12-09
