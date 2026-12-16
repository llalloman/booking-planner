# Modelo de base de datos CF Media: UUID, relaciones y auditoría

**Estado:** propuesta técnica para revisión; no es un esquema SQL aprobado ni una descripción verificada de una base en ejecución.  
**Fecha:** 2026-12-09.  
**Alcance:** PostgreSQL, entidades Java presentes en el repositorio y tablas descritas en el ERD de referencia. Este documento no modifica entidades, datos ni la base.

**Cobertura de campos:** el apartado 13 recoge todos los campos identificados en los bloques de entidades del ERD recibido, incluidas las variantes de bloques repetidos. Es un **inventario trazable del documento de origen**, no un diccionario físico aprobado ni una inspección de la base. Los campos pendientes, relaciones ambiguas, tablas solo mencionadas y diferencias con el código se conservan como asuntos por resolver.

## 1. Fuentes, precedencia y método

1. `CF_MEDIA_ESPECIFICACIONES_INICIO_DESARROLLO_2026-11-05.md`: requisitos, prioridades y decisiones expresamente pendientes.
2. `04_erd_tablas_atributos.md`: propuesta de modelo; sus identificadores y cardinalidades son orientativos, no aprobación funcional.
3. Entidades y servicios en `bkp-root-client`, `bkp-root-core` y configuración local de `bkp-root-services`, incluidos cambios locales aún no confirmados en Git.
4. `docs/estado-implementacion-campanas.md`, `docs/catalogo-unidades-inicial.md` y `docs/asignacion-roles-inicial.md`: contexto de avances y límites.

La revisión se hizo sobre archivos, sin conexión a la base ni pruebas en ejecución. Las restricciones reales, el SQL generado, el comportamiento de transacciones y el contenido de las dependencias externas deben verificarse en un entorno controlado. Las sugerencias aquí no sustituyen las decisiones pendientes de CF.

### Estado del inventario de origen

El documento de origen declara **90 tablas identificables** y un resumen de **96**. Al contar nombres distintos en sus bloques Mermaid aparecen **91 etiquetas**, incluyendo `SSBKPTVERSIONDOCUMENTO` y `SSBKPTDOCUMENTOVERSION`: parecen referirse a la misma idea, pero no debe fusionarse físicamente sin confirmarlo. La diferencia de conteos también proviene de entidades repetidas como contexto y discrepancias entre resúmenes y bloques. El apéndice conserva las 91 etiquetas para que ninguna se pierda; no afirma que deban existir 91 tablas.

## 2. Reglas físicas propuestas

### 2.1 Identidad

- Toda **nueva tabla persistente propia** tiene una PK técnica `uuid`, incluida una tabla puente. En Java usar `java.util.UUID`; en PostgreSQL, `uuid`. Las relaciones entre entidades internas usan columnas `uuid` y FK que referencian la PK correspondiente.
- Seguir el patrón ya presente de `@UuidGenerator(style = VERSION_7)` para entidades nuevas, con generación en la aplicación. No depender simultáneamente de un generador Java y otro de base sin un contrato explícito. UUIDv7 incorpora información temporal aproximada; no tratar el identificador como secreto ni garantía de autorización, orden transaccional o secuencia sin huecos.
- El nombre físico recomendado es `<recurso>_uuid`; conservar nombres existentes cuando ya estén mapeados. Los códigos funcionales (`code`, SKU, número de campaña), códigos CF y `identity_subject` **no son PK** y conservan su tipo textual y reglas propias. El `sub` de Keycloak es opaco y no debe suponerse UUID.
- Campos de tipo y referencia polimórfica (`entity_type` + `entity_uuid`) pueden guardar un UUID, pero no son una FK relacional verificable a varias tablas. Preferir una FK concreta por relación o una tabla de recurso común cuando se requiera integridad; decidir caso a caso. IDs y referencias de proveedores externos permanecen textuales si su contrato así lo exige.
- Excepciones existentes: `PersonEntity` usa un UUID generado representado en Java como `String`; `ParametersEntity` usa una clave funcional `String`. Son código base de referencia y no se proponen cambios automáticos. Antes de intervenir tablas corporativas se necesita confirmar propietario, consumidores y contrato.

### 2.2 Relaciones, baja lógica e integridad

- Definir explícitamente nulabilidad y cardinalidad, FK con nombre, y `ON DELETE RESTRICT/NO ACTION` para datos de negocio. No aplicar `CASCADE` por defecto. Las columnas FK usadas para buscar hijos deben tener índices adecuados; un índice compuesto puede cubrir una FK si esta es su primera columna.
- La FK solo valida existencia física: la aplicación también debe comprobar estado activo, empresa y alcance. Cuando dos columnas deben pertenecer a la misma empresa, evaluar FK compuesta y clave única de referencia o validación equivalente bajo transacción; una FK simple por sí sola no evita cruces de empresa.
- Para relaciones nuevas, coordinar la creación de hijos y la baja del padre con bloqueo consistente y versión. La desactivación de usuarios, empresas, unidades y otros padres debe contemplar **todas** las dependencias activas realmente modeladas. Actualizar el guard cuando se agreguen entidades; los dependientes aún no implementados no están protegidos por el código actual.
- Para códigos de negocio, definir por entidad alcance, normalización, sensibilidad a mayúsculas y reutilización tras baja. Una clave única normal cubre activos e inactivos; una unicidad solo activa requiere índice parcial y una estrategia reproducible en PostgreSQL. Evitar definir una política uniforme sin validación funcional.
- Los documentos, versiones comerciales, eventos y evidencias históricas se preservan. `status` y la baja lógica son apropiados para entidades mutables; no convertir por defecto eventos inmutables en registros editables o borrables.

### 2.3 Tipos y tiempo

| Concepto | Propuesta | Observación |
|---|---|---|
| PK/FK interna | `uuid` / `UUID` | No interpolar UUID como texto en SQL. |
| Instante técnico | `timestamptz` / `Instant` | UTC para persistencia e intercambio; verificar mapeo real de Hibernate. |
| Fecha de servicio | `date` / `LocalDate` | Zona de negocio inicial `America/Guayaquil`; límites inclusivos siguen pendientes. |
| Estado de actividad | `boolean` | Diferente de estados comercial, operativo y financiero. |
| Revisión | `integer` + `@Version` | Rechazar revisiones obsoletas; no es historial. |
| Dinero y cantidad | `numeric(p,s)` / `BigDecimal` | Precisiones, redondeo, impuestos y unidad requieren decisión; nunca `float` para valores contractuales. |
| Texto estructurado | `jsonb` cuando sea necesario | No usarlo para sustituir FK o para guardar una lista consultada sin una razón comprobada. |
| Binarios | Almacenamiento privado + metadatos | Proveedor, tamaños, antivirus y retención pendientes; no replicar blobs en listados. |

## 3. Auditoría y trazabilidad

### 3.1 Estado actual

Las 15 entidades de CF Media identificadas abajo heredan `BookingAuditableEntity`: `company_code` entero opcional, `status` booleano, `created_by_user`, `created_date`, `last_modified_by_user`, `last_modified_date`, `created_from_ip`, `updated_from_ip` y `version`. El actor es texto y el identificador de empresa efectivo de los catálogos nuevos es una FK `enterprise_uuid`; `company_code` **no equivale** a esa FK y no debe utilizarse como prueba de aislamiento. La clase `CatalogAuditEntity` también existe con enteros y `LocalDateTime`, pero no se identificó una entidad concreta que la extienda en el código revisado.

`PersonEntity` extiende `AbstractBaseAuditableLockingIp<UserView, String>` y mantiene un mapeo `UserView`; la implementación de esa dependencia externa no se da por inspeccionada. `ParametersEntity` declara su propia auditoría. Mantenerlos como referencia sin modificarlos por este documento. `CorporateAudit` es el mecanismo explícito utilizado por servicios nuevos: revisar que cada ruta de escritura lo invoque y no aceptar actor, IP ni estado de auditoría desde el cliente.

### 3.2 Estándar propuesto para tablas mutables

| Columna | Tipo / regla propuesta | Origen y seguridad |
|---|---|---|
| `<recurso>_uuid` | `uuid PK NOT NULL` | UUID generado por aplicación. |
| `status` | `boolean NOT NULL` | Estado de actividad; no sustituye estado funcional. |
| `created_by_user` | `varchar(255) NOT NULL` | `sub` validado o identidad de servicio controlada. |
| `created_date` | `timestamptz NOT NULL` | Instantáneo de creación, inmutable. |
| `last_modified_by_user` / `last_modified_date` | `varchar(255)` / `timestamptz` | Definir si se inicializan al crear; la clase permite nulos. |
| `created_from_ip` / `updated_from_ip` | `varchar(45)`, opcional | Dirección técnica; solo confiar en cabeceras de proxy si está configurado y validado. |
| `version` | `integer NOT NULL` | Hibernate `@Version`; valor inicial dependiente del generador real. |
| `enterprise_uuid` | `uuid` + FK cuando aplique | Atributo de dominio y alcance, no campo de auditoría universal. |

Una superclase reduce repetición de código, pero los datos siguen ocupando columnas físicas por tabla. `AuditInfo`/VO comparte el contrato de respuesta, no crea historial. Decidir si IP se debe registrar y retener según política; no guardar tokens, credenciales ni datos sensibles en auditoría.

### 3.3 Historial transversal propuesto, aún no implementado

`SSBKPTAUDITORIA` representa eventos append-only con `event_uuid`, instante UTC, actor opaco, acción, tipo/referencia de entidad, empresa cuando corresponda, correlación y cambios mínimos sanitizados. Registrar la evidencia en la misma transacción de la operación que debe auditarse; para envíos externos usar outbox después del commit. Controlar acceso, retención y volumen; partición/índices dependen de mediciones. Nota colaborativa, auditoría de seguridad, revisión de entidad y versión contractual son conceptos distintos. No inferir que el campo `version` permite reconstruir una versión anterior.

## 4. Modelo actual en código

Los nombres siguientes son nombres JPA declarados, no una inspección de PostgreSQL. La generación física depende del perfil y de Hibernate. Todas las relaciones listadas son asociaciones declaradas en las clases, no garantía de FK física existente.

| Entidad / tabla | PK Java y columna | Relaciones / observaciones |
|---|---|---|
| País `ssbkptpais` | `UUID country_uuid` | Catálogo global. |
| Empresa `ssbkptempresa` | `UUID enterprise_uuid` | `country_uuid` → País. En el ERD conceptual aparece como compañía: no crear una segunda tabla sin decidir correspondencia. |
| Región `ssbkptregion` | `UUID region_uuid` | `country_uuid` → País. |
| Ciudad `ssbkptciudad` | `UUID city_uuid` | `country_uuid` → País; `region_uuid` → Región es opcional en la entidad. Validar región dentro del país cuando exista. |
| Sucursal `ssbkptsucursal` | `UUID subsidiary_uuid` | `enterprise_uuid` → Empresa. |
| Formato `ssbkptformato` | `UUID format_uuid` | Empresa y sucursal opcional; verificar coherencia de pertenencia y tratamiento de logos. |
| Establecimiento `ssbkptestablecimiento` | `UUID establishment_uuid` | Empresa, ciudad, región, formato y responsable usuario opcional; validar consistencia geográfica y organizacional. |
| Usuario `ssbkptusuario` | `UUID user_uuid` | `identity_subject` texto único previsto; no asumir que UUID interno coincide con `sub`. |
| Rol `ssbkptrol` | `UUID role_uuid` | `enterprise_uuid` → Empresa. |
| Asignación `ssbkptusuariorol` | `UUID assignment_uuid` | Usuario + rol + alcance de empresa o sucursal. Equivalencia con `SSBKPTCONCESIONROL`/`SSBKPTALCANCE` requiere decisión; no duplicar por nombre. |
| Capacidad de rol `ssbkptrolcapacidad` | `UUID role_capability_uuid` | FK de rol; `capability` es enum textual, no FK a tabla `SSBKPTCAPACIDAD`. |
| Unidad `ssbkptunidad` | `UUID unit_uuid` | Empresa; código único por empresa previsto incluyendo bajas; restricciones y capacidades `UNIT_*` por validar en BD. |
| Campaña `ssbkptcampania` | `UUID campaign_uuid` | Empresa y sucursal opcional; cliente CF y ciclo comercial aún no implementados. |
| Contacto `ssbkptcontactocampania` | `UUID contact_uuid` | `campaign_uuid` → Campaña; indicador de destinatario no envía cotización. |
| Participante `ssbkptparticipantecampania` | `UUID participant_uuid` | Campaña y usuario; acceso exige además `CAMPAIGN_READ` en alcance. |
| Persona `KSSEGTPERSONEXAMPLE` | `String PERSON_CODE` | Ejemplo corporativo, generado con UUIDv7 como String; referencia `UserView`. No modificar por este plan. |
| Parámetros `SCSPETPARAMETRO` | `String CODIGOPARAMETRO` | Ejemplo corporativo con auditoría propia. No modificar por este plan. |

`@Entity(name=...)` no equivale necesariamente a nombre físico exacto una vez aplicada la estrategia de nombres. Verificar especialmente las dos entidades corporativas y las columnas entre comillas. El identificador UUID de País no requiere `legacyId` en el modelo objetivo de una base limpia; archivos históricos de migración no prueban el estado del esquema actual.

### Diagrama de lo mapeado actualmente

```mermaid
erDiagram
  PAIS ||--o{ EMPRESA : pais
  PAIS ||--o{ REGION : pais
  PAIS ||--o{ CIUDAD : pais
  REGION o|--o{ CIUDAD : region
  EMPRESA ||--o{ SUCURSAL : contiene
  EMPRESA ||--o{ FORMATO : contiene
  SUCURSAL o|--o{ FORMATO : asigna
  EMPRESA ||--o{ ESTABLECIMIENTO : contiene
  FORMATO ||--o{ ESTABLECIMIENTO : formato
  CIUDAD ||--o{ ESTABLECIMIENTO : ciudad
  REGION ||--o{ ESTABLECIMIENTO : region
  USUARIO o|--o{ ESTABLECIMIENTO : responsable
  EMPRESA ||--o{ ROL : define
  USUARIO ||--o{ USUARIOROL : recibe
  ROL ||--o{ USUARIOROL : asignado
  SUCURSAL o|--o{ USUARIOROL : alcance
  ROL ||--o{ ROLCAPACIDAD : contiene
  EMPRESA ||--o{ UNIDAD : define
  EMPRESA ||--o{ CAMPANIA : contiene
  SUCURSAL o|--o{ CAMPANIA : alcance
  CAMPANIA ||--o{ CONTACTO : incluye
  CAMPANIA ||--o{ PARTICIPANTE : incluye
  USUARIO ||--o{ PARTICIPANTE : participa
```

Las cardinalidades anteriores resumen las asociaciones previstas por el código; confirmar nulabilidad efectiva y reglas de negocio en cada clase y en PostgreSQL antes de usarlas como contrato definitivo. La visibilidad organizacional no se deduce de una FK.

## 5. Modelo objetivo por dominios

El siguiente diagrama muestra **relaciones conceptuales propuestas**, no tablas ya creadas. Los nombres del apéndice son etiquetas de trabajo del ERD; la tabla existente `ssbkptempresa` se conserva para empresa hasta que se decida otra cosa.

```mermaid
flowchart LR
 A[Identidad Keycloak] --> U[Usuario interno]
 U --> UR[Asignación usuario rol y alcance]
 UR --> R[Rol empresa]
 R --> RC[Capacidades del rol]
 E[Empresa] --> S[Sucursal]
 E --> UNIT[Unidad]
 E --> CAMP[Campaña borrador]
 S -. opcional .-> CAMP
 CH[Canal] --> MED[Medio] --> VAR[Variante]
 UNIT -. unidad .-> VAR
 VAR --> ACT[Activo]
 VAR --> CAP[Capacidad por periodo]
 CAMP --> ITEM[Ítem y componentes]
 ITEM -. consume al confirmar .-> ACT
 ITEM -. consume al confirmar .-> CAP
 CAMP --> VER[Versión comercial inmutable]
 VER --> RES[Reserva confirmada]
 RES --> ASIG[Asignaciones de inventario]
 CAMP --> OP[Plan operativo]
 AUD[Auditoría técnica inmutable] -. eventos .-> CAMP
```

### Invariantes por dominio

1. **Acceso:** resolver Keycloak `sub` a usuario activo; mantener capacidad junto a su asignación y alcance. Nunca combinar una capacidad otorgada en una empresa con el alcance de otra asignación. Las capacidades actuales son enum; decidir si se mantiene o si se crea catálogo con UUID y cómo migrar sin doble fuente.
2. **Organización:** País → Empresa → Sucursal → Formato → Establecimiento es una ruta funcional, pero el modelo actual no representa siempre esa cadena completa. Contexto puede ser ubicación, emplazamiento o plataforma; no exigir local a digital/editorial. Validar consistencia país/región/ciudad y empresa/sucursal/formato.
3. **Inventario:** Canal → Medio → Variante → Activo/capacidad; unidades asociadas al ámbito acordado. El ERD admite discrepancia sobre variante obligatoria en una pantalla LCD; no fijar `NOT NULL` hasta resolverla. Conservar vigencias de contexto y evitar sumar cantidades de unidades distintas.
4. **Comercial:** cliente único obtenido del WS CF; no crear maestro editable sustituto. Definir referencia externa, snapshot contractual y disponibilidad del proveedor. Clasificación por línea y componente; resolver si la clasificación auxiliar es una FK o relación múltiple, no JSON y FK a la vez.
5. **Versiones y reserva:** snapshots económicos inmutables; cotizar no bloquea; confirmar revalida disponibilidad e integra asignaciones y plan en transacción. Agregar demanda por recurso antes de validar y decidir rangos, bloqueos, aislamiento e idempotencia antes de implementar.
6. **Operación, documentos y finanzas:** versiones trazables, metadatos de archivos con almacenamiento privado, permisos de acceso y comprobaciones de adjuntos. Facturación y pago son ejes separados; adjuntar factura o finalizar campaña no demuestra pago.
7. **Integración y reportes:** outbox y entregas con reintentos e idempotencia; filtrar por alcance antes de conteos y exportaciones. No indexar ni conservar contenido de IA, payloads o PII sin reglas de seguridad y retención.

## 6. Hallazgos y optimización priorizada

| Prioridad | Hallazgo | Acción propuesta |
|---|---|---|
| Alta | El ERD no es un contrato físico, mezcla códigos string, PK compuestas y relaciones de referencia; 91 etiquetas incluyen un posible alias de documento. | Reconciliar nombres y propietarios con CF; aplicar UUID a las tablas propias y conservar códigos externos como texto. |
| Alta | Persona y Parámetros no siguen UUID nativo/auditoría nueva; Persona mantiene `UserView`. | Mantener como base y verificar sus dependencias; cualquier evolución requiere decisión del propietario corporativo. |
| Alta | `company_code` es entero opcional; empresa de negocio usa UUID; no todo recurso tiene FK empresa. | Definir si el campo legado se conserva; no utilizarlo para autorizar. Restringir por `enterprise_uuid` donde aplique. |
| Alta | Auditoría común no es historial; no se identificó entidad `SSBKPTAUDITORIA` implementada en los módulos revisados. | Diseñar eventos append-only por casos de uso, acceso, integridad transaccional y retención. |
| Alta | Capacidades son enum Java y la base existente puede conservar un `CHECK` antiguo. | Inventariar restricciones; validar nueva instalación y diseñar evolución controlada antes de conceder capacidades nuevas. |
| Alta | Concurrencia de reservas, intervalos y suma de demanda no están resueltas. | ADR de concurrencia, límites temporales, idempotencia y pruebas PostgreSQL antes de confirmar reservas. |
| Alta | Unicidad de usuario/correo sin distinguir mayúsculas coordinada en aplicación; restricciones declaradas no equivalen necesariamente a índice funcional. | Analizar duplicados y definir índices funcionales únicos si se aprueba esa regla; contemplar SQL y escritores externos. |
| Alta | Aislamiento y acciones en UI no sustituyen autorización backend. | Validar permisos y alcance por operación, mismo vínculo de concesión, pruebas entre empresas y filiales. |
| Media | Los índices declarados no demuestran índices reales; Hibernate `update` no concilia todos los cambios. | Comparar esquema generado con un inventario de constraints/índices; medir consultas y revisar planes antes de añadir índices. |
| Media | Logos/base64 y datos de documentos pueden aumentar costo de lectura. | Separar binarios de listados y usar almacenamiento privado con metadatos según política aprobada. |
| Media | `CatalogAuditEntity` es un segundo estándar potencialmente confuso. | Confirmar uso externo/reflexivo antes de retirar; acordar una única base para nuevas entidades. |
| Media | El selector de unidades y permisos usa concesiones de empresa; filtrado debe ocurrir antes de paginación. | Verificar listas, conteos, respuestas y permisos revocados con PostgreSQL real. |
| Media | Borrado lógico de unidades no contempla futuras variantes/capacidades porque no existen todavía. | Incorporar dependencias y bloquear cambios de semántica al implementar esas relaciones. |

### 6.1 Índices propuestos según acceso, sin duplicación automática

- Cada tabla hija: índice por su FK o compuesto que empiece por ella. Para catálogos filtrados por empresa y estado, evaluar `(enterprise_uuid, status, <uuid>)`; no crear uno por columna sin analizar redundancia.
- Asignaciones/capacidades: evaluar `(user_uuid, status, role_uuid)`, `(role_uuid, status, capability)` y los índices de sucursal según consultas reales. La unicidad de asignaciones activas requiere una decisión para distintos alcances y `NULL`.
- Participaciones: `(campaign_uuid, status)` y `(user_uuid, status)` ya están declarados; validar un índice único parcial `(campaign_uuid, user_uuid) WHERE status = true` si se aprueba esa regla. El bloqueo de aplicación no protege otros escritores.
- Campaña: índices para empresa/filial/estado y acceso por participante/creador según planes. Búsqueda `contains` con `%texto%` no suele usar B-tree ordinario: evaluar trigramas solo con volumen y extensión aprobados.
- Auditoría/outbox/idempotencia: índices por entidad/fecha, estado/próximo intento o alcance/clave según contrato; índices parciales, particiones y retención solo tras conocer carga y requisitos.
- Verificar consultas y escrituras con `EXPLAIN (ANALYZE, BUFFERS)` en datos de prueba representativos; no ejecutar `ANALYZE` de una operación mutadora sobre datos reales sin control transaccional. Un índice añade coste de escritura y almacenamiento.

## 7. Esquema y despliegue

El usuario ha solicitado levantar una base nueva y usar Hibernate: actualmente `LocalCatalogSchemaConfiguration` habilita `hibernate.hbm2ddl.auto=update` solo en `CONSOLA`, verifica PostgreSQL local, filtra tablas autorizadas y usa `hibernate.schema_update.unique_constraint_strategy=SKIP`. La base de datos debe existir antes del arranque; Hibernate no crea por sí mismo el contenedor de base PostgreSQL. El filtro incluye `ssbkptunidad` y limita explícitamente las operaciones.

Para desarrollo local vacío: crear una base dedicada, configurar credenciales mediante variables seguras, iniciar con el perfil previsto y revisar tablas, FK, índices y checks generados. `update` no es un mecanismo seguro de transformación general: renombres, `CHECK` de enums, índices existentes, conversiones y datos históricos pueden quedar desalineados. El script `docs/migrations/preflight_unidades.sql` es solo inventario; los scripts históricos de migración no son necesarios para una base realmente vacía y no deben ejecutarse por asumir su estado.

Para entornos compartidos o datos que deban preservarse, la especificación exige evolución reproducible y pruebas; las habilidades recomiendan migraciones versionadas con Hibernate `validate`. Esto entra en tensión con la preferencia de actualización automática: se propone mantener `update` únicamente local y acordar con el equipo un mecanismo reproducible para el resto. No habilitar cambios automáticos destructivos ni asumir que una compilación demuestra la integridad del esquema.

## 8. Orden de trabajo y aceptación

1. **Reconciliar inventario y propiedad:** distinguir las 15 entidades nuevas, los dos ejemplos, las 91 etiquetas y la discrepancia de alias; identificar tablas corporativas y fuentes externas.
2. **Fijar estándares físicos:** UUIDv7, nombres, auditoría mutable/inmutable, actor Keycloak, unicidad y convenciones de FK; documentar excepciones autorizadas.
3. **Revisar organización y acceso:** empresa/filial/contexto, rol/capacidad/alcance, unidad y las relaciones de País, Región, Ciudad, Formato y Establecimiento. Definir índices e integridad por empresa.
4. **Modelo mínimo de inventario:** canal, medio, unidad, variante, contexto, activo y periodos, de manera incremental. P-01/P-02/P-07 condicionan catálogos reales, cardinalidades y cálculo definitivo.
5. **Comercial:** contrato WS CF P-05; cliente único, participantes, ítems, clasificación por componente y snapshots. Mantener la API de borradores identificada como preliminar.
6. **Capacidad, tarifas y reserva:** resolver P-04/P-07/P-09, diseñar reglas de cantidad, precio y concurrencia y luego versión, asignación y outbox.
7. **Operación, documentos, finanzas y notificaciones:** definir permisos, evidencias, almacenamiento, retención y transiciones antes de implementarlas.
8. **Comprobación integral:** esquema generado en PostgreSQL, PK/FK/tipos/índices/checks, autorización entre empresas, auditoría, bajas, versiones, concurrencia y flujos Keycloak/frontend. Las pruebas concretas, datos y evidencia requieren planificación y ejecución separadas.

### Decisiones pendientes que bloquean restricciones definitivas

- P-01/P-02: catálogos CF, organización, ubicaciones y movilidad.
- P-03/P-05: clasificación y contrato del WS CF.
- P-04/P-07/P-09: precios, impuestos, redondeo, intervalos, precisión y cancelaciones.
- P-06/P-08: matriz de capacidades/alcances y transiciones de estado.
- P-11/P-12/P-14/P-15: integración, documentos, finanzas, retención y operación.

## 9. Apéndice: inventario trazable del ERD de origen

Cada renglón conserva el nombre lógico del ERD y su marca original de PK/FK para revisión. **Propuesta transversal:** añadir PK UUID propia a cada tabla del producto; convertir a UUID únicamente las FK que se confirmen como referencias internas a esa PK. Los nombres `CODIGO...` son nombres originales, no instrucciones para renombrar columnas ni prueba de que todos sean FK reales. La referencia externa CF, correlaciones y referencias polimórficas necesitan clasificación antes de aplicar el cambio. Las tablas de enlace sin PK marcada necesitan UUID propio y una unicidad de negocio separada. La columna PK propuesta es una convencion preliminar; para etiquetas sin entidad actual usa el nombre logico abreviado y debe revisarse antes del DDL. Las equivalencias con entidades actuales requieren confirmar el modelo, especialmente compania y concesion de rol. Los bloques repetidos se consolidan por nombre y el módulo corresponde a la primera aparición.


### 1. Acceso y permisos

| Etiqueta del ERD | PK marcada en el origen | PK UUID propuesta | Campos marcados FK en el origen |
|---|---|---|---|
| `SSBKPTUSUARIO` | `CODIGOUSUARIO` | `user_uuid` UUID (existente o equivalente por confirmar) | No marcada |
| `SSBKPTROL` | `CODIGOROL` | `role_uuid` UUID (existente o equivalente por confirmar) | No marcada |
| `SSBKPTCAPACIDAD` | `CODIGOCAPACIDAD` | `capacidad_uuid` UUID (provisional) | No marcada |
| `SSBKPTROLCAPACIDAD` | No marcada | `role_capability_uuid` UUID (existente o equivalente por confirmar) | `CODIGOCAPACIDAD`, `CODIGOROL` |
| `SSBKPTCONCESIONROL` | `CODIGOCONCESIONROL` | `assignment_uuid` UUID (existente o equivalente por confirmar) | `CODIGOROL`, `CODIGOUSUARIO` |
| `SSBKPTALCANCE` | `CODIGOALCANCE` | `alcance_uuid` UUID (provisional) | `CODIGOCOMPANIA`, `CODIGOCONCESIONROL`, `CODIGOSUCURSAL`, `CODIGOTERRITORIO` |

### 2. Organizacion y contextos

| Etiqueta del ERD | PK marcada en el origen | PK UUID propuesta | Campos marcados FK en el origen |
|---|---|---|---|
| `SSBKPTPAIS` | `CODIGOPAIS` | `country_uuid` UUID (existente o equivalente por confirmar) | No marcada |
| `SSBKPTCOMPANIA` | `CODIGOCOMPANIA` | `enterprise_uuid` UUID (existente o equivalente por confirmar) | `CODIGOPAIS` |
| `SSBKPTSUCURSAL` | `CODIGOSUCURSAL` | `subsidiary_uuid` UUID (existente o equivalente por confirmar) | `CODIGOCOMPANIA` |
| `SSBKPTFORMATO` | `CODIGOFORMATO` | `format_uuid` UUID (existente o equivalente por confirmar) | `CODIGOSUCURSAL` |
| `SSBKPTTERRITORIO` | `CODIGOTERRITORIO` | `territorio_uuid` UUID (provisional) | `CODIGOPADRE` |
| `SSBKPTCONTEXTO` | `CODIGOCONTEXTO` | `contexto_uuid` UUID (provisional) | `CODIGOFORMATO`, `CODIGOSUCURSAL` |
| `SSBKPTUBICACION` | No marcada | `ubicacion_uuid` UUID (provisional) | `CODIGOCIUDAD`, `CODIGOCONTEXTO`, `CODIGOPROVINCIA`, `CODIGOZONA` |
| `SSBKPTPLATAFORMA` | No marcada | `plataforma_uuid` UUID (provisional) | `CODIGOCONTEXTO` |
| `SSBKPTRESPONSABLE` | `CODIGORESPONSABLE` | `responsable_uuid` UUID (provisional) | `CODIGOCONTEXTO`, `CODIGOUSUARIO` |

### 3. Inventario y capacidad

| Etiqueta del ERD | PK marcada en el origen | PK UUID propuesta | Campos marcados FK en el origen |
|---|---|---|---|
| `SSBKPTCANAL` | `CODIGOCANAL` | `canal_uuid` UUID (provisional) | No marcada |
| `SSBKPTCANALATRIBUTO` | No marcada | `canalatributo_uuid` UUID (provisional) | `CODIGOCANAL` |
| `SSBKPTMEDIO` | `CODIGOMEDIO` | `medio_uuid` UUID (provisional) | `CODIGOCANAL` |
| `SSBKPTMEDIOCONTEXTO` | No marcada | `mediocontexto_uuid` UUID (provisional) | `CODIGOMEDIO` |
| `SSBKPTUNIDAD` | `CODIGOUNIDAD` | `unit_uuid` UUID (existente o equivalente por confirmar) | No marcada |
| `SSBKPTVARIANTE` | `CODIGOVARIANTE` | `variante_uuid` UUID (provisional) | `CODIGOMEDIO`, `CODIGOUNIDAD` |
| `SSBKPTVARIANTECONTEXTO` | No marcada | `variantecontexto_uuid` UUID (provisional) | `CODIGOVARIANTE` |
| `SSBKPTACTIVO` | `CODIGOACTIVO` | `activo_uuid` UUID (provisional) | `CODIGOVARIANTE` |
| `SSBKPTACTIVOCONTEXTO` | `CODIGOACTIVOCONTEXTO` | `activocontexto_uuid` UUID (provisional) | `CODIGOACTIVO`, `CODIGOCONTEXTO` |
| `SSBKPTPERIODO` | `CODIGOPERIODO` | `periodo_uuid` UUID (provisional) | `CODIGOCONTEXTO`, `CODIGOMEDIO` |
| `SSBKPTCIERREPERIODO` | `CODIGOCIERREPERIODO` | `cierreperiodo_uuid` UUID (provisional) | `CODIGOPERIODO` |
| `SSBKPTCAPACIDADINVENTARIO` | `CODIGOCAPACIDADINVENTARIO` | `capacidadinventario_uuid` UUID (provisional) | `CODIGOPERIODO`, `CODIGOUNIDAD`, `CODIGOVARIANTE` |
| `SSBKPTBLOQUEO` | `CODIGOBLOQUEO` | `bloqueo_uuid` UUID (provisional) | `CODIGOACTIVO`, `CODIGOCAPACIDAD` |
| `SSBKPTPAQUETE` | `CODIGOPAQUETE` | `paquete_uuid` UUID (provisional) | No marcada |
| `SSBKPTVERSIONPAQUETE` | `CODIGOVERSIONPAQUETE` | `versionpaquete_uuid` UUID (provisional) | `CODIGOPAQUETE` |
| `SSBKPTCOMPONENTEPAQUETE` | `CODIGOCOMPONENTEPAQUETE` | `componentepaquete_uuid` UUID (provisional) | `CODIGOACTIVO`, `CODIGOCONTEXTO`, `CODIGOUNIDAD`, `CODIGOVARIANTE`, `CODIGOVERSIONPAQUETE` |

### 4. Tarifas y comisiones

| Etiqueta del ERD | PK marcada en el origen | PK UUID propuesta | Campos marcados FK en el origen |
|---|---|---|---|
| `SSBKPTPRECIOREFERENCIA` | `CODIGOPRECIOREFERENCIA` | `precioreferencia_uuid` UUID (provisional) | `CODIGOACTIVO`, `CODIGOCONTEXTO`, `CODIGOUNIDADCOBRO`, `CODIGOVARIANTE` |
| `SSBKPTREGLATARIFA` | `CODIGOREGLATARIFA` | `reglatarifa_uuid` UUID (provisional) | `CODIGOREFERENCIAALCANCE` |
| `SSBKPTVERSIONREGLATARIFA` | `CODIGOVERSIONREGLA` | `versionreglatarifa_uuid` UUID (provisional) | `CODIGOREGLA` |
| `SSBKPTPOLITICADESCUENTO` | `CODIGOPOLITICADESCUENTO` | `politicadescuento_uuid` UUID (provisional) | `CODIGOREFERENCIAALCANCE` |
| `SSBKPTPARTNER` | `CODIGOPARTNER` | `partner_uuid` UUID (provisional) | `CODIGOCLIENTECF`, `CODIGOUSUARIO` |
| `SSBKPTCOMISIONPARTNER` | `CODIGOCOMISIONPARTNER` | `comisionpartner_uuid` UUID (provisional) | `CODIGOPARTNER`, `CODIGOREFERENCIAALCANCE` |
| `SSBKPTHISTORIALCOMISION` | `CODIGOHISTORIAL` | `historialcomision_uuid` UUID (provisional) | `CODIGOPARTNER` |
| `SSBKPTCLIENTECF` | `CODIGOCLIENTECF` | `clientecf_uuid` UUID (provisional) | `CODIGOEXTERNO` |

### 5. Comercial y cotizacion

| Etiqueta del ERD | PK marcada en el origen | PK UUID propuesta | Campos marcados FK en el origen |
|---|---|---|---|
| `SSBKPTCAMPANIA` | `CODIGOCAMPANIA` | `campaign_uuid` UUID (existente o equivalente por confirmar) | `CODIGOCLIENTECF`, `CODIGOUSUARIOEJECUTIVO`, `CODIGOVERSIONACTUAL` |
| `SSBKPTTERCEROCAMPANIA` | `CODIGOTERCEROCAMPANIA` | `tercerocampania_uuid` UUID (provisional) | `CODIGOCAMPANIA`, `CODIGOCLIENTECF` |
| `SSBKPTCONTACTOCAMPANIA` | `CODIGOCONTACTOCAMPANIA` | `contact_uuid` UUID (existente o equivalente por confirmar) | `CODIGOCAMPANIA` |
| `SSBKPTPARTICIPANTECAMPANIA` | `CODIGOPARTICIPANTECAMPANIA` | `participant_uuid` UUID (existente o equivalente por confirmar) | `CODIGOCAMPANIA`, `CODIGOUSUARIO` |
| `SSBKPTITEMCAMPANIA` | `CODIGOITEMCAMPANIA` | `itemcampania_uuid` UUID (provisional) | `CODIGOACTIVO`, `CODIGOCAMPANIA`, `CODIGOCLASIFICACIONAUX`, `CODIGOCOMPONENTEPAQUETE`, `CODIGOCONTEXTO`, `CODIGODEPARTAMENTO`, `CODIGOITEMPADRE`, `CODIGOSECTOR`, `CODIGOUNIDAD`, `CODIGOVARIANTE`, `CODIGOVERSIONPAQUETE` |
| `SSBKPTRANGOITEM` | `CODIGORANGOITEM` | `rangoitem_uuid` UUID (provisional) | `CODIGOITEM` |
| `SSBKPTHISTORIALCLASIFICACION` | `CODIGOHISTORIAL` | `historialclasificacion_uuid` UUID (provisional) | `CODIGOITEM` |
| `SSBKPTVERSIONCAMPANIA` | `CODIGOVERSION` | `versioncampania_uuid` UUID (provisional) | `CODIGOCAMPANIA`, `CODIGOVERSIONPADRE` |
| `SSBKPTLINEAVERSION` | `CODIGOLINEA` | `lineaversion_uuid` UUID (provisional) | `CODIGOACTIVO`, `CODIGOCONTEXTO`, `CODIGOITEMORIGEN`, `CODIGOLINEAPADRE`, `CODIGOUNIDAD`, `CODIGOVARIANTE`, `CODIGOVERSION` |
| `SSBKPTCOTIZACION` | `CODIGOCOTIZACION` | `cotizacion_uuid` UUID (provisional) | `CODIGOCAMPANIA`, `CODIGOVERSION`, `CODIGOVERSIONDOCUMENTO` |
| `SSBKPTENVIOCOTIZACION` | `CODIGOENVIO` | `enviocotizacion_uuid` UUID (provisional) | `CODIGOCOTIZACION` |
| `SSBKPTDEPARTAMENTO` | `CODIGODEPARTAMENTO` | `departamento_uuid` UUID (provisional) | No marcada |
| `SSBKPTCLASIFICACIONAUX` | `CODIGOCLASIFICACIONAUX` | `clasificacionaux_uuid` UUID (provisional) | No marcada |
| `SSBKPTSECTOR` | `CODIGOSECTOR` | `sector_uuid` UUID (provisional) | No marcada |

### 6. Reservas y asignaciones

| Etiqueta del ERD | PK marcada en el origen | PK UUID propuesta | Campos marcados FK en el origen |
|---|---|---|---|
| `SSBKPTRESERVA` | `CODIGORESERVA` | `reserva_uuid` UUID (provisional) | `CODIGOCAMPANIA`, `CODIGOVERSIONACEPTADA` |
| `SSBKPTASIGNACION` | `CODIGOASIGNACION` | `asignacion_uuid` UUID (provisional) | `CODIGOACTIVO`, `CODIGOCAPACIDAD`, `CODIGOLINEAVERSION`, `CODIGORESERVA` |
| `SSBKPTOCUPACIONACTIVO` | `CODIGOOCUPACIONACTIVO` | `ocupacionactivo_uuid` UUID (provisional) | `CODIGOACTIVO`, `CODIGOORIGEN` |
| `SSBKPTCAMBIORESERVA` | `CODIGOCAMBIO` | `cambioreserva_uuid` UUID (provisional) | `CODIGORESERVA`, `CODIGOVERSIONDESTINO`, `CODIGOVERSIONORIGEN` |
| `SSBKPTANULACION` | `CODIGOANULACION` | `anulacion_uuid` UUID (provisional) | `CODIGORESERVA` |
| `SSBKPTLINEAANULACION` | `CODIGOLINEAANULACION` | `lineaanulacion_uuid` UUID (provisional) | `CODIGOANULACION`, `CODIGOASIGNACION` |

### 7. Documentos

| Etiqueta del ERD | PK marcada en el origen | PK UUID propuesta | Campos marcados FK en el origen |
|---|---|---|---|
| `SSBKPTDOCUMENTO` | `CODIGODOCUMENTO` | `documento_uuid` UUID (provisional) | `CODIGOCAMPANIA` |
| `SSBKPTVERSIONDOCUMENTO` | `CODIGOVERSIONDOCUMENTO` | `versiondocumento_uuid` UUID (provisional) | `CODIGOARCHIVO`, `CODIGODOCUMENTO` |
| `SSBKPTARCHIVO` | `CODIGOARCHIVO` | `archivo_uuid` UUID (provisional) | No marcada |

### 8. Operacion

| Etiqueta del ERD | PK marcada en el origen | PK UUID propuesta | Campos marcados FK en el origen |
|---|---|---|---|
| `SSBKPTPLANOPERATIVO` | `CODIGOPLANOPERATIVO` | `planoperativo_uuid` UUID (provisional) | `CODIGOCAMPANIA` |
| `SSBKPTVERSIONPLAN` | `CODIGOVERSIONPLAN` | `versionplan_uuid` UUID (provisional) | `CODIGOPLAN`, `CODIGOVERSIONORIGEN` |
| `SSBKPTCOMPONENTEPLAN` | `CODIGOCOMPONENTEPLAN` | `componenteplan_uuid` UUID (provisional) | `CODIGOCONTEXTO`, `CODIGOLINEAVERSION`, `CODIGOREVISION` |
| `SSBKPTPLANTILLA` | `CODIGOPLANTILLA` | `plantilla_uuid` UUID (provisional) | `CODIGOCANAL`, `CODIGOMEDIO`, `CODIGOVARIANTE` |
| `SSBKPTTAREAPLANTILLA` | `CODIGOTAREAPLANTILLA` | `tareaplantilla_uuid` UUID (provisional) | `CODIGOPLANTILLA` |
| `SSBKPTFRENTE` | `CODIGOFRENTE` | `frente_uuid` UUID (provisional) | `CODIGOCOMPONENTE`, `CODIGOCONTEXTO`, `CODIGOPLANOPERATIVO`, `CODIGOUSUARIORESPONSABLE` |
| `SSBKPTTAREA` | `CODIGOTAREA` | `tarea_uuid` UUID (provisional) | `CODIGOFRENTE` |
| `SSBKPTASIGNACIONTAREA` | No marcada | `asignaciontarea_uuid` UUID (provisional) | `CODIGOTAREA`, `CODIGOUSUARIO` |
| `SSBKPTDEPENDENCIATAREA` | No marcada | `dependenciatarea_uuid` UUID (provisional) | `CODIGOTAREA`, `CODIGOTAREAPRECEDENTE` |
| `SSBKPTLISTACONTROL` | `CODIGOLISTACONTROL` | `listacontrol_uuid` UUID (provisional) | `CODIGOTAREA` |
| `SSBKPTEVIDENCIA` | `CODIGOEVIDENCIA` | `evidencia_uuid` UUID (provisional) | `CODIGOTAREA` |
| `SSBKPTEVIDENCIAARCHIVO` | No marcada | `evidenciaarchivo_uuid` UUID (provisional) | `CODIGOARCHIVO`, `CODIGOEVIDENCIA` |
| `SSBKPTINCIDENTE` | `CODIGOINCIDENTE` | `incidente_uuid` UUID (provisional) | `CODIGOCOMPONENTE`, `CODIGOTAREA` |
| `SSBKPTRETIRO` | `CODIGORETIRO` | `retiro_uuid` UUID (provisional) | `CODIGOCOMPONENTE` |
| `SSBKPTCIERREOPERATIVO` | `CODIGOCIERREOPERATIVO` | `cierreoperativo_uuid` UUID (provisional) | `CODIGOPLANOPERATIVO` |

### 9. Finanzas

| Etiqueta del ERD | PK marcada en el origen | PK UUID propuesta | Campos marcados FK en el origen |
|---|---|---|---|
| `SSBKPTREFERENCIAFINANCIERA` | `CODIGOREFERENCIA` | `referenciafinanciera_uuid` UUID (provisional) | `CODIGOCAMPANIA`, `CODIGOVERSIONDOCUMENTO` |
| `SSBKPTDOCUMENTOVERSION` | `CODIGOVERSIONDOCUMENTO` | `documentoversion_uuid` UUID (provisional) | `CODIGOARCHIVO`, `CODIGODOCUMENTO` |

### 10. Notificaciones

| Etiqueta del ERD | PK marcada en el origen | PK UUID propuesta | Campos marcados FK en el origen |
|---|---|---|---|
| `SSBKPTNOTIFICACION` | `CODIGONOTIFICACION` | `notificacion_uuid` UUID (provisional) | `CODIGOEVENTO`, `CODIGOUSUARIO` |
| `SSBKPTENTREGANOTIFICACION` | `CODIGOENTREGANOTIFICACION` | `entreganotificacion_uuid` UUID (provisional) | `CODIGONOTIFICACION` |
| `SSBKPTREGLANOTIFICACION` | `CODIGOREGLANOTIFICACION` | `reglanotificacion_uuid` UUID (provisional) | No marcada |
| `SSBKPTPREFERENCIANOTIFICACION` | `CODIGOPREFERENCIANOTIFICACION` | `preferencianotificacion_uuid` UUID (provisional) | `CODIGOUSUARIO` |
| `SSBKPTPLANTILLANOTIFICACION` | `CODIGOPLANTILLANOTIFICACION` | `plantillanotificacion_uuid` UUID (provisional) | No marcada |

### 11. Auditoria e integracion

| Etiqueta del ERD | PK marcada en el origen | PK UUID propuesta | Campos marcados FK en el origen |
|---|---|---|---|
| `SSBKPTAUDITORIA` | `CODIGOEVENTO` | `auditoria_uuid` UUID (provisional) | No marcada |
| `SSBKPTNOTAACTIVIDAD` | `CODIGONOTAACTIVIDAD` | `notaactividad_uuid` UUID (provisional) | `CODIGOENTIDAD` |
| `SSBKPTIDEMPOTENCIA` | `CODIGOIDEMPOTENCIA` | `idempotencia_uuid` UUID (provisional) | No marcada |
| `SSBKPTOUTBOX` | `CODIGOOUTBOX` | `outbox_uuid` UUID (provisional) | `CODIGOAGREGADO`, `CODIGOCORRELACION` |
| `SSBKPTEXPORTACION` | `CODIGOEXPORTACION` | `exportacion_uuid` UUID (provisional) | `CODIGOARCHIVO` |
| `SSBKPTSALUDINTEGRACION` | `CODIGOSALUDINTEGRACION` | `saludintegracion_uuid` UUID (provisional) | No marcada |
| `SSBKPTINTERACCIONIA` | `CODIGOINTERACCIONIA` | `interaccionia_uuid` UUID (provisional) | `CODIGOUSUARIO` |

**Lectura del inventario:** la falta de marca no significa que la relacion no exista. Los campos marcados FK pueden incluir referencias externas o polimorficas; se requiere revisar el bloque y la relacion concreta antes de imponer una FK fisica. La informacion se extrajo del ERD de referencia y puede reunir marcas de bloques repetidos.

## 10. Plan para completar el diccionario de datos

El inventario del apartado 9 resume las PK y FK. El apartado 13 incorpora una
fila por campo identificado en los diagramas del ERD, con sus tipos y marcas
originales. Para convertirlo en diccionario físico aprobado todavía falta
resolver nulabilidad, longitud, reglas, destinos de FK, cotejo con Java y base
real. No convertir automáticamente todas las columnas llamadas
`CODIGO...` en UUID: hay identificadores internos, códigos funcionales y
referencias externas con significados distintos.

| Dato del diccionario | Contenido mínimo |
|---|---|
| Tabla y módulo | Etiqueta original, nombre físico propuesto, entidad Java si existe, estado y responsable. |
| Campo | Nombre original, nombre físico propuesto y atributo Java o DTO asociado. |
| Tipo | Tipo PostgreSQL y Java propuestos; longitud o precisión únicamente cuando esté sustentada. |
| Identidad | PK, FK, clave de negocio, referencia externa o atributo común; destino y cardinalidad de cada FK confirmada. |
| Integridad | Nulabilidad, valor inicial, unicidad, índices y regla de baja o preservación histórica. |
| Origen | Especificación o ERD, código actual, propuesta y decisión pendiente con su responsable. |

Orden recomendado: primero reconciliar las 91 etiquetas, el posible alias de
documento y el catálogo de capacidades; después documentar íntegramente las 15
entidades actuales, contrastar los campos heredados de auditoría y continuar
por módulos. Comparar cada tabla con las especificaciones y registrar conflictos
sin descartar campos del origen. Revisar y aprobar cada grupo antes de traducirlo
a entidades y restricciones; el conteo de tablas no es un criterio de cierre.

### Ejemplo de ficha completa: País en el código actual

Esta ficha refleja el mapeo Java revisado; el tipo físico final debe confirmarse
en PostgreSQL y las reglas propuestas deben acordarse por separado.

| Columna declarada | Tipo Java | Mapeo y origen |
|---|---|---|
| `country_uuid` | `UUID` | PK, no nula, no actualizable; generador UUID v7. |
| `name` | `String` | Obligatorio; columna declarada `text`. |
| `code` | `String` | Obligatorio; código funcional textual, no PK. |
| `"phoneCode"` | `String` | Obligatorio; nombre entre comillas en el mapeo Java. |
| `COMPANY_CODE` | `Integer` | Heredado, opcional; no es FK a Empresa ni autoriza acceso. |
| `STATUS` | `Boolean` | Heredado, no nulo; estado para baja lógica. |
| `CREATED_BY_USER` | `String` | Heredado, no nulo, hasta 255; no actualizable. |
| `CREATED_DATE` | `Instant` | Heredado, no nulo y no actualizable. |
| `LAST_MODIFIED_BY_USER` | `String` | Heredado, hasta 255; la anotación permite nulos. |
| `LAST_MODIFIED_DATE` | `Instant` | Heredado; la anotación permite nulos. |
| `CREATED_FROM_IP` | `String` | Heredado, hasta 45, no actualizable; opcional. |
| `UPDATED_FROM_IP` | `String` | Heredado, hasta 45; opcional. |
| `VERSION` | `Integer` | Heredado, no nulo, con `@Version`. |

El `@Index` declarado en País cubre `COMPANY_CODE` y `STATUS`. Los DTOs de
creación y modificación tienen validaciones propias y la respuesta incluye
`AuditInfo`; no todos los campos físicos se envían al frontend. Esta ficha no
afirma que exista una restricción única para `code` ni que PostgreSQL tenga ya
exactamente estas columnas.

## 11. Camino de implementación y arranque

### 11.1 Patrón de implementación para cada entidad nueva

`PersonEntity` es la referencia del proyecto y `CountryEntity` es el camino ya
aplicado en CF Media. En el código revisado País utiliza `UUID` v7,
`BookingAuditableEntity`, interfaces de servicio y repositorio, implementación
de repositorio y servicio, controlador, DTO de creación, DTO de modificación y
respuesta con `AuditInfo`. `CorporateAudit` asigna auditoría desde el backend.
El código actual no contiene una clase `CountryVo`; `PersonVo` existe y hereda
de `BaseAuditableVo`. No se debe afirmar que ambos contratos son idénticos.

Para cada módulo nuevo: (1) acordar campos, alcance, reglas y relaciones;
(2) mapear entidad e índices; (3) implementar repositorio y consultas acotadas;
(4) implementar transacciones, permisos, auditoría, versión y baja con
dependencias; (5) definir solicitudes y respuesta, controlador y seguridad;
(6) integrar esquema y documentar API; (7) verificar en PostgreSQL, seguridad y
frontend antes de llamar completa a la etapa. El VO común se decide según el
contrato real, sin exponer entidad JPA ni permitir al cliente fijar auditoría.

### 11.2 Secuencia de código a desarrollar

| Orden | Grupo | Situación / requisito de entrada |
|---|---|---|
| 0 | Entorno, esquema local, Keycloak, auditoría y seguridad | Base PostgreSQL existente; validar arranque, esquema, token y contexto. Persona y Parámetros siguen siendo ejemplos sin cambios. |
| 1 | País, Empresa, Región, Ciudad, Sucursal, Formato y Establecimiento | Ya tienen entidades; revisar relaciones, restricciones, UUID y baja lógica. Sucursal depende de Empresa; Ciudad de País y opcionalmente Región; Establecimiento depende de Empresa, Formato, Ciudad y Región. |
| 2 | Usuario, Rol, asignación y capacidades | Ya implementados de forma inicial; validar índice de identidad y permisos por empresa/filial. El rol pertenece a Empresa. No existe tabla de capacidades independiente en el código actual. |
| 3 | Unidad | Entidad inicial implementada por empresa; requiere capacidades `UNIT_*` con alcance de empresa. Validar índice y restricciones generadas. |
| 4 | Contexto, Canal, Medio y Variante | Pendientes. Acordar organización, taxonomía, compatibilidad de contextos y obligatoriedad de variante antes de cerrar cardinalidades. |
| 5 | Activo, historial de contexto, Periodo, Capacidad, Bloqueo, Paquete y componentes | Pendientes; se apoyan en contexto, medios, variantes y unidades. No inventar reglas de solapamiento o precisión aún no aprobadas. |
| 6 | Referencia/adapter de cliente CF y campaña con ítems | Borradores y participantes ya son parciales; contrato WS CF aún no disponible. Una referencia o snapshot no constituye un maestro editable local. |
| 7 | Tarifas, snapshots, cotización, reserva y asignaciones | Pendientes de inventario y políticas; resolver precios, moneda, rangos, concurrencia e idempotencia. Cotizar no reserva. |
| 8 | Operación, documentos, notificaciones, finanzas y reportes | Implementar por dependencias tras reserva y decisiones funcionales; separar estados y permisos. |

### 11.3 Orden para poblar una base de prueba limpia con lo implementado

Este orden es para el perfil local `CONSOLA` con Keycloak habilitado; las rutas
parten de `/bkpServices/api/v1`. Una base PostgreSQL debe existir previamente.
Hibernate puede crear/actualizar las tablas incluidas en su filtro, pero se
deben comprobar las restricciones y el índice único de `identity_subject`.
La presencia del código no demuestra que el arranque o las tablas funcionen en
una instalación concreta.

1. Configurar conexión PostgreSQL local, Keycloak `booking`, cliente Angular,
   usuario de pruebas y `ADMIN` de Keycloak. Iniciar backend y confirmar el
   esquema generado; contemplar las dependencias corporativas como `UserView`.
2. Obtener access token y ejecutar `POST /me/profile` para obtener el UUID del
   usuario interno. La respuesta del primer ingreso puede ser `201`; una
   existente activa, `200`. No crear manualmente una asociación de `sub`.
3. Con el usuario autorizado de Keycloak, crear País por `POST /countries`.
   Guardar el UUID devuelto; no enviar un identificador numérico antiguo.
4. Crear Empresa por `POST /enterprises` usando `countryId`. Guardar su UUID.
   La creación administrativa usa el rol `ADMIN` de Keycloak en el código actual;
   no exige una empresa previa en el token para iniciar este catálogo.
5. Crear Rol por `POST /roles` con el UUID de empresa. Asignar las capacidades
   necesarias mediante `POST /roles/{roleId}/capabilities`; por ejemplo
   `UNIT_READ`, `UNIT_CREATE` y las capacidades `CAMPAIGN_*` que correspondan.
6. Asociar ese rol al usuario interno por
   `POST /users/{userId}/role-assignments` con `scope: ENTERPRISE`. El rol
   `ADMIN` de Keycloak administra asignaciones; no concede por sí mismo las
   capacidades internas para operar unidades o campañas.
7. Crear Sucursal (`/subsidiaries`) si se utilizará alcance de filial. Crear
   Región (`/regions`) con País, Ciudad (`/cities`) con País y, si aplica,
   Región; Formato (`/formats`) con Empresa y, si aplica, Sucursal. Estos
   catálogos pueden prepararse en paralelo cuando sus padres ya existan.
8. Crear Establecimiento (`/establishments`) usando Empresa, Formato, Ciudad y
   Región existentes; asignar responsable solo si corresponde. Crear Unidad
   (`/units`) con Empresa y capacidad `UNIT_CREATE` de alcance empresa.
9. Crear un borrador por `POST /campaigns` con Empresa y Sucursal opcional,
   usando `CAMPAIGN_CREATE`; añadir contactos y participantes según capacidades
   y alcance. Esto no integra al cliente CF, no cotiza ni reserva inventario.

Para cada recurso usar los UUID reales devueltos por su creación y conservar la
`version` para modificaciones y bajas. Revisar las rutas y cuerpos en sus DTOs
y en la documentación específica antes de cargar datos. El resultado de las
operaciones y la creación efectiva de restricciones aún requieren verificación.

```mermaid
flowchart TD
  K[Keycloak y perfil interno] --> A[Usuario interno]
  P[País] --> E[Empresa]
  P --> R[Región]
  P --> C[Ciudad]
  R -. opcional .-> C
  E --> S[Sucursal]
  E --> F[Formato]
  S -. opcional .-> F
  E --> RO[Rol interno]
  A --> AR[Asignación de rol]
  RO --> AR
  E --> U[Unidad]
  AR -. capacidad UNIT_CREATE .-> U
  E --> ES[Establecimiento]
  F --> ES
  C --> ES
  R --> ES
  E --> CA[Campaña borrador]
  AR -. capacidad CAMPAIGN_CREATE .-> CA
```

La secuencia de carga propuesta no prueba permisos ni representa aún el
flujo comercial completo. Las dependencias futuras de unidades deben añadirse
al control de baja cuando se implementen variantes y capacidades.

## 12. Sprints propuestos y camino completo

La numeración siguiente es una **propuesta de agrupación para revisar el
desarrollo**, no una duración, compromiso contractual ni sustitución del
backlog DEV-01 a DEV-17. La duración y capacidad de cada sprint se acordarán con
el equipo. Los sprints pueden solaparse para contratos y diseño cuando las
dependencias lo permitan; el cierre funcional exige los criterios indicados.
En cada entidad se sigue el camino de País: entidad UUID y auditoría aplicable,
relaciones, DTO, repositorio, servicio, validación, permisos, controlador,
documentación y verificación. Para eventos, snapshots o enlaces no se fuerza
un CRUD público ni una baja mutable si su semántica no lo permite.

| Sprint | Entrega / trazabilidad | Dependencias y criterio de revisión |
|---|---|---|
| S0 | Entorno, esquema, auditoría, idempotencia y outbox; DEV-01/02 | PostgreSQL local, Keycloak y estrategia de esquema; acordar trazabilidad transaccional y consumidores. El diseño de eventos no autoriza incluir datos sensibles. |
| S1 | Usuarios, roles, capacidades y alcance; DEV-02 | Empresa para roles; validar identidad, concesión y alcance en la misma relación. Las tablas de capacidad/alcance del ERD no se duplican sin reconciliarlas con el enum y asignaciones actuales. AC-20. |
| S2 | País, empresa, sucursal, organización, ubicaciones y plataformas; DEV-03 | Padres primero; contexto local/emplazamiento/plataforma sin forzar un local a digital. Confirmar P-02. |
| S3 | Canales, atributos, medios, contextos permitidos y unidades; DEV-03/04 | Permisos y alcance aprobados; unidad ya existe provisionalmente por empresa. Validar reglas de catálogo y baja. |
| S4 | Variantes, activos y movimientos de contexto; DEV-04 | S2/S3; resolver ejemplo LCD y variante obligatoria, vigencias y compatibilidad P-01/P-02. |
| S5 | Periodos, cierres, capacidad y bloqueos; DEV-05 | S4; cantidades, unidad, límites temporales y zona acordados P-07. Sin afirmar disponibilidad definitiva antes de resolver solapamientos. |
| S6 | Paquetes, versiones y componentes; DEV-05 | S4/S5; composición versionada, cantidades y relación con recursos. Paquete no crea capacidad. |
| S7 | Precios de referencia, reglas, versiones y descuentos; DEV-06 | S3/S4; precedencia, sugerida cero, impuestos y redondeo P-04. Cálculo decimal y explicación. |
| S8 | Partner, comisión e historial; DEV-06 | S7 y contrato CF P-05; acceso y visibilidad de comisiones, trazabilidad y alcance aprobados. |
| S9 | Cliente CF, campaña, terceros, contactos, participantes y clasificación; DEV-07 | S1/S2 y contrato WS P-05; el borrador actual es parcial. No crear maestro editable; clasificación por ítem y componente. |
| S10 | Ítems, rangos e historial de clasificación; DEV-07/08 | S4-S6/S9; reglas P-03/P-07, sin reservas al seleccionar o editar. AC-03/10/11. |
| S11 | Versiones comerciales, documentos, cotización y envío; DEV-09 | S7/S9/S10, almacenamiento y correo P-11/P-12. Snapshots inmutables; envío confirmado no reserva. |
| S12 | Reserva, asignación, ocupación, cambios y anulación; DEV-10 | S5-S7/S10-S11; ADR de concurrencia, rangos, idempotencia y cancelación. AC-01/02/04/05/06/19. |
| S13 | Plan operativo, revisiones, plantillas y tareas; DEV-11 | S12 y políticas P-08/P-10; una confirmación produce un plan lógico sin duplicación. |
| S14 | Ejecución, checklist, evidencia, incidencias, retiro y cierre; DEV-12 | S13 y contratos de archivos; permisos, transiciones y preservación de evidencia. AC-14/15/16/17. |
| S15 | Finanzas, notificaciones y preferencias; DEV-13/14 | S12-S14 y acuerdos P-11/P-14; facturación y pago son independientes, reintentos no revierten reserva. AC-18/26. |
| S16 | Exportación, salud de integraciones, métricas e IA; DEV-15/16 | Alcance, fórmulas y proveedor P-13/P-16; filtrar antes de agregados y exportar con corte. AC-20/21/23/24/25. |
| S17 | Integración completa y aceptación; DEV-17 | Evidencia de esquema, seguridad, concurrencia, datos, recuperación y aceptación; no marcar integración externa completa sin contrato real. |

### Dependencias de carga para el primer recorrido

`Keycloak → usuario interno` y `País → Empresa → Rol/capacidades → asignación`
desbloquean el acceso; `Empresa → Sucursal/Formato/Unidad`, `País → Región →
Ciudad`, y `Empresa + Formato + Ciudad + Región → Establecimiento` preparan la
organización. Después, cuando estén implementados y aprobados: `Contexto + Canal
→ Medio + Unidad → Variante → Activo/Periodo/Capacidad → Paquete`; en paralelo
el adaptador CF permite `Cliente → Campaña → ítems → cotización → reserva →
plan operativo`. Las flechas describen dependencias funcionales propuestas; no
significan que un recurso aprobado deba insertarse solo por datos de ejemplo.

### Asignación de cada etiqueta del ERD a un sprint

La siguiente matriz asigna **cada etiqueta identificada** a una entrega
principal. Una referencia puede ser necesaria antes para el diseño de su
contrato; no se crean tablas ficticias para que coincida el total. Las 15
entidades CF Media ya mapeadas, incluidas las que no figuran como tablas
independientes en este ERD, requieren revisión en los sprints indicados.
`SSBKPTVERSIONDOCUMENTO` y `SSBKPTDOCUMENTOVERSION` se conservan en S11 como
posible alias, pendientes de reconciliación. `PersonEntity` y
`ParametersEntity` permanecen como ejemplos corporativos sin modificar.

| Sprint | Etiquetas del ERD asignadas para revision |
|---|---|
| S0 | `SSBKPTAUDITORIA`, `SSBKPTIDEMPOTENCIA`, `SSBKPTOUTBOX` |
| S1 | `SSBKPTUSUARIO`, `SSBKPTROL`, `SSBKPTCAPACIDAD`, `SSBKPTROLCAPACIDAD`, `SSBKPTCONCESIONROL`, `SSBKPTALCANCE` |
| S2 | `SSBKPTPAIS`, `SSBKPTCOMPANIA`, `SSBKPTSUCURSAL`, `SSBKPTFORMATO`, `SSBKPTTERRITORIO`, `SSBKPTCONTEXTO`, `SSBKPTUBICACION`, `SSBKPTPLATAFORMA`, `SSBKPTRESPONSABLE` |
| S3 | `SSBKPTCANAL`, `SSBKPTCANALATRIBUTO`, `SSBKPTMEDIO`, `SSBKPTMEDIOCONTEXTO`, `SSBKPTUNIDAD` |
| S4 | `SSBKPTVARIANTE`, `SSBKPTVARIANTECONTEXTO`, `SSBKPTACTIVO`, `SSBKPTACTIVOCONTEXTO` |
| S5 | `SSBKPTPERIODO`, `SSBKPTCIERREPERIODO`, `SSBKPTCAPACIDADINVENTARIO`, `SSBKPTBLOQUEO` |
| S6 | `SSBKPTPAQUETE`, `SSBKPTVERSIONPAQUETE`, `SSBKPTCOMPONENTEPAQUETE` |
| S7 | `SSBKPTPRECIOREFERENCIA`, `SSBKPTREGLATARIFA`, `SSBKPTVERSIONREGLATARIFA`, `SSBKPTPOLITICADESCUENTO` |
| S8 | `SSBKPTPARTNER`, `SSBKPTCOMISIONPARTNER`, `SSBKPTHISTORIALCOMISION` |
| S9 | `SSBKPTCLIENTECF`, `SSBKPTCAMPANIA`, `SSBKPTTERCEROCAMPANIA`, `SSBKPTCONTACTOCAMPANIA`, `SSBKPTPARTICIPANTECAMPANIA`, `SSBKPTDEPARTAMENTO`, `SSBKPTCLASIFICACIONAUX`, `SSBKPTSECTOR` |
| S10 | `SSBKPTITEMCAMPANIA`, `SSBKPTRANGOITEM`, `SSBKPTHISTORIALCLASIFICACION` |
| S11 | `SSBKPTVERSIONCAMPANIA`, `SSBKPTLINEAVERSION`, `SSBKPTCOTIZACION`, `SSBKPTENVIOCOTIZACION`, `SSBKPTDOCUMENTO`, `SSBKPTVERSIONDOCUMENTO`, `SSBKPTDOCUMENTOVERSION`, `SSBKPTARCHIVO` |
| S12 | `SSBKPTRESERVA`, `SSBKPTASIGNACION`, `SSBKPTOCUPACIONACTIVO`, `SSBKPTCAMBIORESERVA`, `SSBKPTANULACION`, `SSBKPTLINEAANULACION` |
| S13 | `SSBKPTPLANOPERATIVO`, `SSBKPTVERSIONPLAN`, `SSBKPTCOMPONENTEPLAN`, `SSBKPTPLANTILLA`, `SSBKPTTAREAPLANTILLA`, `SSBKPTFRENTE`, `SSBKPTTAREA`, `SSBKPTASIGNACIONTAREA`, `SSBKPTDEPENDENCIATAREA` |
| S14 | `SSBKPTLISTACONTROL`, `SSBKPTEVIDENCIA`, `SSBKPTEVIDENCIAARCHIVO`, `SSBKPTINCIDENTE`, `SSBKPTRETIRO`, `SSBKPTCIERREOPERATIVO` |
| S15 | `SSBKPTREFERENCIAFINANCIERA`, `SSBKPTNOTIFICACION`, `SSBKPTENTREGANOTIFICACION`, `SSBKPTREGLANOTIFICACION`, `SSBKPTPREFERENCIANOTIFICACION`, `SSBKPTPLANTILLANOTIFICACION` |
| S16 | `SSBKPTNOTAACTIVIDAD`, `SSBKPTEXPORTACION`, `SSBKPTSALUDINTEGRACION`, `SSBKPTINTERACCIONIA` |

**Fuera de este inventario del ERD, pero ya mapeadas en el proyecto:** `ssbkptregion` y `ssbkptciudad` en S2; `ssbkptestablecimiento` en S2; `ssbkptempresa` se reconcilia con `SSBKPTCOMPANIA`; `ssbkptusuariorol` se reconcilia con concesion/alcance. S17 es integracion y aceptacion transversal.


## 13. Inventario de todos los campos del ERD recibido

El inventario siguiente recoge literalmente los atributos identificados dentro
de los bloques Mermaid `SSBKPT... { ... }` del documento de origen. Se han
unificado las apariciones repetidas por nombre de tabla y campo; cuando el
origen repite un campo con variantes de tipo o marcas se muestran todas. La
columna de tipo es **la del ERD**, no una afirmación de tipo real de PostgreSQL.
El campo PK técnico propuesto para cada etiqueta está en el apartado 9. Las
tablas actuales pueden tener campos adicionales —por ejemplo empresa en unidad
y auditoría heredada— y deben contrastarse con sus clases. El documento fuente
no define todos los atributos funcionales y algunas referencias son externas,
polimórficas o solo ilustrativas.

Para cada fila: `PK` original se sustituye conceptualmente por la PK UUID del
apartado 9, conservando el código como campo funcional cuando proceda; `FK`
solo se convierte en UUID si se confirma que apunta a una PK interna. Los
atributos de auditoría originales se concilian con la base común del apartado
3; no deben duplicarse por tener nombres distintos. Los tipos, longitudes,
nulabilidad y reglas no expresados en el origen quedan **pendientes**, no se
inventan. Persona y Parámetros no se alteran mediante este inventario.

### 13.1 Acceso y permisos

#### `SSBKPTUSUARIO` ? S1

PK tecnica propuesta para la entidad: `user_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOUSUARIO` | `string PK` | 1, 2, 4, 5, 8, 10 |
| `SUJETOIDENTIDADKEYCLOAK` | `string` | 1, 2, 4, 5, 8, 10 |
| `NOMBREUSUARIO` | `string` | 1, 2, 4, 5, 8, 10 |
| `CORREO` | `string` | 1, 2, 4, 5, 8, 10 |
| `NOMBREVISIBLE` | `string` | 1, 2, 4, 5, 8, 10 |
| `ESTADO` | `string` | 1, 2, 4, 5, 8, 10 |
| `FECHAULTIMOINGRESO` | `datetime` | 1, 2, 4, 5, 8, 10 |
| `USUARIOREGISTRO` | `string` | 1, 2, 4, 5, 8, 10 |
| `FECHAREGISTRO` | `datetime` | 1, 2, 4, 5, 8, 10 |
| `USUARIOMODIFICACION` | `string` | 1, 2, 4, 5, 8, 10 |
| `FECHAMODIFICACION` | `datetime` | 1, 2, 4, 5, 8, 10 |
| `REVISION` | `integer` | 1, 2, 4, 5, 8, 10 |

#### `SSBKPTROL` ? S1

PK tecnica propuesta para la entidad: `role_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOROL` | `string PK` | 1 |
| `CODIGO` | `string` | 1 |
| `NOMBRE` | `string` | 1 |
| `USUARIOREGISTRO` | `string` | 1 |
| `FECHAREGISTRO` | `datetime` | 1 |
| `USUARIOMODIFICACION` | `string` | 1 |
| `FECHAMODIFICACION` | `datetime` | 1 |
| `REVISION` | `integer` | 1 |

#### `SSBKPTCAPACIDAD` ? S1

PK tecnica propuesta para la entidad: `capacidad_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOCAPACIDAD` | `string PK` | 1 |
| `CODIGO` | `string` | 1 |
| `DESCRIPCION` | `string` | 1 |
| `USUARIOREGISTRO` | `string` | 1 |
| `FECHAREGISTRO` | `datetime` | 1 |
| `USUARIOMODIFICACION` | `string` | 1 |
| `FECHAMODIFICACION` | `datetime` | 1 |
| `REVISION` | `integer` | 1 |

#### `SSBKPTROLCAPACIDAD` ? S1

PK tecnica propuesta para la entidad: `role_capability_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOROL` | `string FK` | 1 |
| `CODIGOCAPACIDAD` | `string FK` | 1 |
| `USUARIOREGISTRO` | `string` | 1 |
| `FECHAREGISTRO` | `datetime` | 1 |
| `USUARIOMODIFICACION` | `string` | 1 |
| `FECHAMODIFICACION` | `datetime` | 1 |
| `REVISION` | `integer` | 1 |

#### `SSBKPTCONCESIONROL` ? S1

PK tecnica propuesta para la entidad: `assignment_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOCONCESIONROL` | `string PK` | 1 |
| `CODIGOUSUARIO` | `string FK` | 1 |
| `CODIGOROL` | `string FK` | 1 |
| `FECHADESDE` | `date` | 1 |
| `FECHAHASTA` | `date` | 1 |
| `OTORGADOPOR` | `string` | 1 |
| `MOTIVO` | `string` | 1 |
| `USUARIOREGISTRO` | `string` | 1 |
| `FECHAREGISTRO` | `datetime` | 1 |
| `USUARIOMODIFICACION` | `string` | 1 |
| `FECHAMODIFICACION` | `datetime` | 1 |
| `REVISION` | `integer` | 1 |

#### `SSBKPTALCANCE` ? S1

PK tecnica propuesta para la entidad: `alcance_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOALCANCE` | `string PK` | 1 |
| `CODIGOCONCESIONROL` | `string FK` | 1 |
| `CODIGOCOMPANIA` | `string FK` | 1 |
| `CODIGOSUCURSAL` | `string FK` | 1 |
| `CODIGOTERRITORIO` | `string FK` | 1 |
| `ALLAUTHORIZED` | `boolean` | 1 |
| `USUARIOREGISTRO` | `string` | 1 |
| `FECHAREGISTRO` | `datetime` | 1 |
| `USUARIOMODIFICACION` | `string` | 1 |
| `FECHAMODIFICACION` | `datetime` | 1 |
| `REVISION` | `integer` | 1 |


### 13.2 Organizacion y contextos

#### `SSBKPTPAIS` ? S2

PK tecnica propuesta para la entidad: `country_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOPAIS` | `string PK` | 2 |
| `CODIGO` | `string` | 2 |
| `NOMBRE` | `string` | 2 |
| `ACTIVE` | `boolean` | 2 |
| `USUARIOREGISTRO` | `string` | 2 |
| `FECHAREGISTRO` | `datetime` | 2 |
| `USUARIOMODIFICACION` | `string` | 2 |
| `FECHAMODIFICACION` | `datetime` | 2 |
| `REVISION` | `integer` | 2 |

#### `SSBKPTCOMPANIA` ? S2

PK tecnica propuesta para la entidad: `enterprise_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOCOMPANIA` | `string PK` | 2 |
| `CODIGOPAIS` | `string FK` | 2 |
| `CODIGO` | `string` | 2 |
| `NOMBRE` | `string` | 2 |
| `ACTIVE` | `boolean` | 2 |
| `USUARIOREGISTRO` | `string` | 2 |
| `FECHAREGISTRO` | `datetime` | 2 |
| `USUARIOMODIFICACION` | `string` | 2 |
| `FECHAMODIFICACION` | `datetime` | 2 |
| `REVISION` | `integer` | 2 |

#### `SSBKPTSUCURSAL` ? S2

PK tecnica propuesta para la entidad: `subsidiary_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOSUCURSAL` | `string PK` | 2 |
| `CODIGOCOMPANIA` | `string FK` | 2 |
| `CODIGO` | `string` | 2 |
| `NOMBRE` | `string` | 2 |
| `ACTIVE` | `boolean` | 2 |
| `USUARIOREGISTRO` | `string` | 2 |
| `FECHAREGISTRO` | `datetime` | 2 |
| `USUARIOMODIFICACION` | `string` | 2 |
| `FECHAMODIFICACION` | `datetime` | 2 |
| `REVISION` | `integer` | 2 |

#### `SSBKPTFORMATO` ? S2

PK tecnica propuesta para la entidad: `format_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOFORMATO` | `string PK` | 2 |
| `CODIGOSUCURSAL` | `string FK` | 2 |
| `CODIGO` | `string` | 2 |
| `NOMBRE` | `string` | 2 |
| `ACTIVE` | `boolean` | 2 |
| `USUARIOREGISTRO` | `string` | 2 |
| `FECHAREGISTRO` | `datetime` | 2 |
| `USUARIOMODIFICACION` | `string` | 2 |
| `FECHAMODIFICACION` | `datetime` | 2 |
| `REVISION` | `integer` | 2 |

#### `SSBKPTTERRITORIO` ? S2

PK tecnica propuesta para la entidad: `territorio_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOTERRITORIO` | `string PK` | 2 |
| `CODIGOPADRE` | `string FK` | 2 |
| `TIPO` | `string` | 2 |
| `CODIGO` | `string` | 2 |
| `NOMBRE` | `string` | 2 |
| `ISGALAPAGOS` | `boolean` | 2 |
| `USUARIOREGISTRO` | `string` | 2 |
| `FECHAREGISTRO` | `datetime` | 2 |
| `USUARIOMODIFICACION` | `string` | 2 |
| `FECHAMODIFICACION` | `datetime` | 2 |
| `REVISION` | `integer` | 2 |

#### `SSBKPTCONTEXTO` ? S2

PK tecnica propuesta para la entidad: `contexto_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOCONTEXTO` | `string PK` | 2, 3, 4 |
| `TIPO` | `string` | 2, 3, 4 |
| `CODIGO` | `string` | 2, 3, 4 |
| `NOMBRE` | `string` | 2, 3, 4 |
| `CODIGOFORMATO` | `string FK` | 2, 3, 4 |
| `CODIGOSUCURSAL` | `string FK` | 2, 3, 4 |
| `FECHADESDE` | `date` | 2, 3, 4 |
| `FECHAHASTA` | `date` | 2, 3, 4 |
| `ESTADO` | `string` | 2, 3, 4 |
| `USUARIOREGISTRO` | `string` | 2, 3, 4 |
| `FECHAREGISTRO` | `datetime` | 2, 3, 4 |
| `USUARIOMODIFICACION` | `string` | 2, 3, 4 |
| `FECHAMODIFICACION` | `datetime` | 2, 3, 4 |
| `REVISION` | `integer` | 2, 3, 4 |

#### `SSBKPTUBICACION` ? S2

PK tecnica propuesta para la entidad: `ubicacion_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOCONTEXTO` | `string FK` | 2 |
| `DIRECCION` | `string` | 2 |
| `CODIGOPROVINCIA` | `string FK` | 2 |
| `CODIGOCIUDAD` | `string FK` | 2 |
| `CODIGOZONA` | `string FK` | 2 |
| `REPUTACION` | `string` | 2 |
| `MOVILIDAD` | `string` | 2 |
| `USUARIOREGISTRO` | `string` | 2 |
| `FECHAREGISTRO` | `datetime` | 2 |
| `USUARIOMODIFICACION` | `string` | 2 |
| `FECHAMODIFICACION` | `datetime` | 2 |
| `REVISION` | `integer` | 2 |

#### `SSBKPTPLATAFORMA` ? S2

PK tecnica propuesta para la entidad: `plataforma_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOCONTEXTO` | `string FK` | 2 |
| `TIPOPLATAFORMA` | `string` | 2 |
| `REFERENCIACUENTA` | `string` | 2 |
| `URLSITIO` | `string` | 2 |
| `USUARIOREGISTRO` | `string` | 2 |
| `FECHAREGISTRO` | `datetime` | 2 |
| `USUARIOMODIFICACION` | `string` | 2 |
| `FECHAMODIFICACION` | `datetime` | 2 |
| `REVISION` | `integer` | 2 |

#### `SSBKPTRESPONSABLE` ? S2

PK tecnica propuesta para la entidad: `responsable_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGORESPONSABLE` | `string PK` | 2 |
| `CODIGOCONTEXTO` | `string FK` | 2 |
| `CODIGOUSUARIO` | `string FK` | 2 |
| `TIPORESPONSABLE` | `string` | 2 |
| `FECHADESDE` | `date` | 2 |
| `FECHAHASTA` | `date` | 2 |
| `USUARIOREGISTRO` | `string` | 2 |
| `FECHAREGISTRO` | `datetime` | 2 |
| `USUARIOMODIFICACION` | `string` | 2 |
| `FECHAMODIFICACION` | `datetime` | 2 |
| `REVISION` | `integer` | 2 |


### 13.3 Inventario y capacidad

#### `SSBKPTCANAL` ? S3

PK tecnica propuesta para la entidad: `canal_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOCANAL` | `string PK` | 3 |
| `CODIGO` | `string` | 3 |
| `NOMBRE` | `string` | 3 |
| `ESTADO` | `string` | 3 |
| `USUARIOREGISTRO` | `string` | 3 |
| `FECHAREGISTRO` | `datetime` | 3 |
| `USUARIOMODIFICACION` | `string` | 3 |
| `FECHAMODIFICACION` | `datetime` | 3 |
| `REVISION` | `integer` | 3 |

#### `SSBKPTCANALATRIBUTO` ? S3

PK tecnica propuesta para la entidad: `canalatributo_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOCANAL` | `string FK` | 3 |
| `ETIQUETA` | `string` | 3 |
| `USUARIOREGISTRO` | `string` | 3 |
| `FECHAREGISTRO` | `datetime` | 3 |
| `USUARIOMODIFICACION` | `string` | 3 |
| `FECHAMODIFICACION` | `datetime` | 3 |
| `REVISION` | `integer` | 3 |

#### `SSBKPTMEDIO` ? S3

PK tecnica propuesta para la entidad: `medio_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOMEDIO` | `string PK` | 3 |
| `CODIGOCANAL` | `string FK` | 3 |
| `CODIGO` | `string` | 3 |
| `NOMBRE` | `string` | 3 |
| `ALCANCE` | `string` | 3 |
| `MODELOINVENTARIO` | `string` | 3 |
| `ESTADO` | `string` | 3 |
| `USUARIOREGISTRO` | `string` | 3 |
| `FECHAREGISTRO` | `datetime` | 3 |
| `USUARIOMODIFICACION` | `string` | 3 |
| `FECHAMODIFICACION` | `datetime` | 3 |
| `REVISION` | `integer` | 3 |

#### `SSBKPTMEDIOCONTEXTO` ? S3

PK tecnica propuesta para la entidad: `mediocontexto_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOMEDIO` | `string FK` | 3 |
| `TIPOCONTEXTO` | `string` | 3 |
| `USUARIOREGISTRO` | `string` | 3 |
| `FECHAREGISTRO` | `datetime` | 3 |
| `USUARIOMODIFICACION` | `string` | 3 |
| `FECHAMODIFICACION` | `datetime` | 3 |
| `REVISION` | `integer` | 3 |

#### `SSBKPTUNIDAD` ? S3

PK tecnica propuesta para la entidad: `unit_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOUNIDAD` | `string PK` | 3, 4 |
| `CODIGO` | `string` | 3, 4 |
| `NOMBRE` | `string` | 3, 4 |
| `INDIVISIBLE` | `boolean` | 3, 4 |
| `USUARIOREGISTRO` | `string` | 3, 4 |
| `FECHAREGISTRO` | `datetime` | 3, 4 |
| `USUARIOMODIFICACION` | `string` | 3, 4 |
| `FECHAMODIFICACION` | `datetime` | 3, 4 |
| `REVISION` | `integer` | 3, 4 |

#### `SSBKPTVARIANTE` ? S4

PK tecnica propuesta para la entidad: `variante_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOVARIANTE` | `string PK` | 3, 4 |
| `CODIGOMEDIO` | `string FK` | 3, 4 |
| `CODIGO` | `string` | 3, 4 |
| `NOMBRE` | `string` | 3, 4 |
| `CODIGOUNIDAD` | `string FK` | 3, 4 |
| `ANCHOMM` | `decimal` | 3, 4 |
| `ALTURAMM` | `decimal` | 3, 4 |
| `ESTADO` | `string` | 3, 4 |
| `USUARIOREGISTRO` | `string` | 3, 4 |
| `FECHAREGISTRO` | `datetime` | 3, 4 |
| `USUARIOMODIFICACION` | `string` | 3, 4 |
| `FECHAMODIFICACION` | `datetime` | 3, 4 |
| `REVISION` | `integer` | 3, 4 |

#### `SSBKPTVARIANTECONTEXTO` ? S4

PK tecnica propuesta para la entidad: `variantecontexto_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOVARIANTE` | `string FK` | 3 |
| `TIPOCONTEXTO` | `string` | 3 |
| `USUARIOREGISTRO` | `string` | 3 |
| `FECHAREGISTRO` | `datetime` | 3 |
| `USUARIOMODIFICACION` | `string` | 3 |
| `FECHAMODIFICACION` | `datetime` | 3 |
| `REVISION` | `integer` | 3 |

#### `SSBKPTACTIVO` ? S4

PK tecnica propuesta para la entidad: `activo_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOACTIVO` | `string PK`; `string` | 3, 4, 6 |
| `CODIGOVARIANTE` | `string FK` | 3, 4, 6 |
| `PROPIEDAD` | `string` | 3, 4, 6 |
| `MOVILIDAD` | `string` | 3, 4, 6 |
| `CONDICION` | `string` | 3, 4, 6 |
| `ESTADO` | `string` | 3, 4, 6 |
| `DIASPARARETIROTERCERO` | `string` | 3, 4, 6 |
| `USUARIOREGISTRO` | `string` | 3, 4, 6 |
| `FECHAREGISTRO` | `datetime` | 3, 4, 6 |
| `USUARIOMODIFICACION` | `string` | 3, 4, 6 |
| `FECHAMODIFICACION` | `datetime` | 3, 4, 6 |
| `REVISION` | `integer` | 3, 4, 6 |

#### `SSBKPTACTIVOCONTEXTO` ? S4

PK tecnica propuesta para la entidad: `activocontexto_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOACTIVOCONTEXTO` | `string PK` | 3 |
| `CODIGOACTIVO` | `string FK` | 3 |
| `CODIGOCONTEXTO` | `string FK` | 3 |
| `FECHADESDE` | `date` | 3 |
| `FECHAHASTA` | `date` | 3 |
| `RANGOVIGENCIA` | `string` | 3 |
| `MOTIVO` | `string` | 3 |
| `USUARIOREGISTRO` | `string` | 3 |
| `FECHAREGISTRO` | `datetime` | 3 |
| `USUARIOMODIFICACION` | `string` | 3 |
| `FECHAMODIFICACION` | `datetime` | 3 |
| `REVISION` | `integer` | 3 |

#### `SSBKPTPERIODO` ? S5

PK tecnica propuesta para la entidad: `periodo_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOPERIODO` | `string PK` | 3 |
| `CODIGOMEDIO` | `string FK` | 3 |
| `CODIGOCONTEXTO` | `string FK` | 3 |
| `TIPO` | `string` | 3 |
| `CODIGO` | `string` | 3 |
| `FECHADESDE` | `date` | 3 |
| `FECHAHASTA` | `date` | 3 |
| `RANGOVIGENCIA` | `string` | 3 |
| `ESTADO` | `string` | 3 |
| `USUARIOREGISTRO` | `string` | 3 |
| `FECHAREGISTRO` | `datetime` | 3 |
| `USUARIOMODIFICACION` | `string` | 3 |
| `FECHAMODIFICACION` | `datetime` | 3 |
| `REVISION` | `integer` | 3 |

#### `SSBKPTCIERREPERIODO` ? S5

PK tecnica propuesta para la entidad: `cierreperiodo_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOCIERREPERIODO` | `string PK` | 3 |
| `CODIGOPERIODO` | `string FK` | 3 |
| `FECHACIERREDESDE` | `date` | 3 |
| `FECHACIERREHASTA` | `date` | 3 |
| `MOTIVO` | `string` | 3 |
| `USUARIOREGISTRO` | `string` | 3 |
| `FECHAREGISTRO` | `datetime` | 3 |
| `USUARIOMODIFICACION` | `string` | 3 |
| `FECHAMODIFICACION` | `datetime` | 3 |
| `REVISION` | `integer` | 3 |

#### `SSBKPTCAPACIDADINVENTARIO` ? S5

PK tecnica propuesta para la entidad: `capacidadinventario_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOCAPACIDADINVENTARIO` | `string PK` | 3, 6 |
| `CODIGOPERIODO` | `string FK` | 3, 6 |
| `CODIGOVARIANTE` | `string FK` | 3, 6 |
| `CODIGOUNIDAD` | `string FK` | 3, 6 |
| `USUARIOREGISTRO` | `string` | 3, 6 |
| `FECHAREGISTRO` | `datetime` | 3, 6 |
| `USUARIOMODIFICACION` | `string` | 3, 6 |
| `FECHAMODIFICACION` | `datetime` | 3, 6 |
| `REVISION` | `integer` | 3, 6 |

#### `SSBKPTBLOQUEO` ? S5

PK tecnica propuesta para la entidad: `bloqueo_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOBLOQUEO` | `string PK` | 3 |
| `CODIGOACTIVO` | `string FK` | 3 |
| `CODIGOCAPACIDAD` | `string FK` | 3 |
| `FECHADESDE` | `date` | 3 |
| `FECHAHASTA` | `date` | 3 |
| `RANGOVIGENCIA` | `string` | 3 |
| `MOTIVO` | `string` | 3 |
| `REDUCESAVAILABILITY` | `boolean` | 3 |
| `ESTADO` | `string` | 3 |
| `USUARIOREGISTRO` | `string` | 3 |
| `FECHAREGISTRO` | `datetime` | 3 |
| `USUARIOMODIFICACION` | `string` | 3 |
| `FECHAMODIFICACION` | `datetime` | 3 |
| `REVISION` | `integer` | 3 |

#### `SSBKPTPAQUETE` ? S6

PK tecnica propuesta para la entidad: `paquete_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOPAQUETE` | `string PK` | 3 |
| `CODIGO` | `string` | 3 |
| `NOMBRE` | `string` | 3 |
| `ESTADO` | `string` | 3 |
| `USUARIOREGISTRO` | `string` | 3 |
| `FECHAREGISTRO` | `datetime` | 3 |
| `USUARIOMODIFICACION` | `string` | 3 |
| `FECHAMODIFICACION` | `datetime` | 3 |
| `REVISION` | `integer` | 3 |

#### `SSBKPTVERSIONPAQUETE` ? S6

PK tecnica propuesta para la entidad: `versionpaquete_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOVERSIONPAQUETE` | `string PK` | 3 |
| `CODIGOPAQUETE` | `string FK` | 3 |
| `VERSION` | `integer` | 3 |
| `FECHAINICIO` | `date` | 3 |
| `FECHAFIN` | `date` | 3 |
| `TIPOTARIFA` | `string` | 3 |
| `PRECIOFINAL` | `decimal` | 3 |
| `MONEDA` | `string` | 3 |
| `ESTADO` | `string` | 3 |
| `USUARIOREGISTRO` | `string` | 3 |
| `FECHAREGISTRO` | `datetime` | 3 |
| `USUARIOMODIFICACION` | `string` | 3 |
| `FECHAMODIFICACION` | `datetime` | 3 |
| `REVISION` | `integer` | 3 |

#### `SSBKPTCOMPONENTEPAQUETE` ? S6

PK tecnica propuesta para la entidad: `componentepaquete_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOCOMPONENTEPAQUETE` | `string PK` | 3 |
| `CODIGOVERSIONPAQUETE` | `string FK` | 3 |
| `CODIGOVARIANTE` | `string FK` | 3 |
| `CODIGOACTIVO` | `string FK` | 3 |
| `CODIGOCONTEXTO` | `string FK` | 3 |
| `CANTIDAD` | `decimal` | 3 |
| `CODIGOUNIDAD` | `string FK` | 3 |
| `USUARIOREGISTRO` | `string` | 3 |
| `FECHAREGISTRO` | `datetime` | 3 |
| `USUARIOMODIFICACION` | `string` | 3 |
| `FECHAMODIFICACION` | `datetime` | 3 |
| `REVISION` | `integer` | 3 |


### 13.4 Tarifas y comisiones

#### `SSBKPTPRECIOREFERENCIA` ? S7

PK tecnica propuesta para la entidad: `precioreferencia_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOPRECIOREFERENCIA` | `string PK` | 4 |
| `CODIGOVARIANTE` | `string FK` | 4 |
| `CODIGOACTIVO` | `string FK` | 4 |
| `CODIGOCONTEXTO` | `string FK` | 4 |
| `CODIGOUNIDADCOBRO` | `string FK` | 4 |
| `IMPORTE` | `decimal` | 4 |
| `MONEDA` | `string` | 4 |
| `FECHADESDE` | `date` | 4 |
| `FECHAHASTA` | `date` | 4 |
| `RANGOVIGENCIA` | `string` | 4 |
| `USUARIOREGISTRO` | `string` | 4 |
| `FECHAREGISTRO` | `datetime` | 4 |
| `USUARIOMODIFICACION` | `string` | 4 |
| `FECHAMODIFICACION` | `datetime` | 4 |
| `REVISION` | `integer` | 4 |

#### `SSBKPTREGLATARIFA` ? S7

PK tecnica propuesta para la entidad: `reglatarifa_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOREGLATARIFA` | `string PK` | 4 |
| `CODIGO` | `string` | 4 |
| `TIPOALCANCE` | `string` | 4 |
| `CODIGOREFERENCIAALCANCE` | `string FK` | 4 |
| `TIPO` | `string` | 4 |
| `FECHADESDE` | `date` | 4 |
| `FECHAHASTA` | `date` | 4 |
| `ESTADO` | `string` | 4 |
| `VERSIONACTUAL` | `decimal` | 4 |
| `USUARIOREGISTRO` | `string` | 4 |
| `FECHAREGISTRO` | `datetime` | 4 |
| `USUARIOMODIFICACION` | `string` | 4 |
| `FECHAMODIFICACION` | `datetime` | 4 |
| `REVISION` | `integer` | 4 |

#### `SSBKPTVERSIONREGLATARIFA` ? S7

PK tecnica propuesta para la entidad: `versionreglatarifa_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOVERSIONREGLA` | `string PK` | 4 |
| `CODIGOREGLA` | `string FK` | 4 |
| `VERSION` | `integer` | 4 |
| `PARAMETROS` | `json` | 4 |
| `FECHACREACION` | `datetime` | 4 |
| `CREADOPOR` | `string` | 4 |
| `USUARIOREGISTRO` | `string` | 4 |
| `FECHAREGISTRO` | `datetime` | 4 |
| `USUARIOMODIFICACION` | `string` | 4 |
| `FECHAMODIFICACION` | `datetime` | 4 |

#### `SSBKPTPOLITICADESCUENTO` ? S7

PK tecnica propuesta para la entidad: `politicadescuento_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOPOLITICADESCUENTO` | `string PK` | 4 |
| `TIPOALCANCE` | `string` | 4 |
| `CODIGOREFERENCIAALCANCE` | `string FK` | 4 |
| `FECHADESDE` | `date` | 4 |
| `FECHAHASTA` | `date` | 4 |
| `USUARIOREGISTRO` | `string` | 4 |
| `FECHAREGISTRO` | `datetime` | 4 |
| `USUARIOMODIFICACION` | `string` | 4 |
| `FECHAMODIFICACION` | `datetime` | 4 |
| `REVISION` | `integer` | 4 |

#### `SSBKPTPARTNER` ? S8

PK tecnica propuesta para la entidad: `partner_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOPARTNER` | `string PK` | 4 |
| `CODIGOCLIENTECF` | `string FK` | 4 |
| `CODIGOUSUARIO` | `string FK` | 4 |
| `ESTADO` | `string` | 4 |
| `USUARIOREGISTRO` | `string` | 4 |
| `FECHAREGISTRO` | `datetime` | 4 |
| `USUARIOMODIFICACION` | `string` | 4 |
| `FECHAMODIFICACION` | `datetime` | 4 |
| `REVISION` | `integer` | 4 |

#### `SSBKPTCOMISIONPARTNER` ? S8

PK tecnica propuesta para la entidad: `comisionpartner_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOCOMISIONPARTNER` | `string PK` | 4 |
| `CODIGOPARTNER` | `string FK` | 4 |
| `TIPOALCANCE` | `string` | 4 |
| `CODIGOREFERENCIAALCANCE` | `string FK` | 4 |
| `FECHADESDE` | `date` | 4 |
| `FECHAHASTA` | `date` | 4 |
| `USUARIOREGISTRO` | `string` | 4 |
| `FECHAREGISTRO` | `datetime` | 4 |
| `USUARIOMODIFICACION` | `string` | 4 |
| `FECHAMODIFICACION` | `datetime` | 4 |
| `REVISION` | `integer` | 4 |

#### `SSBKPTHISTORIALCOMISION` ? S8

PK tecnica propuesta para la entidad: `historialcomision_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOHISTORIAL` | `string PK` | 4 |
| `CODIGOPARTNER` | `string FK` | 4 |
| `FOTOREGLA` | `json` | 4 |
| `MODIFICADOPOR` | `string` | 4 |
| `FECHACAMBIO` | `datetime` | 4 |
| `USUARIOREGISTRO` | `string` | 4 |
| `FECHAREGISTRO` | `datetime` | 4 |
| `USUARIOMODIFICACION` | `string` | 4 |
| `FECHAMODIFICACION` | `datetime` | 4 |

#### `SSBKPTCLIENTECF` ? S9

PK tecnica propuesta para la entidad: `clientecf_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOCLIENTECF` | `string PK` | 4, 5 |
| `CODIGOEXTERNO` | `string FK` | 4, 5 |
| `CODIGOCF` | `string` | 4, 5 |
| `NOMBRECOPIA` | `json` | 4, 5 |
| `IDENTIFICACIONTRIBUTARIACOPIA` | `json` | 4, 5 |
| `FECHAULTIMASINCRONIZACION` | `datetime` | 4, 5 |
| `ESTADO` | `string` | 4, 5 |
| `USUARIOREGISTRO` | `string` | 4, 5 |
| `FECHAREGISTRO` | `datetime` | 4, 5 |
| `USUARIOMODIFICACION` | `string` | 4, 5 |
| `FECHAMODIFICACION` | `datetime` | 4, 5 |
| `REVISION` | `integer` | 4, 5 |


### 13.5 Comercial y cotizacion

#### `SSBKPTCAMPANIA` ? S9

PK tecnica propuesta para la entidad: `campaign_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOCAMPANIA` | `string PK` | 5, 6, 7, 8, 9 |
| `CODIGO` | `string` | 5, 6, 7, 8, 9 |
| `CODIGOCLIENTECF` | `string FK` | 5, 6, 7, 8, 9 |
| `MARCA` | `string` | 5, 6, 7, 8, 9 |
| `PRODUCTO` | `string` | 5, 6, 7, 8, 9 |
| `OBJETIVO` | `string` | 5, 6, 7, 8, 9 |
| `CODIGOUSUARIOEJECUTIVO` | `string FK` | 5, 6, 7, 8, 9 |
| `PERIODODESDE` | `date` | 5, 6, 7, 8, 9 |
| `PERIODOHASTA` | `date` | 5, 6, 7, 8, 9 |
| `ESTADOCOMERCIAL` | `string` | 5, 6, 7, 8, 9 |
| `CONDICIONFACTURACION` | `string` | 5, 6, 7, 8, 9 |
| `CODIGOVERSIONACTUAL` | `string FK` | 5, 6, 7, 8, 9 |
| `USUARIOREGISTRO` | `string` | 5, 6, 7, 8, 9 |
| `FECHAREGISTRO` | `datetime` | 5, 6, 7, 8, 9 |
| `USUARIOMODIFICACION` | `string` | 5, 6, 7, 8, 9 |
| `FECHAMODIFICACION` | `datetime` | 5, 6, 7, 8, 9 |
| `REVISION` | `integer` | 5, 6, 7, 8, 9 |

#### `SSBKPTTERCEROCAMPANIA` ? S9

PK tecnica propuesta para la entidad: `tercerocampania_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOTERCEROCAMPANIA` | `string PK` | 5 |
| `CODIGOCAMPANIA` | `string FK` | 5 |
| `CODIGOCLIENTECF` | `string FK` | 5 |
| `ROL` | `string` | 5 |
| `USUARIOREGISTRO` | `string` | 5 |
| `FECHAREGISTRO` | `datetime` | 5 |
| `USUARIOMODIFICACION` | `string` | 5 |
| `FECHAMODIFICACION` | `datetime` | 5 |
| `REVISION` | `integer` | 5 |

#### `SSBKPTCONTACTOCAMPANIA` ? S9

PK tecnica propuesta para la entidad: `contact_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOCONTACTOCAMPANIA` | `string PK` | 5 |
| `CODIGOCAMPANIA` | `string FK` | 5 |
| `NOMBRE` | `string` | 5 |
| `CORREO` | `string` | 5 |
| `TELEFONO` | `string` | 5 |
| `ESDESTINATARIOCOTIZACION` | `string` | 5 |
| `USUARIOREGISTRO` | `string` | 5 |
| `FECHAREGISTRO` | `datetime` | 5 |
| `USUARIOMODIFICACION` | `string` | 5 |
| `FECHAMODIFICACION` | `datetime` | 5 |
| `REVISION` | `integer` | 5 |

#### `SSBKPTPARTICIPANTECAMPANIA` ? S9

PK tecnica propuesta para la entidad: `participant_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOPARTICIPANTECAMPANIA` | `string PK` | 5 |
| `CODIGOCAMPANIA` | `string FK` | 5 |
| `CODIGOUSUARIO` | `string FK` | 5 |
| `ROLPARTICIPANTE` | `string` | 5 |
| `USUARIOREGISTRO` | `string` | 5 |
| `FECHAREGISTRO` | `datetime` | 5 |
| `USUARIOMODIFICACION` | `string` | 5 |
| `FECHAMODIFICACION` | `datetime` | 5 |
| `REVISION` | `integer` | 5 |

#### `SSBKPTITEMCAMPANIA` ? S10

PK tecnica propuesta para la entidad: `itemcampania_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOITEMCAMPANIA` | `string PK` | 5 |
| `CODIGOCAMPANIA` | `string FK` | 5 |
| `CODIGOITEMPADRE` | `string FK` | 5 |
| `TIPO` | `string` | 5 |
| `CODIGOVARIANTE` | `string FK` | 5 |
| `CODIGOACTIVO` | `string FK` | 5 |
| `CODIGOCONTEXTO` | `string FK` | 5 |
| `CODIGOVERSIONPAQUETE` | `string FK` | 5 |
| `CODIGOCOMPONENTEPAQUETE` | `string FK` | 5 |
| `CODIGOUNIDAD` | `string FK` | 5 |
| `CANTIDAD` | `decimal` | 5 |
| `TIPOTARIFA` | `string` | 5 |
| `ESENDEMICO` | `boolean` | 5 |
| `CODIGODEPARTAMENTO` | `string FK` | 5 |
| `CODIGOCLASIFICACIONAUX` | `json FK` | 5 |
| `CODIGOSECTOR` | `string FK` | 5 |
| `PRECIOREFERENCIA` | `decimal` | 5 |
| `PRECIOSUGERIDO` | `decimal` | 5 |
| `PRECIOFINAL` | `decimal` | 5 |
| `MONEDA` | `string` | 5 |
| `JUSTIFICACION` | `string` | 5 |
| `POSICION` | `string` | 5 |
| `USUARIOREGISTRO` | `string` | 5 |
| `FECHAREGISTRO` | `datetime` | 5 |
| `USUARIOMODIFICACION` | `string` | 5 |
| `FECHAMODIFICACION` | `datetime` | 5 |
| `REVISION` | `integer` | 5 |

#### `SSBKPTRANGOITEM` ? S10

PK tecnica propuesta para la entidad: `rangoitem_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGORANGOITEM` | `string PK` | 5 |
| `CODIGOITEM` | `string FK` | 5 |
| `SERVICIODESDE` | `date` | 5 |
| `SERVICIOHASTA` | `date` | 5 |
| `RANGOSERVICIO` | `string` | 5 |
| `CANTIDAD` | `decimal` | 5 |
| `USUARIOREGISTRO` | `string` | 5 |
| `FECHAREGISTRO` | `datetime` | 5 |
| `USUARIOMODIFICACION` | `string` | 5 |
| `FECHAMODIFICACION` | `datetime` | 5 |
| `REVISION` | `integer` | 5 |

#### `SSBKPTHISTORIALCLASIFICACION` ? S10

PK tecnica propuesta para la entidad: `historialclasificacion_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOHISTORIAL` | `string PK` | 5 |
| `CODIGOITEM` | `string FK` | 5 |
| `ANTES` | `json` | 5 |
| `DESPUES` | `json` | 5 |
| `MODIFICADOPOR` | `string` | 5 |
| `FECHACAMBIO` | `datetime` | 5 |
| `USUARIOREGISTRO` | `string` | 5 |
| `FECHAREGISTRO` | `datetime` | 5 |
| `USUARIOMODIFICACION` | `string` | 5 |
| `FECHAMODIFICACION` | `datetime` | 5 |

#### `SSBKPTVERSIONCAMPANIA` ? S11

PK tecnica propuesta para la entidad: `versioncampania_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOVERSION` | `string PK` | 5, 6 |
| `CODIGOCAMPANIA` | `string FK` | 5, 6 |
| `NUMEROVERSION` | `integer` | 5, 6 |
| `TIPO` | `string` | 5, 6 |
| `CODIGOVERSIONPADRE` | `string FK` | 5, 6 |
| `MONEDA` | `string` | 5, 6 |
| `MONTOTOTAL` | `decimal` | 5, 6 |
| `VIGENCIA` | `datetime` | 5, 6 |
| `CONDICIONES` | `text` | 5, 6 |
| `HASHCONTENIDO` | `string` | 5, 6 |
| `CREADOPOR` | `string` | 5, 6 |
| `FECHACREACION` | `datetime` | 5, 6 |
| `USUARIOREGISTRO` | `string` | 5, 6 |
| `FECHAREGISTRO` | `datetime` | 5, 6 |
| `USUARIOMODIFICACION` | `string` | 5, 6 |
| `FECHAMODIFICACION` | `datetime` | 5, 6 |

#### `SSBKPTLINEAVERSION` ? S11

PK tecnica propuesta para la entidad: `lineaversion_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOLINEA` | `string PK` | 5, 6 |
| `CODIGOVERSION` | `string FK` | 5, 6 |
| `CODIGOITEMORIGEN` | `string FK` | 5, 6 |
| `CODIGOLINEAPADRE` | `string FK` | 5, 6 |
| `TIPO` | `string` | 5, 6 |
| `CODIGOVARIANTE` | `string FK` | 5, 6 |
| `CODIGOACTIVO` | `string FK` | 5, 6 |
| `CODIGOCONTEXTO` | `string FK` | 5, 6 |
| `CODIGOUNIDAD` | `string FK` | 5, 6 |
| `CANTIDAD` | `decimal` | 5, 6 |
| `SERVICIODESDE` | `date` | 5, 6 |
| `SERVICIOHASTA` | `date` | 5, 6 |
| `TIPOTARIFA` | `string` | 5, 6 |
| `PRECIOREFERENCIA` | `decimal` | 5, 6 |
| `PRECIOSUGERIDO` | `decimal` | 5, 6 |
| `PRECIOFINAL` | `decimal` | 5, 6 |
| `PRECIODISTRIBUIDO` | `decimal` | 5, 6 |
| `CLASIFICACION` | `json` | 5, 6 |
| `EXPLICACIONTARIFA` | `json` | 5, 6 |
| `POSICION` | `integer` | 5, 6 |
| `USUARIOREGISTRO` | `string` | 5, 6 |
| `FECHAREGISTRO` | `datetime` | 5, 6 |
| `USUARIOMODIFICACION` | `string` | 5, 6 |
| `FECHAMODIFICACION` | `datetime` | 5, 6 |

#### `SSBKPTCOTIZACION` ? S11

PK tecnica propuesta para la entidad: `cotizacion_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOCOTIZACION` | `string PK` | 5 |
| `CODIGOCAMPANIA` | `string FK` | 5 |
| `CODIGOVERSION` | `string FK` | 5 |
| `NUMERO` | `string` | 5 |
| `ESTADO` | `string` | 5 |
| `CODIGOVERSIONDOCUMENTO` | `string FK` | 5 |
| `USUARIOREGISTRO` | `string` | 5 |
| `FECHAREGISTRO` | `datetime` | 5 |
| `USUARIOMODIFICACION` | `string` | 5 |
| `FECHAMODIFICACION` | `datetime` | 5 |
| `REVISION` | `integer` | 5 |

#### `SSBKPTENVIOCOTIZACION` ? S11

PK tecnica propuesta para la entidad: `enviocotizacion_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOENVIO` | `string PK` | 5 |
| `CODIGOCOTIZACION` | `string FK` | 5 |
| `CORREODESTINO` | `string` | 5 |
| `USUARIOACCION` | `string` | 5 |
| `FECHAENVIO` | `datetime` | 5 |
| `RESULTADO` | `string` | 5 |
| `INTENTOS` | `integer` | 5 |
| `CLAVEIDEMPOTENCIA` | `string` | 5 |
| `CODIGOERROR` | `string` | 5 |
| `USUARIOREGISTRO` | `string` | 5 |
| `FECHAREGISTRO` | `datetime` | 5 |
| `USUARIOMODIFICACION` | `string` | 5 |
| `FECHAMODIFICACION` | `datetime` | 5 |

#### `SSBKPTDEPARTAMENTO` ? S9

PK tecnica propuesta para la entidad: `departamento_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGODEPARTAMENTO` | `string PK` | 5 |
| `CODIGO` | `string` | 5 |
| `NOMBRE` | `string` | 5 |
| `ACTIVE` | `boolean` | 5 |
| `USUARIOREGISTRO` | `string` | 5 |
| `FECHAREGISTRO` | `datetime` | 5 |
| `USUARIOMODIFICACION` | `string` | 5 |
| `FECHAMODIFICACION` | `datetime` | 5 |
| `REVISION` | `integer` | 5 |

#### `SSBKPTCLASIFICACIONAUX` ? S9

PK tecnica propuesta para la entidad: `clasificacionaux_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOCLASIFICACIONAUX` | `string PK` | 5 |
| `CODIGO` | `string` | 5 |
| `NOMBRE` | `string` | 5 |
| `ACTIVE` | `boolean` | 5 |
| `USUARIOREGISTRO` | `string` | 5 |
| `FECHAREGISTRO` | `datetime` | 5 |
| `USUARIOMODIFICACION` | `string` | 5 |
| `FECHAMODIFICACION` | `datetime` | 5 |
| `REVISION` | `integer` | 5 |

#### `SSBKPTSECTOR` ? S9

PK tecnica propuesta para la entidad: `sector_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOSECTOR` | `string PK` | 5 |
| `CODIGO` | `string` | 5 |
| `NOMBRE` | `string` | 5 |
| `ACTIVE` | `boolean` | 5 |
| `USUARIOREGISTRO` | `string` | 5 |
| `FECHAREGISTRO` | `datetime` | 5 |
| `USUARIOMODIFICACION` | `string` | 5 |
| `FECHAMODIFICACION` | `datetime` | 5 |
| `REVISION` | `integer` | 5 |


### 13.6 Reservas y asignaciones

#### `SSBKPTRESERVA` ? S12

PK tecnica propuesta para la entidad: `reserva_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGORESERVA` | `string PK` | 6 |
| `CODIGOCAMPANIA` | `string FK` | 6 |
| `CODIGOVERSIONACEPTADA` | `string FK` | 6 |
| `ESTADO` | `string` | 6 |
| `FECHACONFIRMACION` | `datetime` | 6 |
| `CONFIRMADOPOR` | `string` | 6 |
| `CLAVECONFIRMACION` | `string` | 6 |
| `USUARIOREGISTRO` | `string` | 6 |
| `FECHAREGISTRO` | `datetime` | 6 |
| `USUARIOMODIFICACION` | `string` | 6 |
| `FECHAMODIFICACION` | `datetime` | 6 |
| `REVISION` | `integer` | 6 |

#### `SSBKPTASIGNACION` ? S12

PK tecnica propuesta para la entidad: `asignacion_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOASIGNACION` | `string PK` | 6 |
| `CODIGORESERVA` | `string FK` | 6 |
| `CODIGOLINEAVERSION` | `string FK` | 6 |
| `CODIGOACTIVO` | `string FK` | 6 |
| `CODIGOCAPACIDAD` | `string FK` | 6 |
| `FECHADESDEASIGNACION` | `date` | 6 |
| `FECHAHASTAASIGNACION` | `date` | 6 |
| `RANGORESERVADO` | `string` | 6 |
| `ESTADO` | `string` | 6 |
| `FECHALIBERACIONDESDE` | `date` | 6 |
| `MOTIVOLIBERACION` | `string` | 6 |
| `USUARIOREGISTRO` | `string` | 6 |
| `FECHAREGISTRO` | `datetime` | 6 |
| `USUARIOMODIFICACION` | `string` | 6 |
| `FECHAMODIFICACION` | `datetime` | 6 |
| `REVISION` | `integer` | 6 |

#### `SSBKPTOCUPACIONACTIVO` ? S12

PK tecnica propuesta para la entidad: `ocupacionactivo_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOOCUPACIONACTIVO` | `string PK` | 6 |
| `CODIGOACTIVO` | `string FK` | 6 |
| `TIPOORIGEN` | `string` | 6 |
| `CODIGOORIGEN` | `string FK` | 6 |
| `ACTIVE` | `boolean` | 6 |
| `USUARIOREGISTRO` | `string` | 6 |
| `FECHAREGISTRO` | `datetime` | 6 |
| `USUARIOMODIFICACION` | `string` | 6 |
| `FECHAMODIFICACION` | `datetime` | 6 |
| `REVISION` | `integer` | 6 |

#### `SSBKPTCAMBIORESERVA` ? S12

PK tecnica propuesta para la entidad: `cambioreserva_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOCAMBIO` | `string PK` | 6 |
| `CODIGORESERVA` | `string FK` | 6 |
| `CODIGOVERSIONORIGEN` | `string FK` | 6 |
| `CODIGOVERSIONDESTINO` | `string FK` | 6 |
| `DIFERENCIA` | `json` | 6 |
| `ESTADO` | `string` | 6 |
| `SOLICITADOPOR` | `string` | 6 |
| `FECHAAPLICACION` | `datetime` | 6 |
| `USUARIOREGISTRO` | `string` | 6 |
| `FECHAREGISTRO` | `datetime` | 6 |
| `USUARIOMODIFICACION` | `string` | 6 |
| `FECHAMODIFICACION` | `datetime` | 6 |

#### `SSBKPTANULACION` ? S12

PK tecnica propuesta para la entidad: `anulacion_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOANULACION` | `string PK` | 6 |
| `CODIGORESERVA` | `string FK` | 6 |
| `ALCANCE` | `string` | 6 |
| `SOLICITANTE` | `string` | 6 |
| `MOTIVO` | `string` | 6 |
| `FECHAEFECTIVA` | `date` | 6 |
| `IMPACTO` | `json` | 6 |
| `EJECUTADOPOR` | `string` | 6 |
| `FECHAEJECUCION` | `datetime` | 6 |
| `USUARIOREGISTRO` | `string` | 6 |
| `FECHAREGISTRO` | `datetime` | 6 |
| `USUARIOMODIFICACION` | `string` | 6 |
| `FECHAMODIFICACION` | `datetime` | 6 |

#### `SSBKPTLINEAANULACION` ? S12

PK tecnica propuesta para la entidad: `lineaanulacion_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOLINEAANULACION` | `string PK` | 6 |
| `CODIGOANULACION` | `string FK` | 6 |
| `CODIGOASIGNACION` | `string FK` | 6 |
| `FECHALIBERACIONDESDE` | `date` | 6 |
| `FECHALIBERACIONHASTA` | `date` | 6 |
| `USUARIOREGISTRO` | `string` | 6 |
| `FECHAREGISTRO` | `datetime` | 6 |
| `USUARIOMODIFICACION` | `string` | 6 |
| `FECHAMODIFICACION` | `datetime` | 6 |


### 13.7 Documentos

#### `SSBKPTDOCUMENTO` ? S11

PK tecnica propuesta para la entidad: `documento_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGODOCUMENTO` | `string PK` | 7 |
| `CODIGOCAMPANIA` | `string FK` | 7 |
| `TIPO` | `string` | 7 |
| `ESTADO` | `string` | 7 |
| `VERSIONACTUAL` | `decimal` | 7 |
| `USUARIOREGISTRO` | `string` | 7 |
| `FECHAREGISTRO` | `datetime` | 7 |
| `USUARIOMODIFICACION` | `string` | 7 |
| `FECHAMODIFICACION` | `datetime` | 7 |
| `REVISION` | `integer` | 7 |

#### `SSBKPTVERSIONDOCUMENTO` ? S11

PK tecnica propuesta para la entidad: `versiondocumento_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOVERSIONDOCUMENTO` | `string PK` | 7 |
| `CODIGODOCUMENTO` | `string FK` | 7 |
| `NUMEROVERSION` | `integer` | 7 |
| `CODIGOARCHIVO` | `string FK` | 7 |
| `AUTOR` | `string` | 7 |
| `FECHACREACION` | `datetime` | 7 |
| `CONTEXTOCONFIRMADO` | `boolean` | 7 |
| `USUARIOREGISTRO` | `string` | 7 |
| `FECHAREGISTRO` | `datetime` | 7 |
| `USUARIOMODIFICACION` | `string` | 7 |
| `FECHAMODIFICACION` | `datetime` | 7 |

#### `SSBKPTARCHIVO` ? S11

PK tecnica propuesta para la entidad: `archivo_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOARCHIVO` | `string PK` | 7, 8, 11 |
| `CLAVEALMACENAMIENTO` | `string` | 7, 8, 11 |
| `NOMBREORIGINAL` | `string` | 7, 8, 11 |
| `TIPOCONTENIDO` | `string` | 7, 8, 11 |
| `TAMANOENBYTES` | `decimal` | 7, 8, 11 |
| `SHA256` | `string` | 7, 8, 11 |
| `ESTADOANALISISANTIVIRUS` | `string` | 7, 8, 11 |
| `CARGADOPOR` | `string` | 7, 8, 11 |
| `FECHACARGA` | `datetime` | 7, 8, 11 |
| `USUARIOREGISTRO` | `string` | 7, 8, 11 |
| `FECHAREGISTRO` | `datetime` | 7, 8, 11 |
| `USUARIOMODIFICACION` | `string` | 7, 8, 11 |
| `FECHAMODIFICACION` | `datetime` | 7, 8, 11 |
| `REVISION` | `integer` | 7, 8, 11 |


### 13.8 Operacion

#### `SSBKPTPLANOPERATIVO` ? S13

PK tecnica propuesta para la entidad: `planoperativo_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOPLANOPERATIVO` | `string PK` | 8 |
| `CODIGOCAMPANIA` | `string FK` | 8 |
| `ESTADO` | `string` | 8 |
| `WITHOUTRESPONSIBLE` | `boolean` | 8 |
| `BLOCKED` | `boolean` | 8 |
| `HASINCIDENT` | `boolean` | 8 |
| `ATRISK` | `boolean` | 8 |
| `REVISIONACTUAL` | `decimal` | 8 |
| `USUARIOREGISTRO` | `string` | 8 |
| `FECHAREGISTRO` | `datetime` | 8 |
| `USUARIOMODIFICACION` | `string` | 8 |
| `FECHAMODIFICACION` | `datetime` | 8 |
| `REVISION` | `integer` | 8 |

#### `SSBKPTVERSIONPLAN` ? S13

PK tecnica propuesta para la entidad: `versionplan_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOVERSIONPLAN` | `string PK` | 8 |
| `CODIGOPLAN` | `string FK` | 8 |
| `NUMEROVERSION` | `integer` | 8 |
| `CODIGOVERSIONORIGEN` | `string FK` | 8 |
| `FOTOGRAFIA` | `json` | 8 |
| `FECHACREACION` | `datetime` | 8 |
| `MOTIVO` | `string` | 8 |
| `USUARIOREGISTRO` | `string` | 8 |
| `FECHAREGISTRO` | `datetime` | 8 |
| `USUARIOMODIFICACION` | `string` | 8 |
| `FECHAMODIFICACION` | `datetime` | 8 |

#### `SSBKPTCOMPONENTEPLAN` ? S13

PK tecnica propuesta para la entidad: `componenteplan_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOCOMPONENTEPLAN` | `string PK` | 8 |
| `CODIGOREVISION` | `string FK` | 8 |
| `CODIGOLINEAVERSION` | `string FK` | 8 |
| `CODIGOCONTEXTO` | `string FK` | 8 |
| `VENTANADESDE` | `date` | 8 |
| `VENTANAHASTA` | `date` | 8 |
| `ESTADO` | `string` | 8 |
| `USUARIOREGISTRO` | `string` | 8 |
| `FECHAREGISTRO` | `datetime` | 8 |
| `USUARIOMODIFICACION` | `string` | 8 |
| `FECHAMODIFICACION` | `datetime` | 8 |
| `REVISION` | `integer` | 8 |

#### `SSBKPTPLANTILLA` ? S13

PK tecnica propuesta para la entidad: `plantilla_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOPLANTILLA` | `string PK` | 8 |
| `CODIGO` | `string` | 8 |
| `CODIGOCANAL` | `string FK` | 8 |
| `CODIGOMEDIO` | `string FK` | 8 |
| `CODIGOVARIANTE` | `string FK` | 8 |
| `NUMEROVERSION` | `decimal` | 8 |
| `ESTADO` | `string` | 8 |
| `USUARIOREGISTRO` | `string` | 8 |
| `FECHAREGISTRO` | `datetime` | 8 |
| `USUARIOMODIFICACION` | `string` | 8 |
| `FECHAMODIFICACION` | `datetime` | 8 |
| `REVISION` | `integer` | 8 |

#### `SSBKPTTAREAPLANTILLA` ? S13

PK tecnica propuesta para la entidad: `tareaplantilla_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOTAREAPLANTILLA` | `string PK` | 8 |
| `CODIGOPLANTILLA` | `string FK` | 8 |
| `TITULO` | `string` | 8 |
| `DIASDEDESFASE` | `decimal` | 8 |
| `REQUIEREEVIDENCIA` | `string` | 8 |
| `USUARIOREGISTRO` | `string` | 8 |
| `FECHAREGISTRO` | `datetime` | 8 |
| `USUARIOMODIFICACION` | `string` | 8 |
| `FECHAMODIFICACION` | `datetime` | 8 |
| `REVISION` | `integer` | 8 |

#### `SSBKPTFRENTE` ? S13

PK tecnica propuesta para la entidad: `frente_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOFRENTE` | `string PK` | 8 |
| `CODIGOPLANOPERATIVO` | `string FK` | 8 |
| `CODIGOCOMPONENTE` | `string FK` | 8 |
| `CODIGOCONTEXTO` | `string FK` | 8 |
| `NOMBRE` | `string` | 8 |
| `ESTADO` | `string` | 8 |
| `CODIGOUSUARIORESPONSABLE` | `string FK` | 8 |
| `USUARIOREGISTRO` | `string` | 8 |
| `FECHAREGISTRO` | `datetime` | 8 |
| `USUARIOMODIFICACION` | `string` | 8 |
| `FECHAMODIFICACION` | `datetime` | 8 |
| `REVISION` | `integer` | 8 |

#### `SSBKPTTAREA` ? S13

PK tecnica propuesta para la entidad: `tarea_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOTAREA` | `string PK` | 8 |
| `CODIGOFRENTE` | `string FK` | 8 |
| `TITULO` | `string` | 8 |
| `DESCRIPCION` | `string` | 8 |
| `PRIORIDAD` | `decimal` | 8 |
| `ESTADO` | `string` | 8 |
| `FECHAINICIO` | `date` | 8 |
| `FECHAVENCIMIENTO` | `date` | 8 |
| `BLOCKED` | `boolean` | 8 |
| `REQUIEREEVIDENCIA` | `string` | 8 |
| `USUARIOREGISTRO` | `string` | 8 |
| `FECHAREGISTRO` | `datetime` | 8 |
| `USUARIOMODIFICACION` | `string` | 8 |
| `FECHAMODIFICACION` | `datetime` | 8 |
| `REVISION` | `integer` | 8 |

#### `SSBKPTASIGNACIONTAREA` ? S13

PK tecnica propuesta para la entidad: `asignaciontarea_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOTAREA` | `string FK` | 8 |
| `CODIGOUSUARIO` | `string FK` | 8 |
| `USUARIOREGISTRO` | `string` | 8 |
| `FECHAREGISTRO` | `datetime` | 8 |
| `USUARIOMODIFICACION` | `string` | 8 |
| `FECHAMODIFICACION` | `datetime` | 8 |
| `REVISION` | `integer` | 8 |

#### `SSBKPTDEPENDENCIATAREA` ? S13

PK tecnica propuesta para la entidad: `dependenciatarea_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOTAREA` | `string FK` | 8 |
| `CODIGOTAREAPRECEDENTE` | `string FK` | 8 |
| `USUARIOREGISTRO` | `string` | 8 |
| `FECHAREGISTRO` | `datetime` | 8 |
| `USUARIOMODIFICACION` | `string` | 8 |
| `FECHAMODIFICACION` | `datetime` | 8 |
| `REVISION` | `integer` | 8 |

#### `SSBKPTLISTACONTROL` ? S14

PK tecnica propuesta para la entidad: `listacontrol_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOLISTACONTROL` | `string PK` | 8 |
| `CODIGOTAREA` | `string FK` | 8 |
| `ETIQUETA` | `string` | 8 |
| `REQUIRED` | `boolean` | 8 |
| `DONE` | `boolean` | 8 |
| `COMPLETADOPOR` | `string` | 8 |
| `FECHACOMPLETADO` | `datetime` | 8 |
| `USUARIOREGISTRO` | `string` | 8 |
| `FECHAREGISTRO` | `datetime` | 8 |
| `USUARIOMODIFICACION` | `string` | 8 |
| `FECHAMODIFICACION` | `datetime` | 8 |
| `REVISION` | `integer` | 8 |

#### `SSBKPTEVIDENCIA` ? S14

PK tecnica propuesta para la entidad: `evidencia_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOEVIDENCIA` | `string PK` | 8 |
| `CODIGOTAREA` | `string FK` | 8 |
| `AUTOR` | `string` | 8 |
| `ESTADO` | `string` | 8 |
| `REVISADOPOR` | `string` | 8 |
| `NOTAREVISION` | `string` | 8 |
| `FECHAREVISION` | `datetime` | 8 |
| `USUARIOREGISTRO` | `string` | 8 |
| `FECHAREGISTRO` | `datetime` | 8 |
| `USUARIOMODIFICACION` | `string` | 8 |
| `FECHAMODIFICACION` | `datetime` | 8 |
| `REVISION` | `integer` | 8 |

#### `SSBKPTEVIDENCIAARCHIVO` ? S14

PK tecnica propuesta para la entidad: `evidenciaarchivo_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOEVIDENCIA` | `string FK` | 8 |
| `CODIGOARCHIVO` | `string FK` | 8 |
| `USUARIOREGISTRO` | `string` | 8 |
| `FECHAREGISTRO` | `datetime` | 8 |
| `USUARIOMODIFICACION` | `string` | 8 |
| `FECHAMODIFICACION` | `datetime` | 8 |
| `REVISION` | `integer` | 8 |

#### `SSBKPTINCIDENTE` ? S14

PK tecnica propuesta para la entidad: `incidente_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOINCIDENTE` | `string PK` | 8 |
| `CODIGOTAREA` | `string FK` | 8 |
| `CODIGOCOMPONENTE` | `string FK` | 8 |
| `SEVERIDAD` | `string` | 8 |
| `ESTADO` | `string` | 8 |
| `DESCRIPCION` | `string` | 8 |
| `RESOLUCION` | `string` | 8 |
| `USUARIOAPERTURA` | `string` | 8 |
| `RESUELTOPOR` | `string` | 8 |
| `USUARIOREGISTRO` | `string` | 8 |
| `FECHAREGISTRO` | `datetime` | 8 |
| `USUARIOMODIFICACION` | `string` | 8 |
| `FECHAMODIFICACION` | `datetime` | 8 |
| `REVISION` | `integer` | 8 |

#### `SSBKPTRETIRO` ? S14

PK tecnica propuesta para la entidad: `retiro_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGORETIRO` | `string PK` | 8 |
| `CODIGOCOMPONENTE` | `string FK` | 8 |
| `THIRDPARTY` | `boolean` | 8 |
| `FECHALIMITE` | `date` | 8 |
| `FECHARETIROREAL` | `date` | 8 |
| `MULTADIARIA` | `decimal` | 8 |
| `MONEDA` | `string` | 8 |
| `USUARIOREGISTRO` | `string` | 8 |
| `FECHAREGISTRO` | `datetime` | 8 |
| `USUARIOMODIFICACION` | `string` | 8 |
| `FECHAMODIFICACION` | `datetime` | 8 |
| `REVISION` | `integer` | 8 |

#### `SSBKPTCIERREOPERATIVO` ? S14

PK tecnica propuesta para la entidad: `cierreoperativo_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOCIERREOPERATIVO` | `string PK` | 8 |
| `CODIGOPLANOPERATIVO` | `string FK` | 8 |
| `ESTADO` | `string` | 8 |
| `EXCEPCIONAUTORIZADAPOR` | `string` | 8 |
| `MOTIVOEXCEPCION` | `string` | 8 |
| `FECHACIERRE` | `datetime` | 8 |
| `USUARIOREGISTRO` | `string` | 8 |
| `FECHAREGISTRO` | `datetime` | 8 |
| `USUARIOMODIFICACION` | `string` | 8 |
| `FECHAMODIFICACION` | `datetime` | 8 |
| `REVISION` | `integer` | 8 |


### 13.9 Finanzas

#### `SSBKPTREFERENCIAFINANCIERA` ? S15

PK tecnica propuesta para la entidad: `referenciafinanciera_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `TIPOMOVIMIENTO` | `string` | 9 |
| `CODIGOREFERENCIA` | `string PK` | 9 |
| `CODIGOCAMPANIA` | `string FK` | 9 |
| `ORIGEN` | `string` | 9 |
| `NUMEROREFERENCIA` | `string` | 9 |
| `CONDICION` | `string` | 9 |
| `IMPORTE` | `decimal` | 9 |
| `MONEDA` | `string` | 9 |
| `CODIGOVERSIONDOCUMENTO` | `string FK` | 9 |
| `USUARIOACCION` | `string` | 9 |
| `FECHAOCURRENCIA` | `datetime` | 9 |
| `NOTA` | `string` | 9 |
| `USUARIOREGISTRO` | `string` | 9 |
| `FECHAREGISTRO` | `datetime` | 9 |
| `USUARIOMODIFICACION` | `string` | 9 |
| `FECHAMODIFICACION` | `datetime` | 9 |

#### `SSBKPTDOCUMENTOVERSION` ? S11

PK tecnica propuesta para la entidad: `documentoversion_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOVERSIONDOCUMENTO` | `string PK` | 9 |
| `CODIGODOCUMENTO` | `string FK` | 9 |
| `CODIGOARCHIVO` | `string FK` | 9 |
| `USUARIOREGISTRO` | `string` | 9 |
| `FECHAREGISTRO` | `datetime` | 9 |
| `USUARIOMODIFICACION` | `string` | 9 |
| `FECHAMODIFICACION` | `datetime` | 9 |
| `REVISION` | `integer` | 9 |


### 13.10 Notificaciones

#### `SSBKPTNOTIFICACION` ? S15

PK tecnica propuesta para la entidad: `notificacion_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGONOTIFICACION` | `string PK` | 10 |
| `CODIGOEVENTO` | `string FK` | 10 |
| `CODIGOUSUARIO` | `string FK` | 10 |
| `USUARIOEMISOR` | `string` | 10 |
| `SEVERIDAD` | `string` | 10 |
| `MENSAJE` | `string` | 10 |
| `ENLACEDIRECTO` | `string` | 10 |
| `FECHALECTURA` | `datetime` | 10 |
| `CLAVEDEDUPLICACION` | `string` | 10 |
| `USUARIOREGISTRO` | `string` | 10 |
| `FECHAREGISTRO` | `datetime` | 10 |
| `USUARIOMODIFICACION` | `string` | 10 |
| `FECHAMODIFICACION` | `datetime` | 10 |
| `REVISION` | `integer` | 10 |

#### `SSBKPTENTREGANOTIFICACION` ? S15

PK tecnica propuesta para la entidad: `entreganotificacion_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOENTREGANOTIFICACION` | `string PK` | 10 |
| `CODIGONOTIFICACION` | `string FK` | 10 |
| `CANAL` | `string` | 10 |
| `ESTADO` | `string` | 10 |
| `INTENTOS` | `decimal` | 10 |
| `CODIGOULTIMOERROR` | `string` | 10 |
| `REFERENCIAEXTERNA` | `string` | 10 |
| `USUARIOREGISTRO` | `string` | 10 |
| `FECHAREGISTRO` | `datetime` | 10 |
| `USUARIOMODIFICACION` | `string` | 10 |
| `FECHAMODIFICACION` | `datetime` | 10 |
| `REVISION` | `integer` | 10 |

#### `SSBKPTREGLANOTIFICACION` ? S15

PK tecnica propuesta para la entidad: `reglanotificacion_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOREGLANOTIFICACION` | `string PK` | 10 |
| `TIPOEVENTO` | `string` | 10 |
| `SEVERIDAD` | `string` | 10 |
| `CANALES` | `string` | 10 |
| `MINUTOSPARAESCALAR` | `string` | 10 |
| `ESTADO` | `string` | 10 |
| `USUARIOREGISTRO` | `string` | 10 |
| `FECHAREGISTRO` | `datetime` | 10 |
| `USUARIOMODIFICACION` | `string` | 10 |
| `FECHAMODIFICACION` | `datetime` | 10 |
| `REVISION` | `integer` | 10 |

#### `SSBKPTPREFERENCIANOTIFICACION` ? S15

PK tecnica propuesta para la entidad: `preferencianotificacion_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOPREFERENCIANOTIFICACION` | `string PK` | 10 |
| `CODIGOUSUARIO` | `string FK` | 10 |
| `TIPOEVENTO` | `string` | 10 |
| `CANAL` | `string` | 10 |
| `ENABLED` | `boolean` | 10 |
| `USUARIOREGISTRO` | `string` | 10 |
| `FECHAREGISTRO` | `datetime` | 10 |
| `USUARIOMODIFICACION` | `string` | 10 |
| `FECHAMODIFICACION` | `datetime` | 10 |
| `REVISION` | `integer` | 10 |

#### `SSBKPTPLANTILLANOTIFICACION` ? S15

PK tecnica propuesta para la entidad: `plantillanotificacion_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOPLANTILLANOTIFICACION` | `string PK` | 10 |
| `CODIGO` | `string` | 10 |
| `CANAL` | `string` | 10 |
| `ASUNTO` | `string` | 10 |
| `CONTENIDO` | `string` | 10 |
| `NUMEROVERSION` | `decimal` | 10 |
| `USUARIOREGISTRO` | `string` | 10 |
| `FECHAREGISTRO` | `datetime` | 10 |
| `USUARIOMODIFICACION` | `string` | 10 |
| `FECHAMODIFICACION` | `datetime` | 10 |
| `REVISION` | `integer` | 10 |


### 13.11 Auditoria e integracion

#### `SSBKPTAUDITORIA` ? S0

PK tecnica propuesta para la entidad: `auditoria_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOEVENTO` | `string PK` | 11 |
| `FECHAAUDITORIA` | `datetime` | 11 |
| `USUARIOACCION` | `string` | 11 |
| `ORIGEN` | `string` | 11 |
| `MOTIVO` | `string` | 11 |
| `TIPOENTIDAD` | `string` | 11 |
| `CODIGOENTIDAD` | `string` | 11 |
| `ACCION` | `string` | 11 |
| `VALORESANTERIORES` | `json` | 11 |
| `VALORESNUEVOS` | `json` | 11 |
| `VERSIONENTIDAD` | `integer` | 11 |
| `CORRELACION` | `string` | 11 |
| `USUARIOREGISTRO` | `string` | 11 |
| `FECHAREGISTRO` | `datetime` | 11 |
| `USUARIOMODIFICACION` | `string` | 11 |
| `FECHAMODIFICACION` | `datetime` | 11 |

#### `SSBKPTNOTAACTIVIDAD` ? S16

PK tecnica propuesta para la entidad: `notaactividad_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGONOTAACTIVIDAD` | `string PK` | 11 |
| `TIPOENTIDAD` | `string` | 11 |
| `CODIGOENTIDAD` | `string FK` | 11 |
| `AUTOR` | `string` | 11 |
| `CONTENIDO` | `string` | 11 |
| `FECHACREACION` | `datetime` | 11 |
| `USUARIOREGISTRO` | `string` | 11 |
| `FECHAREGISTRO` | `datetime` | 11 |
| `USUARIOMODIFICACION` | `string` | 11 |
| `FECHAMODIFICACION` | `datetime` | 11 |
| `REVISION` | `integer` | 11 |

#### `SSBKPTIDEMPOTENCIA` ? S0

PK tecnica propuesta para la entidad: `idempotencia_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOIDEMPOTENCIA` | `string PK` | 11 |
| `ALCANCE` | `string` | 11 |
| `CLAVEIDEMPOTENCIA` | `string` | 11 |
| `ESTADO` | `string` | 11 |
| `REFERENCIARESPUESTA` | `string` | 11 |
| `FECHACREACION` | `datetime` | 11 |
| `FECHAEXPIRACION` | `datetime` | 11 |
| `USUARIOREGISTRO` | `string` | 11 |
| `FECHAREGISTRO` | `datetime` | 11 |
| `USUARIOMODIFICACION` | `string` | 11 |
| `FECHAMODIFICACION` | `datetime` | 11 |
| `REVISION` | `integer` | 11 |

#### `SSBKPTOUTBOX` ? S0

PK tecnica propuesta para la entidad: `outbox_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOOUTBOX` | `string PK` | 11 |
| `TIPOAGREGADO` | `string` | 11 |
| `CODIGOAGREGADO` | `string FK` | 11 |
| `TIPOEVENTO` | `string` | 11 |
| `CODIGOCORRELACION` | `string FK` | 11 |
| `ESTADO` | `string` | 11 |
| `INTENTOS` | `decimal` | 11 |
| `FECHAPROXIMOINTENTO` | `datetime` | 11 |
| `FECHACREACION` | `datetime` | 11 |
| `USUARIOREGISTRO` | `string` | 11 |
| `FECHAREGISTRO` | `datetime` | 11 |
| `USUARIOMODIFICACION` | `string` | 11 |
| `FECHAMODIFICACION` | `datetime` | 11 |
| `REVISION` | `integer` | 11 |

#### `SSBKPTEXPORTACION` ? S16

PK tecnica propuesta para la entidad: `exportacion_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOEXPORTACION` | `string PK` | 11 |
| `SOLICITADOPOR` | `string` | 11 |
| `TIPO` | `string` | 11 |
| `FECHACORTE` | `datetime` | 11 |
| `ESTADO` | `string` | 11 |
| `CODIGOARCHIVO` | `string FK` | 11 |
| `FECHAEXPIRACION` | `datetime` | 11 |
| `USUARIOREGISTRO` | `string` | 11 |
| `FECHAREGISTRO` | `datetime` | 11 |
| `USUARIOMODIFICACION` | `string` | 11 |
| `FECHAMODIFICACION` | `datetime` | 11 |
| `REVISION` | `integer` | 11 |

#### `SSBKPTSALUDINTEGRACION` ? S16

PK tecnica propuesta para la entidad: `saludintegracion_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOSALUDINTEGRACION` | `string PK` | 11 |
| `INTEGRACION` | `string` | 11 |
| `ESTADO` | `string` | 11 |
| `FECHAVERIFICACION` | `datetime` | 11 |
| `LATENCIAMS` | `decimal` | 11 |
| `DETALLE` | `string` | 11 |
| `USUARIOREGISTRO` | `string` | 11 |
| `FECHAREGISTRO` | `datetime` | 11 |
| `USUARIOMODIFICACION` | `string` | 11 |
| `FECHAMODIFICACION` | `datetime` | 11 |
| `REVISION` | `integer` | 11 |

#### `SSBKPTINTERACCIONIA` ? S16

PK tecnica propuesta para la entidad: `interaccionia_uuid` (`uuid`); nombre provisional salvo mapeo existente confirmado.

| Campo del origen | Tipo y marcas del ERD | Secciones del ERD |
|---|---|---|
| `CODIGOINTERACCIONIA` | `string PK` | 11 |
| `CODIGOUSUARIO` | `string FK` | 11 |
| `HUELLAPREGUNTA` | `string` | 11 |
| `RESULTADO` | `string` | 11 |
| `VERSIONMODELO` | `string` | 11 |
| `FECHACREACION` | `datetime` | 11 |
| `USUARIOREGISTRO` | `string` | 11 |
| `FECHAREGISTRO` | `datetime` | 11 |
| `USUARIOMODIFICACION` | `string` | 11 |
| `FECHAMODIFICACION` | `datetime` | 11 |
| `REVISION` | `integer` | 11 |


## 14. Campos declarados en las entidades Java actuales

Esta seccion complementa el ERD: relaciona los campos propios declarados en las 17 entidades concretas revisadas. Los nombres se toman de las anotaciones JPA; el esquema fisico efectivo depende de Hibernate y no se ha consultado la base. Los campos heredados de `BookingAuditableEntity` se muestran en cada ficha; el detalle de nulabilidad y auditoria esta en el apartado 3. `PersonEntity` hereda de una biblioteca externa cuyos campos no se inspeccionaron. Las dos entidades corporativas se incluyen como referencia sin proponer modificaciones.

### `CampaignContactEntity` ? `ssbkptcontactocampania`

[Fuente Java](../bkp-root-client/src/main/java/ec/com/smx/bkp/campaign/entity/CampaignContactEntity.java)

| Atributo Java | Tipo Java declarado | Columna / relacion declarada | Marcas visibles |
|---|---|---|---|
| `id` | `UUID` | `contact_uuid` | PK, nullable=false, updatable=false |
| `campaign` | `CampaignEntity` | `campaign_uuid` | asociacion, nullable=false, updatable=false |
| `name` | `String` | `name` | nullable=false |
| `email` | `String` | `email` | sin marca explicita en esta ficha |
| `phone` | `String` | `phone` | sin marca explicita en esta ficha |
| `quotationRecipient` | `Boolean` | `quotation_recipient` | sin marca explicita en esta ficha |

**Heredados de `BookingAuditableEntity`:** `COMPANY_CODE`, `STATUS`, `CREATED_BY_USER`, `CREATED_DATE`, `LAST_MODIFIED_BY_USER`, `LAST_MODIFIED_DATE`, `CREATED_FROM_IP`, `UPDATED_FROM_IP`, `VERSION`.

### `CampaignEntity` ? `ssbkptcampania`

[Fuente Java](../bkp-root-client/src/main/java/ec/com/smx/bkp/campaign/entity/CampaignEntity.java)

| Atributo Java | Tipo Java declarado | Columna / relacion declarada | Marcas visibles |
|---|---|---|---|
| `id` | `UUID` | `campaign_uuid` | PK, nullable=false, updatable=false |
| `enterprise` | `EnterpriseEntity` | `enterprise_uuid` | asociacion, updatable=false |
| `subsidiary` | `SubsidiaryEntity` | `subsidiary_uuid` | asociacion, updatable=false |
| `name` | `String` | `name` | nullable=false |
| `objective` | `String` | `objective` | sin marca explicita en esta ficha |
| `brand` | `String` | `brand` | sin marca explicita en esta ficha |
| `product` | `String` | `product` | sin marca explicita en esta ficha |
| `periodStart` | `LocalDate` | `period_start` | sin marca explicita en esta ficha |
| `periodEnd` | `LocalDate` | `period_end` | sin marca explicita en esta ficha |

**Heredados de `BookingAuditableEntity`:** `COMPANY_CODE`, `STATUS`, `CREATED_BY_USER`, `CREATED_DATE`, `LAST_MODIFIED_BY_USER`, `LAST_MODIFIED_DATE`, `CREATED_FROM_IP`, `UPDATED_FROM_IP`, `VERSION`.

### `CampaignParticipantEntity` ? `ssbkptparticipantecampania`

[Fuente Java](../bkp-root-client/src/main/java/ec/com/smx/bkp/campaign/entity/CampaignParticipantEntity.java)

| Atributo Java | Tipo Java declarado | Columna / relacion declarada | Marcas visibles |
|---|---|---|---|
| `id` | `UUID` | `participant_uuid` | PK, nullable=false, updatable=false |
| `campaign` | `CampaignEntity` | `campaign_uuid` | asociacion, nullable=false, updatable=false |
| `user` | `UserEntity` | `user_uuid` | asociacion, nullable=false, updatable=false |
| `participantRole` | `String` | `participant_role` | sin marca explicita en esta ficha |

**Heredados de `BookingAuditableEntity`:** `COMPANY_CODE`, `STATUS`, `CREATED_BY_USER`, `CREATED_DATE`, `LAST_MODIFIED_BY_USER`, `LAST_MODIFIED_DATE`, `CREATED_FROM_IP`, `UPDATED_FROM_IP`, `VERSION`.

### `CityEntity` ? `ssbkptciudad`

[Fuente Java](../bkp-root-client/src/main/java/ec/com/smx/bkp/city/entity/CityEntity.java)

| Atributo Java | Tipo Java declarado | Columna / relacion declarada | Marcas visibles |
|---|---|---|---|
| `cityId` | `UUID` | `city_uuid` | PK, nullable=false, updatable=false |
| `name` | `String` | `name` | nullable=false |
| `country` | `CountryEntity` | `country_uuid` | asociacion, nullable=false |
| `region` | `RegionEntity` | `region_uuid` | asociacion |

**Heredados de `BookingAuditableEntity`:** `COMPANY_CODE`, `STATUS`, `CREATED_BY_USER`, `CREATED_DATE`, `LAST_MODIFIED_BY_USER`, `LAST_MODIFIED_DATE`, `CREATED_FROM_IP`, `UPDATED_FROM_IP`, `VERSION`.

### `CountryEntity` ? `ssbkptpais`

[Fuente Java](../bkp-root-client/src/main/java/ec/com/smx/bkp/country/entity/CountryEntity.java)

| Atributo Java | Tipo Java declarado | Columna / relacion declarada | Marcas visibles |
|---|---|---|---|
| `countryId` | `UUID` | `country_uuid` | PK, nullable=false, updatable=false |
| `name` | `String` | `name` | nullable=false |
| `code` | `String` | `code` | nullable=false |
| `phoneCode` | `String` | `"phoneCode"` | nullable=false |

**Heredados de `BookingAuditableEntity`:** `COMPANY_CODE`, `STATUS`, `CREATED_BY_USER`, `CREATED_DATE`, `LAST_MODIFIED_BY_USER`, `LAST_MODIFIED_DATE`, `CREATED_FROM_IP`, `UPDATED_FROM_IP`, `VERSION`.

### `EnterpriseEntity` ? `ssbkptempresa`

[Fuente Java](../bkp-root-client/src/main/java/ec/com/smx/bkp/enterprise/entity/EnterpriseEntity.java)

| Atributo Java | Tipo Java declarado | Columna / relacion declarada | Marcas visibles |
|---|---|---|---|
| `id` | `UUID` | `enterprise_uuid` | PK, nullable=false, updatable=false |
| `companyName` | `String` | `company_name` | nullable=false |
| `complaintsLimitAnswerTime` | `Integer` | `"complaintsLimitAnswerTime"` | nullable=false |
| `goalSurveys` | `Integer` | `"goalSurveys"` | nullable=false |
| `npsGoalEnterprise` | `Integer` | `"npsGoalEnterprise"` | nullable=false |
| `npsGoalEstablishment` | `Integer` | `"npsGoalEstablishment"` | nullable=false |
| `phone` | `String` | `phone` | nullable=false |
| `logoPath` | `String` | `"logoPath"` | sin marca explicita en esta ficha |
| `logoMime` | `String` | `"logoMime"` | sin marca explicita en esta ficha |
| `logoBase64` | `String` | `"logoBase64"` | sin marca explicita en esta ficha |
| `country` | `CountryEntity` | `country_uuid` | asociacion, nullable=false |

**Heredados de `BookingAuditableEntity`:** `COMPANY_CODE`, `STATUS`, `CREATED_BY_USER`, `CREATED_DATE`, `LAST_MODIFIED_BY_USER`, `LAST_MODIFIED_DATE`, `CREATED_FROM_IP`, `UPDATED_FROM_IP`, `VERSION`.

### `EstablishmentEntity` ? `ssbkptestablecimiento`

[Fuente Java](../bkp-root-client/src/main/java/ec/com/smx/bkp/establishment/entity/EstablishmentEntity.java)

| Atributo Java | Tipo Java declarado | Columna / relacion declarada | Marcas visibles |
|---|---|---|---|
| `establishmentId` | `UUID` | `establishment_uuid` | PK, nullable=false, updatable=false |
| `name` | `String` | `name` | nullable=false |
| `address` | `String` | `address` | nullable=false |
| `code` | `String` | `code` | nullable=false |
| `regionName` | `String` | `region` | nullable=false |
| `city` | `CityEntity` | `city_uuid` | asociacion, nullable=false |
| `format` | `FormatEntity` | `format_uuid` | asociacion, nullable=false |
| `enterprise` | `EnterpriseEntity` | `enterprise_uuid` | asociacion, nullable=false |
| `manager` | `UserEntity` | `manager_uuid` | asociacion |
| `region` | `RegionEntity` | `region_uuid` | asociacion, nullable=false |

**Heredados de `BookingAuditableEntity`:** `COMPANY_CODE`, `STATUS`, `CREATED_BY_USER`, `CREATED_DATE`, `LAST_MODIFIED_BY_USER`, `LAST_MODIFIED_DATE`, `CREATED_FROM_IP`, `UPDATED_FROM_IP`, `VERSION`.

### `FormatEntity` ? `ssbkptformato`

[Fuente Java](../bkp-root-client/src/main/java/ec/com/smx/bkp/format/entity/FormatEntity.java)

| Atributo Java | Tipo Java declarado | Columna / relacion declarada | Marcas visibles |
|---|---|---|---|
| `formatId` | `UUID` | `format_uuid` | PK, nullable=false, updatable=false |
| `name` | `String` | `name` | nullable=false |
| `goalComplaints` | `Integer` | `"goalComplaints"` | nullable=false |
| `goalCongratulations` | `Integer` | `"goalCongratulations"` | nullable=false |
| `goalSurveys` | `Integer` | `"goalSurveys"` | nullable=false |
| `logo` | `byte[]` | `logo` | sin marca explicita en esta ficha |
| `type` | `String` | `type` | sin marca explicita en esta ficha |
| `enterprise` | `EnterpriseEntity` | `enterprise_uuid` | asociacion, nullable=false |
| `subsidiary` | `SubsidiaryEntity` | `subsidiary_uuid` | asociacion, updatable=false |

**Heredados de `BookingAuditableEntity`:** `COMPANY_CODE`, `STATUS`, `CREATED_BY_USER`, `CREATED_DATE`, `LAST_MODIFIED_BY_USER`, `LAST_MODIFIED_DATE`, `CREATED_FROM_IP`, `UPDATED_FROM_IP`, `VERSION`.

### `ParametersEntity` ? `SCSPETPARAMETRO (nombre de entidad JPA; nombre fisico por verificar)`

[Fuente Java](../bkp-root-client/src/main/java/ec/com/smx/bkp/parameter/entity/ParametersEntity.java)

| Atributo Java | Tipo Java declarado | Columna / relacion declarada | Marcas visibles |
|---|---|---|---|
| `parameterCode` | `String` | `CODIGOPARAMETRO` | PK |
| `companyCode` | `Integer` | `CODIGOCOMPANIA` | sin marca explicita en esta ficha |
| `parameterDescription` | `String` | `DESCRIPCIONPARAMETRO` | sin marca explicita en esta ficha |
| `parameterValue` | `String` | `VALORPARAMETRO` | sin marca explicita en esta ficha |
| `systemGroup` | `String` | `GRUPOSISTEMA` | sin marca explicita en esta ficha |
| `parameterStatus` | `String` | `ESTADO` | sin marca explicita en esta ficha |
| `registerUser` | `String` | `USUARIOREGISTRO` | sin marca explicita en esta ficha |
| `registerDate` | `Instant` | `FECHAREGISTRO` | sin marca explicita en esta ficha |
| `modifiedUser` | `String` | `USUARIOMODIFICACION` | sin marca explicita en esta ficha |
| `modifiedDate` | `Instant` | `FECHAMODIFICACION` | sin marca explicita en esta ficha |

### `PersonEntity` ? `KSSEGTPERSONEXAMPLE (nombre de entidad JPA; nombre fisico por verificar)`

[Fuente Java](../bkp-root-client/src/main/java/ec/com/smx/bkp/person/entity/PersonEntity.java)

| Atributo Java | Tipo Java declarado | Columna / relacion declarada | Marcas visibles |
|---|---|---|---|
| `personId` | `String` | `PERSON_CODE` | PK |
| `documentNumber` | `String` | `DOCUMENT_NUMBER` | sin marca explicita en esta ficha |
| `firstName` | `String` | `FIRST_NAME` | sin marca explicita en esta ficha |
| `lastName` | `String` | `LAST_NAME` | sin marca explicita en esta ficha |
| `email` | `String` | `EMAIL` | sin marca explicita en esta ficha |
| `userView` | `UserView` | `CREATED_BY_USER` | asociacion, updatable=false |

**Heredados:** `AbstractBaseAuditableLockingIp<UserView, String>`; el contenido de la dependencia externa no se ha inspeccionado.

### `RegionEntity` ? `ssbkptregion`

[Fuente Java](../bkp-root-client/src/main/java/ec/com/smx/bkp/region/entity/RegionEntity.java)

| Atributo Java | Tipo Java declarado | Columna / relacion declarada | Marcas visibles |
|---|---|---|---|
| `regionId` | `UUID` | `region_uuid` | PK, nullable=false, updatable=false |
| `name` | `String` | `name` | nullable=false |
| `zoneId` | `Integer` | `id_zona` | sin marca explicita en esta ficha |
| `country` | `CountryEntity` | `country_uuid` | asociacion, nullable=false |

**Heredados de `BookingAuditableEntity`:** `COMPANY_CODE`, `STATUS`, `CREATED_BY_USER`, `CREATED_DATE`, `LAST_MODIFIED_BY_USER`, `LAST_MODIFIED_DATE`, `CREATED_FROM_IP`, `UPDATED_FROM_IP`, `VERSION`.

### `RoleCapabilityEntity` ? `ssbkptrolcapacidad`

[Fuente Java](../bkp-root-client/src/main/java/ec/com/smx/bkp/role/entity/RoleCapabilityEntity.java)

| Atributo Java | Tipo Java declarado | Columna / relacion declarada | Marcas visibles |
|---|---|---|---|
| `id` | `UUID` | `role_capability_uuid` | PK, nullable=false, updatable=false |
| `role` | `RoleEntity` | `role_uuid` | asociacion, nullable=false, updatable=false |
| `capability` | `Capability` | `capability` | nullable=false, updatable=false |

**Heredados de `BookingAuditableEntity`:** `COMPANY_CODE`, `STATUS`, `CREATED_BY_USER`, `CREATED_DATE`, `LAST_MODIFIED_BY_USER`, `LAST_MODIFIED_DATE`, `CREATED_FROM_IP`, `UPDATED_FROM_IP`, `VERSION`.

### `RoleEntity` ? `ssbkptrol`

[Fuente Java](../bkp-root-client/src/main/java/ec/com/smx/bkp/role/entity/RoleEntity.java)

| Atributo Java | Tipo Java declarado | Columna / relacion declarada | Marcas visibles |
|---|---|---|---|
| `roleId` | `UUID` | `role_uuid` | PK, nullable=false, updatable=false |
| `roleName` | `String` | `role_name` | nullable=false |
| `enterprise` | `EnterpriseEntity` | `enterprise_uuid` | asociacion, nullable=false |

**Heredados de `BookingAuditableEntity`:** `COMPANY_CODE`, `STATUS`, `CREATED_BY_USER`, `CREATED_DATE`, `LAST_MODIFIED_BY_USER`, `LAST_MODIFIED_DATE`, `CREATED_FROM_IP`, `UPDATED_FROM_IP`, `VERSION`.

### `SubsidiaryEntity` ? `ssbkptsucursal`

[Fuente Java](../bkp-root-client/src/main/java/ec/com/smx/bkp/subsidiary/entity/SubsidiaryEntity.java)

| Atributo Java | Tipo Java declarado | Columna / relacion declarada | Marcas visibles |
|---|---|---|---|
| `id` | `UUID` | `subsidiary_uuid` | PK, nullable=false, updatable=false |
| `enterprise` | `EnterpriseEntity` | `enterprise_uuid` | asociacion, nullable=false, updatable=false |
| `code` | `String` | `code` | nullable=false |
| `name` | `String` | `name` | nullable=false |

**Heredados de `BookingAuditableEntity`:** `COMPANY_CODE`, `STATUS`, `CREATED_BY_USER`, `CREATED_DATE`, `LAST_MODIFIED_BY_USER`, `LAST_MODIFIED_DATE`, `CREATED_FROM_IP`, `UPDATED_FROM_IP`, `VERSION`.

### `UnitEntity` ? `ssbkptunidad`

[Fuente Java](../bkp-root-client/src/main/java/ec/com/smx/bkp/unit/entity/UnitEntity.java)

| Atributo Java | Tipo Java declarado | Columna / relacion declarada | Marcas visibles |
|---|---|---|---|
| `id` | `UUID` | `unit_uuid` | PK, nullable=false, updatable=false |
| `enterprise` | `EnterpriseEntity` | `enterprise_uuid` | asociacion, nullable=false, updatable=false |
| `code` | `String` | `code` | nullable=false |
| `name` | `String` | `name` | nullable=false |
| `indivisible` | `Boolean` | `indivisible` | nullable=false |

**Heredados de `BookingAuditableEntity`:** `COMPANY_CODE`, `STATUS`, `CREATED_BY_USER`, `CREATED_DATE`, `LAST_MODIFIED_BY_USER`, `LAST_MODIFIED_DATE`, `CREATED_FROM_IP`, `UPDATED_FROM_IP`, `VERSION`.

### `UserEntity` ? `ssbkptusuario`

[Fuente Java](../bkp-root-client/src/main/java/ec/com/smx/bkp/user/entity/UserEntity.java)

| Atributo Java | Tipo Java declarado | Columna / relacion declarada | Marcas visibles |
|---|---|---|---|
| `id` | `UUID` | `user_uuid` | PK, nullable=false, updatable=false |
| `username` | `String` | `username` | nullable=false |
| `email` | `String` | `email` | nullable=false |
| `name` | `String` | `name` | nullable=false |
| `identitySubject` | `String` | `identity_subject` | sin marca explicita en esta ficha |
| `busy` | `Boolean` | `busy` | nullable=false |

**Heredados de `BookingAuditableEntity`:** `COMPANY_CODE`, `STATUS`, `CREATED_BY_USER`, `CREATED_DATE`, `LAST_MODIFIED_BY_USER`, `LAST_MODIFIED_DATE`, `CREATED_FROM_IP`, `UPDATED_FROM_IP`, `VERSION`.

### `UserRoleAssignmentEntity` ? `ssbkptusuariorol`

[Fuente Java](../bkp-root-client/src/main/java/ec/com/smx/bkp/role/entity/UserRoleAssignmentEntity.java)

| Atributo Java | Tipo Java declarado | Columna / relacion declarada | Marcas visibles |
|---|---|---|---|
| `id` | `UUID` | `assignment_uuid` | PK, nullable=false, updatable=false |
| `user` | `UserEntity` | `user_uuid` | asociacion, nullable=false, updatable=false |
| `role` | `RoleEntity` | `role_uuid` | asociacion, nullable=false, updatable=false |
| `scope` | `RoleScope` | `scope_type` | updatable=false |
| `subsidiary` | `SubsidiaryEntity` | `subsidiary_uuid` | asociacion, updatable=false |

**Heredados de `BookingAuditableEntity`:** `COMPANY_CODE`, `STATUS`, `CREATED_BY_USER`, `CREATED_DATE`, `LAST_MODIFIED_BY_USER`, `LAST_MODIFIED_DATE`, `CREATED_FROM_IP`, `UPDATED_FROM_IP`, `VERSION`.

