# Estado de implementación de campañas

## Alcance disponible

La API inicial está habilitada en el perfil `CONSOLA` cuando
`bkp.catalog.local-keycloak-enabled=true`. Gestiona borradores con empresa,
filial opcional, nombre, objetivo, periodo, marca y producto. También permite
administrar contactos y participantes. El borrado es lógico y utiliza la
versión del registro; una campaña con contactos o participantes activos no
puede darse de baja.

La lectura exige `CAMPAIGN_READ` en la empresa y filial correspondientes y que
el usuario sea el creador o un participante activo. Las escrituras y el selector
de participantes requieren al creador y la capacidad correspondiente. El
selector comprueba que cada candidato activo tenga `CAMPAIGN_READ` en el alcance
de la campaña. La selección no concede por sí sola una capacidad.

La descripción de rutas y contratos del borrador está en
`campanas-borrador-inicial.md`. Las capacidades y asignaciones están descritas
en `asignacion-roles-inicial.md`.

## Etapas pendientes y dependencias

| Etapa | Dependencia o definición necesaria | Estado |
|---|---|---|
| Selección de cliente CF | Contrato, autenticación y entorno del WS CF; forma de conservar su referencia | No implementada. No se debe crear un maestro editable alternativo. |
| Ítems, paquetes y periodos | Modelo y servicios aprobados de inventario y clasificación; relaciones y unidades | No implementada. La selección no debe reservar inventario. |
| Disponibilidad y tarifas | Reglas de capacidad, unidades y motor de precios; criterios de impuestos y redondeo | No implementadas. |
| Cotización y reserva | Versionado comercial, validación de disponibilidad, concurrencia e idempotencia | No implementadas. |
| Integración y seguridad | PostgreSQL, Keycloak y frontend con datos y permisos reales | Pendiente verificar consultas, paginación, ámbitos, revocaciones y concurrencia. |

`analisis-backend-campanas.md` contiene una propuesta previa; sus afirmaciones
de estado describen el momento de ese análisis y no sustituyen este inventario.
Los nombres y relaciones del ERD deben conciliarse con las decisiones aprobadas
antes de implementar cada etapa.

## Preparación del inventario para campañas

Las especificaciones ordenan primero organización, contextos y catálogos
iniciales; luego canales, medios, variantes y activos; después periodos,
capacidades y paquetes. Se incorporó un catálogo inicial de unidades por
empresa, descrito en `catalogo-unidades-inicial.md`; los demás modelos de
inventario mencionados siguen pendientes. Las entidades existentes de formato y
establecimiento deben evaluarse para reutilización, sin asumir que representan
por sí solas todos los contextos o activos.

El ERD propone para unidad un código, nombre e indicador de indivisibilidad;
el catálogo inicial los incorpora. Las reglas de precisión y las relaciones
definitivas siguen pendientes. Para
periodos y disponibilidad también falta acordar los límites de los intervalos.
Estas decisiones afectan validaciones, claves, relaciones y operaciones de
inventario, por lo que los bloques comerciales que dependen de ellos todavía no
constituyen un contrato listo para conectar.

Antes de implementar cada catálogo se debe concretar su alcance por empresa y
filial, las capacidades para leer y modificar, las reglas de unicidad y de baja
lógica con dependientes. La creación de entidades y endpoints debe acompañarse
de la validación de esos criterios y de sus relaciones con campañas.
