# Modelo integrado: dominios, capacidades y estado de pantalla

Este modelo complementa los conceptos de UI con responsabilidades de backend; no aprueba DDL ni duplica el ERD propuesto. Los contratos REST y las entidades persistentes se definen por capacidad después de validar las decisiones pendientes.

## Elementos

| Elemento | Responsabilidad | Invariante |
|---|---|---|
| Capacidad de UI | Área funcional con rutas/vistas existentes | Trazada a requisito, DEV y contrato; no se infiere integración por tener pantalla |
| Estado de pantalla | Carga, vacío, error, denegado, validación, conflicto, éxito | Expresa estado real del servicio; demo se identifica explícitamente |
| Perfil/sesión | Estado de identidad obtenido mediante flujo Keycloak/perfil | No deriva privilegios del menú ni crea usuario alterno desde correo |
| DTO API | Contrato de lectura/escritura validado | No contiene entidades Hibernate ni estructuras internas Java |
| Adapter | Traduce contrato API o fixture al modelo de vista | Selección real/mock explícita, tipada y dependiente de ambiente |
| Fixture | Datos sintéticos de prueba/demo | Sin autoridad transaccional; nunca habilita confirmación real |
| Selección de campaña | Estado de selección UI | No reserva capacidad ni garantiza disponibilidad |
| Resultado de operación | Respuesta real de quote/reserva/envío/etc. | “Confirmado” solo tras respuesta contractual; no inferir de submit o mock |
| Autorización de vista | Oculta/explica navegación según permisos disponibles | Backend siempre vuelve a validar capacidad y alcance |

## Mapa de capacidades con superficies actuales

| Capacidad | Superficie existente | Dependencias/DEV | Límite frontend |
|---|---|---|---|
| Sesión/perfil | core/auth, `/perfil` | DEV-01/02 | Preservar Keycloak; API perfil y permisos reales |
| Inicio/navegación | shell, `/starter` | DEV-02/03 y reporting posterior | Indicadores con fuente, corte y alcance; no demo como real |
| Buscador/explorador | `/buscador` | DEV-05..08 | Filtros/lista/cronograma/mapa; sin reserva al seleccionar |
| Inventario | `/inventario/*` | DEV-03..06 | Canales, medios, activos, periodos, paquetes por API |
| Campañas/cotización | `/campanas` | DEV-07..10 | Cliente CF por WS; borrador/versiones; cotizar no reserva |
| Operación | `/operacion/*` | DEV-11..13 | Plan/tareas/evidencia/notificación según contrato |
| Reportes/finanzas | `/reportes` y futuros módulos | DEV-14/15 | Estados independientes, filtros por alcance y fórmulas aprobadas |
| IA/integraciones | menú/funciones futuras | DEV-16/17 | Solo aprobación y proveedor; ruta manual disponible |

Los datos de formulario/filtro que viven en el cliente pueden modelarse como estado UI y no reemplazan una escritura persistida. Los rangos de fechas, tarifas, disponibilidad, estados y permisos se validan según contrato backend.

## Responsabilidades de datos en backend

| Dominio candidato | Responsabilidad en Java | Relación y reglas de datos | Entrega |
|---|---|---|---|
| Identidad y organización | Autorización por capacidad y alcance, contextos y catálogos | Asociar cada capacidad al alcance de su concesión; UUID no implica permiso | DEV-02/03 |
| Inventario | Canales, medios, activos, periodos, capacidad y paquetes | Validar vigencia y demanda por componente; el modelo físico se verifica | DEV-04/05 |
| Comercial | Tarifas, cliente CF, campañas, ítems y cotizaciones | Decimal y moneda explícita; cliente maestro CF; versiones inmutables; sin reserva en cotización | DEV-06..09 |
| Reserva | Confirmación, asignación, cambio y cancelación | Agregar demanda y validar concurrentemente en transacción; preservar historia | DEV-10 |
| Operación y finanzas | Plan, tareas, evidencias, notificaciones y referencias financieras | Estados separados; fallos posteriores al commit no revierten reserva | DEV-11..14 |
| Reporting e IA | Datos autorizados, agregados y consultas | Filtrar alcance antes de paginar/agregar; fórmulas y proveedor pendientes de aprobación | DEV-15..17 |

Cada entidad nueva aplicable usa UUID nativo conforme a la constitución; las entidades heredadas no se migran automáticamente. La persistencia pertenece al dominio responsable; cambios de esquema requieren revisar base real, compatibilidad y estrategia aprobada para entornos compartidos. Ver [límites backend](../001-modularizacion-backend-java/data-model.md).

El usuario indicó que `Recursos/modelo-base-datos-cf-media-uuid.md` es el modelo de referencia para implementar entidades con Hibernate. Se desarrollará de forma incremental, reconciliando entidades ya existentes y decisiones funcionales pendientes. Esta indicación identifica la fuente del modelo; el archivo no constituye por sí mismo un volcado de PostgreSQL ni acredita el estado de un esquema o entorno compartido.

## Revisión preliminar de persistencia (T015 en curso)

- El código local mapea `CampaignEntity` a `ssbkptcampania` con identificador `campaign_uuid`; `UnitEntity` mapea `ssbkptunidad` y `unit_uuid`. Estas anotaciones describen la intención del código, no confirman que las tablas existan en un ambiente compartido.
- Las configuraciones de backend incluyen dialectos PostgreSQL y DB2 según perfil. La elección real de motor y versión por ambiente no se ha validado aquí; los ensayos locales con H2 no demuestran compatibilidad de migración con dichos motores.
- Falta inspeccionar el esquema de los ambientes compartidos autorizados y contrastar tablas, tipos, claves, restricciones y datos con el ERD propuesto. Herramienta, orden de aplicación, respaldo, recuperación y responsables de aprobación de migraciones compartidas permanecen pendientes. T015 sigue abierta.
- El inventario `Recursos/modelo-base-datos-cf-media-uuid.md` describe para estas dos entidades los mismos nombres de tabla y PK observados en el código. Sus secciones sobre inventario y variantes todavía incluyen decisiones de cardinalidad sin cerrar; esta coincidencia parcial no equivale a contrastar el ERD con una base real ni confirma índices o restricciones desplegados. La documentación local de unidades y borradores describe flujos provisionales de `CONSOLA`, no una aprobación de esquema compartido.

### Inspección local de `booking3` — 2026-12-15

Una consulta de solo lectura a `pg_catalog.pg_tables` en `localhost`, base `booking3` y esquema `public`, mostró las mismas nueve tablas enumeradas a continuación. No aparecieron las tablas de canales, medios, variantes, activos ni unidades. Esta consulta solo inventarió nombres de tablas; no examinó datos, columnas, claves o restricciones, y no modifica ni valida el esquema. Las columnas de la tabla siguiente corresponden a la inspección anterior del 14-12-2026.

En la inspección del 14-12-2026 se observaron estas nueve tablas y sus claves primarias nativas `uuid`:

| Tabla | Clave primaria | Claves foráneas observadas |
|---|---|---:|
| `ssbkptpais` | `country_uuid` | 0 |
| `ssbkptempresa` | `enterprise_uuid` | 1 |
| `ssbkptsucursal` | `subsidiary_uuid` | 1 |
| `ssbkptregion` | `region_uuid` | 1 |
| `ssbkptciudad` | `city_uuid` | 2 |
| `ssbkptformato` | `format_uuid` | 2 |
| `ssbkptestablecimiento` | `establishment_uuid` | 5 |
| `ssbkptusuario` | `user_uuid` | 0 |
| `ssbkptrol` | `role_uuid` | 1 |

La inicialización local anterior creó estas tablas mediante Hibernate; la inspección actual no ejecutó DDL ni consultó registros. Los nombres y tipos de PK coinciden con las nueve entidades correspondientes del [modelo de referencia](../../Recursos/modelo-base-datos-cf-media-uuid.md). Los conteos de FK no verifican por sí solos las columnas, acciones referenciales ni reglas de negocio.

En esta base local no se observaron las tablas de unidad, asignación de roles, capacidades, campañas ni inventario que aparecen mapeadas o propuestas en el modelo. Por ejemplo, no existen `ssbkptunidad`, `ssbkptcampania`, `ssbkptcanal` ni `ssbkptmedio` en `public`. La ausencia en esta base no determina el estado de otros esquemas o ambientes. La generación local y el adaptador frontend real de inventario son trabajos distintos: crear tablas no conecta las pantallas.

**Evolución y recuperación:** para `booking3`, la constitución permite Hibernate en una base local limpia; la tarea aislada de inicialización exige que `public` esté vacío y no debe repetirse sobre las nueve tablas existentes. Para ambientes compartidos aún deben acordarse responsable de datos, responsable técnico y aprobador, herramienta y orden de migraciones, respaldo verificado, compatibilidad de versiones y procedimiento de recuperación o migración compensatoria. No se ha aprobado ni probado un rollback compartido. La inspección de nombres del 15-12-2026 no completa T015 ni autoriza T168 o T188.

### Nueva inspeccion local de inventario

El inspector de metadatos se ejecuto contra `booking3.public` con el perfil local configurado. Confirma las nueve tablas organizativas descritas arriba; las tablas `ssbkptactivo`, `ssbkptcontexto`, `ssbkptactivocontexto` y otras tablas de inventario aun no existen. Por ello no se encontraron restricciones de esas tres tablas. La consulta no leyo registros de negocio ni ejecuto DDL. T015 sigue abierta para los ambientes compartidos y la verificacion detallada del esquema.

Las entidades de contexto y asignacion ahora declaran los indices de las claves hacia formato, sucursal, activo y contexto descritos en la propuesta de esquema. Debe verificarse su creacion en PostgreSQL despues de ejecutar la actualizacion local de Hibernate. Los indices no sustituyen las restricciones de unicidad o exclusion de vigencias.

### Arranque local e inspeccion posterior ? 2026-12-15

Se inicio el backend con perfil `CONSOLA` y actualizacion local de Hibernate sobre `booking3`. El arranque finalizo correctamente y una consulta posterior de metadatos encontro las 23 tablas esperadas en `public`, incluidas `ssbkptactivo`, `ssbkptcontexto` y `ssbkptactivocontexto`. En esta ultima existe la restriccion validada `ck_asset_context_dates`, que exige `valid_to >= valid_from`.

El inspector no encontro restricciones unicas ni de exclusion entre las tres tablas de activos y contextos. La configuracion local usa `hibernate.schema_update.unique_constraint_strategy=SKIP`; no se debe asumir proteccion ante duplicados o solapamientos desde la base. Los servicios opcionales de escritura permanecen desactivados por defecto. La inspeccion no verifico datos, indices ni el comportamiento integrado de las API. T015 y T062 siguen abiertas.

### Indices locales de inventario ? 2026-12-15

La inspeccion de metadatos de `booking3.public` confirmo los indices validos `ix_asset_variant`, `ix_context_format`, `ix_context_subsidiary`, `ix_asset_context_asset` e `ix_asset_context_context`. En las tres tablas inspeccionadas solo los indices de clave primaria son unicos; no se observo un indice unico para las claves de solicitud. La consulta no examino registros de negocio.

Hibernate 7.2 trata un `@Index(unique = true)` ordinario como clave unica, por lo que reemplazar las anotaciones de unicidad por indices no evita la estrategia local `SKIP`. La proteccion de unicidad y de solapamientos sigue pendiente de una solucion compatible con el esquema y su verificacion; el registro opcional de contextos y asignaciones sigue desactivado por defecto.

El inspector local `SsbkptSchemaInspector` se amplió para presentar columnas, tipos, nulabilidad y restricciones primarias, foráneas, únicas, de comprobación y exclusión de las tablas `ssbkpt` en `public`. La consulta utiliza metadatos, mantiene la conexión de solo lectura y no lee registros de negocio. No compara automáticamente el resultado con las entidades o el ERD; T015 permanece abierta.

### Diagnóstico local de campañas — 2026-12-16

La ejecución de solo lectura en `booking3.public` encontró las 23 tablas esperadas y ninguna tabla adicional en ese esquema. Para campañas, contactos y participantes se contrastaron los metadatos con las fichas de entidades de `Recursos/modelo-base-datos-cf-media-uuid.md` y con sus clases Java:

| Tabla | Resultado de metadatos y discrepancias funcionales |
|---|---|
| `ssbkptcampania` | PK `campaign_uuid` de tipo UUID; FK validadas a empresa y sucursal. `enterprise_uuid` admite nulos, como la entidad Java para borradores locales anteriores; el servicio exige empresa en creaciones nuevas. `subsidiary_uuid` y las fechas admiten nulos. No se observó una restricción `CHECK` de orden de fechas en esta tabla; el servicio valida el orden al escribir. |
| `ssbkptcontactocampania` | PK y FK `campaign_uuid` de tipo UUID, con FK validada y no nula. Nombre no nulo; correo, teléfono e indicador de destinatario admiten nulos. La regla que exige correo para un destinatario se aplica en el servicio, sin un `CHECK` observado en esta tabla. |
| `ssbkptparticipantecampania` | PK, FK `campaign_uuid` y FK `user_uuid` de tipo UUID, con ambas FK validadas y no nulas. No se observó una restricción única de participante activo por campaña y usuario; el servicio comprueba duplicados bajo el bloqueo de la campaña, sin acreditar protección ante escrituras externas. |

El diagnóstico no leyó registros ni determinó cuántos borradores sin empresa existen. Tampoco demuestra la corrección de datos históricos, el comportamiento concurrente ni el esquema de otros ambientes. Antes de exigir `enterprise_uuid` no nulo en una evolución compartida se requiere una revisión de datos y una estrategia acordada; la observación local no autoriza alterar la columna. T015 continúa abierta para la reconciliación completa del modelo, la estrategia de migración y recuperación, y sus responsables.

### Reconciliación local de inventario — metadatos del 2026-12-16

Se contrastaron los metadatos ya capturados de `booking3.public` con las anotaciones Java de medios, variantes, activos y contextos. Las seis tablas siguientes tienen PK UUID y las FK indicadas aparecen validadas; esto no comprueba la coherencia de los datos ni el cumplimiento de reglas de negocio:

| Tabla | Comparación y diferencia observada |
|---|---|
| `ssbkptmedio` | `canal_uuid` es UUID no nulo y referencia al canal. Código, nombre, alcance y modelo admiten nulos, coherente con las anotaciones actuales; las validaciones de creación corresponden al servicio. |
| `ssbkptmediocontexto` | `medio_uuid` es UUID no nulo y referencia al medio; `context_type` admite nulos, como en la entidad. |
| `ssbkptvariante` | `medio_uuid` es UUID no nulo; `unit_uuid` es una FK opcional. Ancho y alto son `numeric` y admiten nulos, como en la entidad. |
| `ssbkptactivo` | `variante_uuid` es UUID no nulo; código, propiedad, movilidad y condición admiten nulos, como en la entidad actual. |
| `ssbkptcontexto` | Las FK de formato y sucursal, las fechas y la clave de solicitud admiten nulos. La entidad declara `ck_context_dates`, pero el diagnóstico no encontró esa restricción en la tabla local. El servicio provisional rechaza un fin anterior al inicio cuando ambas fechas existen; ese control no protege escrituras externas. |
| `ssbkptactivocontexto` | Las FK de activo y contexto, `request_key` y ambas fechas son no nulas. Existe y está validada `ck_asset_context_dates`; no se observó una restricción de exclusión de solapamientos ni unicidad de clave de solicitud en las restricciones e índices inspeccionados. |

La propuesta no ejecutada `BACK/docs/migrations/propuesta_activos_contextos.sql` se alineó con la entidad añadiendo `ck_context_dates` a la definición de una **tabla nueva**. Un `CHECK (valid_to >= valid_from)` permite fechas nulas en PostgreSQL y rechaza un intervalo invertido cuando ambas están presentes. La propuesta no modifica tablas existentes ni demuestra que los datos históricos cumplan la regla; una evolución del esquema existente requiere diagnóstico y estrategia acordada. Las escrituras opcionales de contextos y asignaciones permanecen desactivadas. T015 y T062–T066 siguen abiertas.
