# Contrato de integración del frontend

El backend `bkp-root` implementa las reglas y expone los DTO; el frontend `starterkit` consume el contrato público. Este documento coordina ambos extremos y no aprueba rutas nuevas.

**Estado:** reglas de diseño propuestas. Endpoints, payloads y roles concretos requieren OpenAPI/matriz aprobados por CF/backend.

**Trazabilidad WM:** para el recorrido de oferta, la interfaz debe preservar empresa, contexto, medio, variante aplicable, recurso o período, cantidad y unidad entre consulta y selección, usando el contrato que se apruebe. La confirmación autoritativa de reserva corresponde al backend; búsqueda y cotización no comprometen inventario. La representación de medios sin variante visible y la relación entre caras de una estructura siguen abiertas: [análisis](../analisis-transcripcion-wm.md), T210–T214. Esta nota no define rutas ni payloads.

**Decisión provisional del usuario:** mientras se alimentan permisos y catálogo desde la base de datos, usar un mock para continuar la demostración. El frontend dispone de `starterkit/src/app/pages/inventario/inventario-mock.ts`: ofrece consulta en memoria y una concesión ficticia de lectura, identificadas como simuladas. No es una API HTTP ni concede permisos a usuarios reales. La sustitución por datos persistidos requiere definir el contrato y hacer cumplir capacidad y alcance en el backend; esta decisión no aprueba el ERD, la matriz definitiva ni los contratos externos.

El selector provisional de unidades de una variante permite buscar por código o nombre mediante el parámetro `search` ya admitido por `GET /api/v1/units`. Conserva la empresa y el filtro al paginar y mantiene visible la unidad elegida aunque esté fuera de la página filtrada. La autorización permanece en el backend y la integración real sigue pendiente de validación.

El listado provisional `GET /api/v1/me/enterprises` admite `search` opcional de hasta 100 caracteres para buscar el nombre de empresa sin distinguir mayúsculas. El filtro se aplica a la misma consulta de empresas autorizadas para la capacidad solicitada y al recuento paginado; `%`, `_` y `!` se tratan como caracteres literales. Angular conserva la búsqueda al paginar. La ampliación requiere validación integrada con PostgreSQL y no sustituye la matriz definitiva de permisos.

El listado provisional `GET /api/v1/me/subsidiaries` admite `search` opcional de hasta 100 caracteres para buscar código o nombre dentro de la empresa y la capacidad solicitadas. El filtro se incorpora a la consulta autorizada y a su recuento; `%`, `_` y `!` se tratan como texto literal. El selector de contextos conserva el filtro entre páginas. El contrato requiere validación integrada y no amplía los permisos existentes.

En modo simulado explícito, la pantalla permite preparar borradores de períodos y paquetes en memoria durante la sesión de navegación. Los períodos pueden incluir una capacidad de ejemplo con variante y unidad; los paquetes conservan una descripción de sus componentes para la vista de campañas. Se identifican como demostración y se pierden al recargar o cambiar de identidad; no crean capacidad, reservas ni registros en el servidor. La validación integrada y los contratos reales de DEV-05 siguen pendientes.

Los períodos de demostración también se pueden seleccionar directamente en el borrador de campaña. No tienen tarifa de referencia: el usuario introduce condiciones ilustrativas y la selección no comprueba disponibilidad ni reserva inventario.

En los paquetes de demostración se puede indicar una cantidad positiva por componente. Las cantidades se presentan por separado y no se contrastan con capacidad real ni aplican reglas definitivas de precisión o disponibilidad.

En `local-real` se habilita por separado `paquetesDemostracion` para la ruta de paquetes: muestra un catálogo ilustrativo del caso y permite borradores temporales. Las referencias con nombres del caso son ejemplos locales y no resuelven ni verifican los registros reales de igual código. El modo real general mantiene la opción desactivada. Este ejemplo no se transfiere a campañas reales ni constituye un contrato de paquetes del backend; la ruta independiente de demostración descrita abajo sí utiliza ejemplos.

La ruta independiente `/campanas/demostracion`, habilitada solo con esa opción fuera de producción, presenta `PAQ-DEMO` y los paquetes temporales de la sesión en una campaña simulada. La ruta `/campanas` conserva sus datos y servicios reales. La propuesta simulada no crea una campaña en el backend, no comprueba disponibilidad y no reserva inventario; su recorrido integrado queda por comprobar.

La propuesta preparada en esa ruta enlaza con `/operacion/demostracion`, disponible bajo la misma opción fuera de producción. La vista lee la fotografía temporal asociada al usuario y permite previsualizar controles y un comentario para un elemento. No conecta servicios de tareas o evidencias, ni carga archivos o aprueba evidencias. La revisión se conserva en memoria para `/reportes/demostracion`, que muestra el mismo caso y permite introducir una condición financiera ilustrativa sin inferir pagos ni facturación. La revisión y la condición se descartan al cambiar de caso o identidad, o al recargar; ninguna se envía al backend. El recorrido integrado y las fuentes reales siguen pendientes.

Los borradores creados en la sesión se pueden retirar desde su ficha. Un período utilizado por un paquete simulado permanece disponible hasta retirar el paquete. Si una selección de campaña contiene un borrador que ya no existe, debe actualizarse antes de preparar la cotización simulada. Estas operaciones afectan únicamente a los datos en memoria.

Los borradores de período y paquete creados en la sesión también se pueden editar conservando sus datos y cantidades. Para evitar una composición desactualizada, un período incluido en un paquete no se edita hasta retirar ese paquete. Una cotización simulada preparada deja de estar vigente si cambian los datos de un elemento seleccionado.

**Contraste de los documentos aportados:** `Recursos/04_erd_tablas_atributos.md` propone usuario → concesión → rol/capacidad y alcance, y canal → medio → variante → activo. `Recursos/modelo-base-datos-cf-media-uuid.md` propone UUID internos y advierte que no deben mezclarse capacidades y alcances de concesiones diferentes. El mock agrupa capacidad y alcance en una misma concesión ficticia con UUID de ejemplo; no evalúa permisos. Los registros de inventario siguen siendo un modelo plano de presentación, por lo que no acreditan esas relaciones ni constituyen el contrato API definitivo. En el código Java actual las capacidades son un enum y la asignación propia aún debe reconciliarse con las etiquetas del ERD.

**Decisión de alcance de canales (14-12-2026):** el usuario indicó que los canales son por empresa y país y confirmó que cada empresa pertenece a un solo país. El mapeo Java vincula el canal a una empresa y el país se obtiene de esa empresa. Las consultas internas filtran ambos identificadores; la autorización y la API locales requieren verificación integrada. La relación requiere un esquema nuevo o una migración específica para tablas existentes.

**Avance local de canales:** `GET /api/v1/channels` recibe `enterpriseId`, `countryId`, paginación y búsqueda opcional; `POST /api/v1/channels` recibe `enterpriseId`, `countryId`, `code` y `name`. Las rutas están condicionadas al perfil `CONSOLA` con Keycloak local, y exigen las capacidades internas `CHANNEL_READ` y `CHANNEL_CREATE` en la empresa. La pantalla real consume estas rutas y obtiene empresas autorizadas con su `countryId`; el contrato permanece provisional y sin verificación integrada, y no existen concesiones automáticas. La creación no implementa todavía una regla de unicidad de código.

Si no se confirma la creación de un canal, medio, variante o activo, la pantalla conserva el alcance y exige actualizar el listado sin filtro y consultar todas las páginas antes de permitir reconocer el resultado. El seguimiento se reinicia si cambia el número de páginas o se vuelve a actualizar. Consultar las páginas no garantiza que el usuario encuentre el registro ni que exista una instantánea estable. Estas operaciones todavía no cuentan con idempotencia ni con validación integrada.

Los formularios de canal, medio, variante y activo requieren que la consulta de su listado haya terminado sin error antes de habilitar el guardado. La consulta puede estar paginada o filtrada y no sustituye una restricción de unicidad ni la idempotencia en el backend.

Las respuestas correctas de consulta de canales, medios, variantes y activos incluyen `Cache-Control: no-store`. La indicación reduce el riesgo de reutilizar una respuesta almacenada durante una revisión manual; no ofrece una instantánea estable ni garantiza que no existan duplicados. Los contratos de DEV-04 y la validación integrada siguen pendientes.

En los listados de empresas, canales, medios, variantes, activos y contextos, Angular distingue HTTP 401, 403 y 404 de los fallos reintentables. El 404 se presenta como recurso no disponible en el alcance, ya que el contrato provisional puede utilizarlo para ocultar recursos no autorizados. Estos mensajes no prueban la autorización integrada.

El listado local provisional `GET /api/v1/assets` admite el parámetro opcional `search` de hasta 100 caracteres para buscar texto literal en el código, sin distinguir mayúsculas. Conserva el filtro obligatorio por variante, empresa y país y el orden por UUID. Angular ofrece esta búsqueda en la variante seleccionada; tras una creación incierta la revisión elimina el filtro antes de actualizar. No representa el explorador de disponibilidad ni se ha validado el contrato contra PostgreSQL.

El listado provisional `GET /api/v1/media/{mediaId}/variants` también admite `search` de hasta 100 caracteres para buscar texto literal en código o nombre, sin distinguir mayúsculas. Mantiene canal, medio, empresa y país y el orden paginado existente. Angular elimina el filtro al revisar una creación incierta. El contrato y la consulta requieren validación integrada con PostgreSQL.

El listado provisional `GET /api/v1/media` admite el mismo filtro literal `search` para código o nombre dentro del canal, empresa y país autorizados. Angular conserva el filtro al paginar y lo elimina al revisar una creación incierta. La consulta requiere validación integrada con PostgreSQL.

El catálogo provisional `GET /api/v1/assets/contexts` admite `search` de hasta 100 caracteres para buscar texto literal en código o nombre, combinado con los filtros existentes de empresa, país, tipo y sucursal. Angular conserva el filtro al paginar y lo elimina al revisar una creación incierta. El catálogo sigue deshabilitado por defecto y no indica disponibilidad; la consulta necesita validación integrada con PostgreSQL.

El manejador común de errores de catálogos incluye también los controladores de medios, variantes, activos y creación de contextos. Para estos controladores traduce argumentos inválidos y violaciones de validación a 400, y conflictos de integridad u optimistas a 409, con detalles genéricos. La correspondencia HTTP y la reversión de transacciones requieren validación integrada.

Durante el envío y la revisión de un resultado incierto, los campos del formulario conservan los datos enviados y quedan bloqueados para edición. Tras reconocer la revisión, el usuario puede modificarlos; abandonar o recargar la página descarta el borrador.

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
| Inicio, buscador y campañas | `pages/starter/`, `pages/buscador/`, `pages/campanas/` | Rutas existentes. Inicio y buscador muestran ejemplos identificados solo con modo simulado explícito fuera de producción; sin fuente real muestran estado vacío o servicio no conectado. Los filtros reales siguen pendientes. Campañas muestra datos ilustrativos en modo simulado y consulta borradores autorizados en modo real, con búsqueda, paginación y detalle. El backend tiene implementación parcial de borradores, sin acreditar reservas o cotizaciones completas. |
| Inventario | `pages/inventario/inventario.routes.ts`, `inventario-datos.ts` | Rutas resumen, canales, medios, activos, periodos y paquetes. Los datos locales de muestra se muestran solo con simulación explícita fuera de producción; sin fuente real se presenta estado vacío. |
| Operación | `pages/operacion/operacion.routes.ts`, `operacion-adaptador.ts` | El componente principal y los flujos contextuales presentan ejemplos solo con simulación explícita fuera de producción; sin fuente real muestran vacío. La conexión con el servicio sigue pendiente. |
| Reportes | `pages/reportes/` | Las cifras de ejemplo se muestran solo con simulación explícita fuera de producción; en modo real se informa que el servicio no está conectado. Las fórmulas, fuentes y la comprobación de estados independientes siguen pendientes. |
| Navegación heredada | `layouts/full/vertical/header/header.component.html`, `layouts/full/full.component.html` | La cabecera de plantilla contiene `/theme-pages/faq` y otros enlaces ilustrativos, pero no está montada en el layout principal actual, que usa su propia cabecera. No se acreditan esos destinos; revisar superficies activas y alternativas antes de cerrar T023. |

La lectura real de campañas rechaza respuestas con fechas de calendario inválidas, períodos invertidos o identificadores repetidos en una misma página. El formulario provisional de borrador consume `POST /api/v1/campaigns` y consulta empresas y sucursales con la capacidad `CAMPAIGN_CREATE`; la autorización final corresponde al backend. Ante una respuesta incierta conserva una marca en `sessionStorage` de la pestaña y bloquea el reenvío hasta actualizar el listado sin filtro, recorrer sus páginas y reconocer manualmente la revisión. El seguimiento se reinicia si cambia el total de páginas o elementos, o falla la consulta. La paginación no ofrece una instantánea estable y la marca no se comparte entre pestañas; estas medidas no sustituyen la idempotencia del servidor ni garantizan detectar duplicados. El formulario no crea reservas ni cotizaciones. Estas comprobaciones no acreditan el contrato completo ni la integración de DEV-07; T088–T090 continúan abiertas.

La selección provisional de empresa y sucursal permite buscar, paginar y reintentar las consultas de alcance. La sucursal seleccionada se conserva al cambiar de página o filtro y se limpia al elegir otra empresa. Si falla la consulta de sucursales, el formulario bloquea el guardado hasta que se complete la consulta; la respuesta de creación sigue sujeta a la autorización del servidor.

El detalle provisional permite solicitar una actualización mediante `PUT /api/v1/campaigns/{id}` con la versión consultada. El servidor comprueba propiedad y `CAMPAIGN_UPDATE`; mostrar la acción no implica autorización. Ante conflicto o resultado incierto, la edición conserva los valores escritos y exige consultar y revisar la versión actual antes de enviar nuevamente. El contrato, la concurrencia y la integración aún requieren validación; T088–T090 permanecen abiertas.

La baja lógica provisional de borrador se solicita mediante `DELETE /api/v1/campaigns/{id}?version=...`, con confirmación explícita. El backend comprueba propiedad, `CAMPAIGN_DEACTIVATE` y versión, y rechaza la baja si existen contactos o participantes activos. Ante conflicto o resultado incierto el frontend cierra el detalle y recarga el listado; el usuario debe revisar el estado antes de otro intento. La integración y los controles de concurrencia siguen pendientes de validación.

El detalle permite consultar contactos paginados mediante `GET /api/v1/campaigns/{id}/contacts` y registrar contactos mediante `POST` al mismo recurso. El backend comprueba la visibilidad y `CAMPAIGN_READ` para consultar, y propiedad y `CAMPAIGN_UPDATE` para crear. El frontend valida el alcance, exige consultar antes de crear y solicita correo para destinatarios de cotización. Ante creación incierta, guarda una marca por usuario y campaña en la pestaña y pide actualizar y recorrer el listado antes de otro intento; esto no sustituye idempotencia ni garantiza detectar duplicados. La pantalla no envía cotizaciones y la integración continúa pendiente de validación.

El formulario también permite actualizar un contacto mediante `PUT /api/v1/campaigns/{id}/contacts/{contactId}` con la versión consultada. Un conflicto o una respuesta incierta conserva los datos escritos y bloquea el reenvío hasta actualizar el listado y seleccionar explícitamente la versión actual del mismo contacto. La propiedad, el permiso y la versión se vuelven a comprobar en el servidor; la integración sigue pendiente de validación.

La baja lógica provisional de contactos usa `DELETE /api/v1/campaigns/{id}/contacts/{contactId}?version=...` después de una confirmación explícita. El servidor comprueba propiedad de la campaña, `CAMPAIGN_UPDATE` y versión. Ante conflicto o respuesta incierta se descarta la confirmación y se recarga el listado antes de otra selección. El comportamiento integrado y la concurrencia siguen sin validar.

La gestión provisional de participantes usa `GET /api/v1/campaigns/{id}/participants` y consulta usuarios elegibles con `GET /api/v1/campaigns/{id}/eligible-participants`. El usuario puede solicitar una asignación mediante `POST /api/v1/campaigns/{id}/participants`. El backend exige visibilidad y `CAMPAIGN_READ` para la lista; exige propiedad y `CAMPAIGN_UPDATE` para consultar candidatos y asignarlos, y vuelve a comprobar el permiso de lectura del candidato. La asignación no concede permisos. Si la respuesta es incierta, una marca por usuario y campaña en la pestaña bloquea otro intento hasta actualizar y recorrer la lista; no es una garantía de idempotencia. T088–T090 siguen abiertas.

La creación provisional de campañas conserva en la pestaña una marca y un resumen con nombre, empresa y sucursal antes del envío. Si la respuesta se pierde o se recarga la página, el resumen ayuda a identificar el borrador mientras se revisa el listado sin filtro. Si no es posible conservar el estado, no se envía la solicitud; el botón de reconocimiento sigue exigiendo recorrer las páginas y no demuestra ausencia de duplicados ni ofrece idempotencia. La marca y el resumen se limitan a la pestaña y se eliminan después de resolver o reconocer la revisión. El flujo permanece pendiente de validación integrada.

Existe además un contrato local opcional para creación recuperable: `POST /api/v1/campaigns/draft-requests` recibe `{requestKey, campaign}` con el mismo objeto de creación de campaña y devuelve `campaignId`. Exige `CAMPAIGN_CREATE` en el alcance indicado, actor autenticado y una restricción única válida y no diferible sobre `enterprise_uuid, request_key`. La misma clave y el mismo actor y contenido recuperan la identidad del borrador activo; una clave reutilizada con otro contenido o actor produce conflicto. `POST /api/v1/campaigns/draft-requests/confirmations` recibe el mismo cuerpo y devuelve `204` si la solicitud original existe, incluso si la campaña fue desactivada después. Una respuesta diferente no demuestra que no se procesó. La entidad mapea `request_key` y la fotografía original `request_snapshot`; Hibernate debe generar las columnas y la restricción en el entorno local antes de habilitar el servicio, y el contraste del esquema compartido permanece pendiente. Ambos endpoints requieren perfil `CONSOLA`, `bkp.catalog.local-keycloak-enabled=true` y `bkp.campaign.idempotent-draft-enabled=true`; la opción está desactivada por defecto. Angular implementa el cliente y el reintento con datos guardados en `sessionStorage` por usuario y pestaña bajo `creacionCampanaRecuperable`, también desactivada por defecto. Cerrar o borrar la pestaña impide recuperar esos datos. La confirmación acredita creación, no el estado actual ni la integración con clientes CF; la concurrencia, el esquema, la autorización y el flujo aún requieren validación integrada.

La consulta opcional `POST /api/v1/campaigns/draft-requests/confirmations/visible-receipt` recibe la misma solicitud y devuelve la referencia solo si coincide con el actor y el contenido originales y el borrador sigue visible con `CAMPAIGN_READ`. Una respuesta negativa no demuestra que no se haya creado; la confirmación `204` anterior sigue disponible. La nueva ruta comparte las opciones locales del contrato recuperable y necesita validación integrada de permisos, concurrencia y compatibilidad.

La baja lógica provisional se solicita con `DELETE /api/v1/campaigns/{id}/participants/{participantId}?version=...`, tras una confirmación en pantalla. El servidor valida propietario, `CAMPAIGN_UPDATE` y versión del participante. Ante conflicto o respuesta incierta, la pantalla descarta la confirmación y vuelve a consultar la página antes de permitir otra selección; la baja no modifica permisos del usuario. La concurrencia y la integración real siguen sin validar.

La edición provisional del rol utiliza `PUT /api/v1/campaigns/{id}/participants/{participantId}` con la versión consultada. Si hay conflicto o no se confirma la respuesta, conserva el rol escrito y exige revisar y seleccionar la versión actual del mismo participante antes de reenviar. El rol descriptivo no cambia los permisos de acceso; la integración y la concurrencia siguen pendientes de validación.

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

**Actualización 27-12-2026:** [dependencias-servicios-cf.md](../dependencias-servicios-cf.md) amplía este registro con la solicitud de servicios analizada, consulta de clientes anunciantes y sectores no endémicos. El documento describe necesidades, no rutas o contratos confirmados. La priorización y las tareas asociadas T200–T209 separan las simulaciones del primer recorrido de las integraciones reales pendientes; los permisos y fechas definitivos siguen por confirmar.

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
| Operaciones y rutas | El frontend dispone de vistas demo en `/inventario` y adaptadores para consultas y altas provisionales de canales, medios, variantes y activos. Las rutas locales y sus condiciones se detallan más adelante en este documento; el contrato definitivo y la validación integrada siguen pendientes. |
| Entidades y campos | `inventory/entity/ChannelEntity.java` modela canal; `ChannelAttributeEntity.java` sus etiquetas; `MediaEntity.java` y `MediaContextEntity.java` modelan medio y sus tipos de contexto; `VariantEntity.java` modela variante, medio y unidad opcional; `AssetEntity.java` modela la identidad del activo. También existen entidades provisionales de contexto y asignación sujetas a configuración. Las entidades heredan auditoría. Reglas, nulabilidad restante, precisión de medidas y unicidad de negocio requieren definición. |
| Archivos | Backend: `bkp-root-client/src/main/java/ec/com/smx/bkp/inventory/entity/`, `bkp-root-core/src/main/java/ec/com/smx/bkp/inventory/` y `bkp-root-services/src/main/java/ec/com/smx/bkp/controller/inventory/`; frontend: `starterkit/src/app/pages/inventario/` y su adaptador `canales-api.service.ts`. |
| Permisos y compatibilidad | Las operaciones locales existentes verifican capacidades provisionales y alcance en backend. La matriz definitiva por capacidad y alcance, el contrato CF y la validación integrada siguen pendientes. |
| Pruebas y aceptación | Las pruebas H2 comprueban persistencia y dependencias; `InventoryPostgresIntegrationTest` crea un esquema aislado en PostgreSQL local y verifica creación de entidades, referencia UUID, cinco FK y cinco índices. Faltan pruebas completas de reglas de medios, autorización, contrato y consumidor T058–T066. |
| UUID, auditoría y baja | UUID y auditoría aplicables. La baja de unidad consulta variantes activas; no se ha verificado la carrera con escrituras de variantes en PostgreSQL. Cualquier futura escritura de variante debe coordinarse con el bloqueo de la unidad. No existe baja funcional de canal ni variante. |
| Esquema y recuperación | El usuario indicó el modelo UUID como referencia para Hibernate local. Las tablas de canal, etiqueta, medio, contexto y variante están habilitadas en el filtro local. Hibernate creó las tablas y restricciones en un esquema temporal PostgreSQL, posteriormente eliminado; no se han aplicado a `booking2.public`. La baja de unidades requiere que exista la tabla de variantes; preparar el esquema antes de desplegar el cambio. Evolución compartida y recuperación permanecen pendientes. |
| Bloqueos | Definiciones de medios y contextos, matriz de permisos, datos CF, contrato API y estrategia de integración; no se afirma que DEV-04 esté terminada. |

**Base local:** el perfil `CONSOLA` apunta a `booking3`; las observaciones anteriores sobre `booking2` y la consulta del 13-12-2026 son históricas. Una consulta de solo lectura del 15-12-2026 registrada en [data-model.md](../data-model.md) encontró nueve tablas en `booking3.public`, sin tablas de inventario. Solo se consultaron nombres de tablas; columnas, restricciones y operaciones de inventario siguen pendientes de validación.


### Ficha DEV-05: periodos, capacidad, bloqueos y paquetes (T175)

En la demostración Angular, los borradores de períodos y paquetes se conservan en memoria para compartirlos entre inventario y campañas. Los paquetes preparados aparecen en la selección de la campaña sin precio de referencia y la tarifa de ejemplo debe ingresarse explícitamente. El estado se limpia ante un cambio de identidad; no persiste ni consulta el backend. La navegación, el aislamiento y el recorrido integrado todavía requieren verificación.

La pantalla de campaña permite preparar una vista previa de cotización simulada cuando hay líneas de ejemplo con fechas y condiciones. Esa marca temporal deja de considerarse vigente si cambian sus datos; no genera ni envía documentos y no reserva inventario. La cotización real y su confirmación siguen pendientes de integración y verificación.

| Campo | Estado y evidencia |
|---|---|
| Fuentes y aceptación | `Recursos/CF_MEDIA_ESPECIFICACIONES_INICIO_DESARROLLO_2026-11-05.md`, §13 DEV-05 y AC-01, AC-02, AC-03, AC-05 y AC-06; `spec.md`, capacidad 05, y `Recursos/modelo-base-datos-cf-media-uuid.md`, §§11.2 y 13.3. La disponibilidad debe considerar la demanda por componente; revista, TikTok y web no requieren activos artificiales. Consultar o cotizar no compromete disponibilidad. La confirmación concurrente y la atomicidad se completan con DEV-10. |
| Responsables y propiedad | Dominio candidato `inventory`; CF debe asignar responsables funcionales de inventario, periodos, unidades, permisos y datos, además de responsables técnicos del contrato y del esquema. La ubicación candidata no constituye una asignación aprobada. |
| Rutas y operaciones existentes | Angular ofrece `/inventario/periodos` y `/inventario/paquetes` por `inventario.routes.ts`; el componente usa ejemplos en modo simulado y no hay adaptador real identificado para estas capacidades. Las operaciones de periodo, capacidad, bloqueo y paquetes, su alcance y rutas REST están pendientes de contrato; no se ha constatado un endpoint específico de DEV-05. |
| Entidades, campos y contratos | El ERD propone periodo, cierre, capacidad de inventario, bloqueo, paquete, versión y componente; enumera referencias a medio, contexto, variante y unidad y campos de fechas, estado y cantidades. Son propuestas, no DTO ni esquema compartido aprobado. Existen `VariantEntity`, `MediaEntity`, `UnitEntity` y los mapeos provisionales de período, cierre, capacidad, bloqueo, paquete, versión y componente; estos últimos aún no se han inspeccionado en PostgreSQL ni tienen servicio. El diagrama de `04_erd_tablas_atributos.md` vincula variante-contexto con `SSBKPTCONTEXTO`, mientras su tabla de atributos solo declara `TIPOCONTEXTO`: resolver la relación antes de fijar su cardinalidad. Campos, DTO, versión, paginación, errores y compatibilidad de API siguen pendientes. |
| Archivos frontend | Existentes: `starterkit/src/app/pages/inventario/inventario.routes.ts`, `inventario.component.ts`, `inventario.component.html`, `inventario-datos.ts` e `inventario.component.spec.ts`. Destino previsto para pruebas de capacidad: `starterkit/src/app/pages/inventario/capacidad.spec.ts` (T067); nombre y ubicación del adaptador real sujetos al contrato. |
| Archivos backend | Existentes: `bkp-root-client/src/main/java/ec/com/smx/bkp/inventory/entity/`, `bkp-root-client/src/main/java/ec/com/smx/bkp/unit/entity/UnitEntity.java` y `bkp-root-core/src/integration-test/java/ec/com/smx/bkp/inventory/`. Destinos previstos por T067–T074: casos de uso en `bkp-root-core/src/main/java/ec/com/smx/bkp/inventory/`, pruebas en sus directorios `src/test` y `src/integration-test`, DTO en `bkp-root-vo` y límites REST en `bkp-root-services`; los nombres concretos se decidirán con el contrato y propietario. |
| Permisos, transiciones y errores | Lectura y escritura deben comprobar capacidad y alcance en backend; falta matriz por actor, operación y contexto. Están pendientes reglas de publicación, cierre, vigencia, baja, conflictos, unidades y compatibilidad. No se presupone un código HTTP ni una transición por el mero hecho de que exista la pantalla. |
| Pruebas y evidencia | T067–T074 deben cubrir vigencias y cierres, capacidad y unidades, bloqueos, demanda agrupada de componentes, UUID, auditoría, autorización, contratos y consumidor. La concurrencia y ausencia de escrituras parciales requieren pruebas en PostgreSQL con la implementación de reserva de DEV-10. Las pruebas locales actuales de `InventoryPostgresIntegrationTest` cubren el mapeo existente, no estos casos. |
| UUID, auditoría y baja | Aplicables a las futuras entidades persistentes según la constitución y el modelo UUID indicado por el usuario: probar PK/FK nativas, actor autenticado, revisión obsoleta y dependientes activos cuando corresponda. Determinar por entidad si el evento es append-only y si procede baja lógica; aún no están aprobadas todas las reglas. |
| Migración y recuperación | El modelo permite preparar Hibernate en una base local limpia. Antes de evolucionar un esquema compartido se necesitan contraste del esquema real, estrategia, recuperación, ambiente y responsables aprobados. Las pruebas de esquema temporal anteriores no constituyen una migración ni prueban concurrencia. |
| Bloqueos y dependencias | DEV-04, P-01 catálogo de medios/variantes/recursos/capacidades/unidades y P-02 contextos y ubicaciones; matriz de permisos, contrato API, precisión y rangos, reglas de solapamiento y concurrencia ADR-07, datos y ambientes. CF debe asignar responsables de las decisiones. T067–T074 y la entrega DEV-05 permanecen abiertas. |

### Ficha DEV-06: tarifas, distribución y Partner (T176)

| Campo | Estado y evidencia |
|---|---|
| Fuentes y aceptación | Documento maestro `Recursos/CF_MEDIA_ESPECIFICACIONES_INICIO_DESARROLLO_2026-11-05.md`, §§5.3, 8, 11, 13 y AC-07–AC-09, AC-15 y AC-20; `Recursos/modelo-base-datos-cf-media-uuid.md`, §§4 y 13.4; `spec.md`, capacidad 06. DEV-06 depende de DEV-04 y políticas CF. El cálculo explica referencia, reglas y sugerida; el paquete se cobra una vez y su distribución suma el total. Corporativo y Bonificación tienen precio contractual cero. |
| Responsables y permisos | CF comercial y finanzas deben asignar responsables y aprobar políticas, permisos por capacidad y alcance y visibilidad de comisiones. Partner se vincula a entidad comercial y usuario; la comisión es interna y no aparece en documentos del cliente. El backend debe aplicar autorización. |
| Implementación existente | `starterkit/src/app/pages/campanas/campanas.component.ts` y `.html` contienen un editor en memoria con datos y umbral del 10 % identificados como ejemplo; no acreditan políticas CF ni cálculo persistido. Cotización y reserva siguen deshabilitadas en esa vista. No se identificaron implementaciones de precios, reglas o Partner en los fuentes principales de `bkp-root-core`, `bkp-root-services`, `bkp-root-client` y `bkp-root-vo`. |
| Entidades y API propuestas | El modelo UUID propone `SSBKPTPRECIOREFERENCIA`, `SSBKPTREGLATARIFA`, `SSBKPTVERSIONREGLATARIFA`, `SSBKPTPOLITICADESCUENTO`, `SSBKPTPARTNER`, `SSBKPTCOMISIONPARTNER` y `SSBKPTHISTORIALCOMISION`; claves y relaciones requieren contraste con el esquema. El documento maestro propone `POST /pricing/evaluate`, `/pricing-rules` y `/partner-commissions`; no son endpoints implementados ni contratos aprobados. Faltan DTO, versiones, errores y consumidores acordados. |
| Ubicaciones candidatas | Según T075–T082: dominio `bkp-root-core/src/main/java/ec/com/smx/bkp/pricing/`, DTO en `bkp-root-vo`, REST en `bkp-root-services` y consumidor en `starterkit/src/app/pages/campanas/`. Ajustar al diseño y fronteras acordados antes de implementar. |
| Comportamiento y pruebas pendientes | Cubrir cálculo decimal y explicación; igualdad y exceso estricto del máximo Normal; justificación sin aprobación jerárquica; cero contractual; distribución exacta, sin negativos, y bases cero con distribución explícita; aislamiento y confidencialidad de comisión. Cubrir actor, auditoría, concurrencia y UUID cuando corresponda. La propuesta de centavos y mayor resto requiere decisión CF. |
| Persistencia y recuperación | Contrastar el esquema existente y la estrategia antes de introducir migraciones compartidas. Las entidades son propuestas; no se ha validado su presencia en `booking3`. Definir revisión, baja y auditoría conservando versiones e historial. |
| Bloqueos y dependencias | P-04: precedencia, máximos, sugerida cero, impuestos, comisiones y redondeo; P-05: contrato WS CF y cobertura Partner; permisos, moneda y unidades, contrato API, datos y ambiente. T075–T082 permanecen abiertas hasta resolver sus dependencias y validar la entrega. |

### Ficha DEV-07: campañas, ítems y WS CF (T177)

| Campo | Estado y evidencia |
|---|---|
| Fuentes y aceptación | Documento maestro `Recursos/CF_MEDIA_ESPECIFICACIONES_INICIO_DESARROLLO_2026-11-05.md`, §§5.1, 5.2 y 13; AC-03, AC-10 y AC-12; `spec.md` y `plan.md`. Una campaña requiere un cliente CF único; la clasificación corresponde al ítem o componente y conserva historia. Consultar o crear una campaña no reserva inventario. Ante caída del WS no se crea un maestro local sustituto y se indica cuando falta el código CF. |
| Responsables y propiedad | CF debe asignar responsables de negocio comercial, integración WS, datos de clientes, seguridad, esquema y ambientes. El dominio Java existente es `campaign`; esa ubicación no representa aprobación funcional ni asignación formal de propietario. |
| Rutas y operaciones existentes | Bajo perfil `CONSOLA` y propiedad `bkp.catalog.local-keycloak-enabled`, `CampaignController.java` expone `GET` y `POST /api/v1/campaigns`, `GET`, `PUT` y `DELETE /api/v1/campaigns/{id}`. `CampaignContactController.java` y `CampaignParticipantController.java` ofrecen operaciones anidadas de contactos y participantes; `EligibleCampaignUserController.java` consulta participantes elegibles. Estas rutas son provisionales y no acreditan contrato aprobado, ítems ni integración WS CF. |
| Entidades y campos observados | `bkp-root-client/src/main/java/ec/com/smx/bkp/campaign/entity/CampaignEntity.java` modela UUID, empresa, filial opcional, nombre, objetivo, marca, producto y fechas; `CampaignContactEntity.java` y `CampaignParticipantEntity.java` representan contactos y participantes. `CampaignCreateRequest`, `CampaignUpdateRequest` y `CampaignResponse` están en `bkp-root-vo/src/main/java/ec/com/smx/bkp/vo/campaign/`; la respuesta del servicio fija `commercialStatus` a `DRAFT`. No se observa referencia CF de cliente en el DTO de creación ni queda acreditada la clasificación por ítem. |
| Archivos y consumidores | Backend: `bkp-root-core/src/main/java/ec/com/smx/bkp/campaign/service/CampaignService.java`, `CampaignAccessPolicy.java`, `CampaignContactService.java`, `CampaignParticipantService.java`, sus repositorios bajo `campaign/repository/` y controladores bajo `bkp-root-services/src/main/java/ec/com/smx/bkp/controller/campaign/`. Frontend: `starterkit/src/app/pages/campanas/campanas.component.ts` y `.html` presentan ejemplos en modo simulado; en modo real, `campanas-reales/campanas-reales.component.ts` consume mediante `campanas-api.service.ts` las rutas provisionales de borradores, contactos y participantes descritas en la ficha. El cliente WS CF, los ítems y la cotización real siguen pendientes de integración. |
| Permisos, transiciones y errores | `CampaignAccessPolicy.java` comprueba `CAMPAIGN_CREATE`, `CAMPAIGN_READ`, `CAMPAIGN_UPDATE` y `CAMPAIGN_DEACTIVATE` por empresa y filial. La lectura tiene visibilidad específica y la escritura usa propietario en la política actual; no implica matriz definitiva aprobada. `CampaignService` valida orden de fechas, revisión y dependientes en baja; la confirmación, clasificación comercial y contrato externo siguen pendientes. Las llamadas y errores del WS deben acordarse con CF. |
| Pruebas y evidencia | Existen `bkp-root-core/src/test/java/ec/com/smx/bkp/campaign/repository/EligibleCampaignUserRepositoryTest.java`, `CampaignPaginationValidationTest.java`, `bkp-root-services/src/test/java/ec/com/smx/bkp/security/AuthorizationContractTest.java` y `starterkit/src/app/pages/campanas/campanas.component.spec.ts`. Su presencia no acredita AC-10/12 ni el contrato WS. T083–T090 deben cubrir dominio, contrato externo, actor/alcance, auditoría, concurrencia, UI y prueba integrada; no se ejecutaron pruebas para esta ficha. |
| UUID, auditoría y baja | La entidad observada utiliza UUID y hereda `BookingAuditableEntity`; el servicio aplica `CorporateAudit` y baja lógica con versión y verificación de contactos y participantes activos. La historia de clasificación y sus eventos append-only requieren diseño y validación; no se deducen de la existencia de auditoría básica. |
| Persistencia y recuperación | Contrastar las tablas y relaciones de campaña/ítems con el esquema real antes de migrar un ambiente compartido. La estrategia, recuperación, responsables y ambiente siguen pendientes; el modelo de referencia no demuestra una migración aplicada. |
| Bloqueos y dependencias | DEV-02/03 y P-05: contrato y ambiente WS CF, autenticación, identificadores, filtros, paginación, cobertura y errores; matriz de permisos, modelo/contrato de ítems, clasificación e historia; entorno y estrategia de persistencia. El documento maestro propone `/cf-clients` y rutas de ítems, pero no constituyen contrato implementado o aprobado. T083–T090 permanecen abiertas. |

### Ficha DEV-08: explorador y selección (T178)

| Campo | Estado y evidencia |
|---|---|
| Fuentes y aceptación | Documento maestro `Recursos/CF_MEDIA_ESPECIFICACIONES_INICIO_DESARROLLO_2026-11-05.md`, §§5, 8, 13 y AC-03, AC-11, AC-22; `spec.md`, capacidad 08. Los filtros combinados deben coincidir en el mismo ítem; Lista, Cronograma y Mapa conservan filtros, orden y selección y explican exclusiones. Consultar y seleccionar no reserva. |
| Responsables y propiedad | CF comercial, inventario y arquitectura deben asignar responsables de alcance, filtros, datos de ubicación, comparador y contrato; la ubicación de fuentes es evidencia técnica y no designa propietario aprobado. |
| Rutas y comportamiento observados | `starterkit/src/app/app.routes.ts` expone `/buscador`; `starterkit/src/app/pages/buscador/buscador.component.ts` y `.html` contienen vistas y selección temporal con ejemplos en modo simulado. En modo real no hay datos del explorador conectados. El mapa mostrado es una representación de ejemplo; ni la selección ni la disponibilidad presentada prueban reserva o cobertura geográfica real. |
| Entidades, API y contrato | La búsqueda necesita inventario y capacidad de DEV-04/05, tarifas DEV-06 y campañas/ítems DEV-07. No se identificó un controlador específico de explorador o selección en los fuentes principales revisados; las rutas orientativas del documento maestro y sus parámetros no son contrato aprobado. El contrato debe definir resultados, filtros, paginación, orden, corte y selección por campaña. |
| Ubicaciones y consumidores | Frontend: `starterkit/src/app/pages/buscador/buscador.component.ts`, `.html`, `.scss` y su ruta en `src/app/app.routes.ts`; editor simulado de selección en `starterkit/src/app/pages/campanas/campanas.component.ts` y `.html`. Backend candidato según T091–T098: `bkp-root-core/src/main/java/ec/com/smx/bkp/campaign/`, DTO en `bkp-root-vo` y controladores en `bkp-root-services`; validar límites antes de incorporar clases. |
| Permisos y semántica | La consulta debe aplicar capacidad y alcance antes de filtrar o agregar; no se identificó matriz aprobada del explorador. La selección es intención comercial, sin escritura de reservas ni promesa de disponibilidad. Cualquier persistencia o compatibilidad del filtro requiere contrato de servidor y errores acordados. |
| Pruebas y evidencia | `starterkit/src/app/pages/buscador/buscador.component.spec.ts` existe; su presencia no acredita T091 ni resultados reales. T091–T098 deben cubrir AC-03/11/22, selección, aislamiento, contratos y UI. No se ejecutaron pruebas para esta ficha. |
| UUID, auditoría y baja | La consulta efímera no crea por sí misma entidad ni requiere baja. Si se persiste selección, definir PK/FK UUID, versión, actor y tratamiento de historial y baja según el modelo y política aprobados. |
| Migración y recuperación | Aplicable solo si se introduce persistencia nueva. Contrastar esquema real y aprobar migración y recuperación para entornos compartidos; no inferir tablas a partir de los ejemplos. |
| Bloqueos y dependencias | DEV-05/06/07, contratos de consulta/selección, permisos, datos, precisiones de disponibilidad y cobertura geográfica P-02; formato, paginación y errores de la API pendientes. T091–T098 permanecen abiertas. |

### Ficha DEV-09: cotización, documentos y envío (T179)

| Campo | Estado y evidencia |
|---|---|
| Fuentes y aceptación | Documento maestro, §§5.4, 13 y AC-03/13; `spec.md`, capacidad 09. La cotización conserva fotografía inmutable de líneas, precios, condiciones y vigencia y no reserva; cancelar confirmación no envía. Confirmar registra versión, destinatario, actor, fecha y resultado sin confirmar reserva. |
| Responsables y propiedad | CF comercial, seguridad e integraciones deben asignar responsables de precios, política de archivos, proveedor de correo, destinatarios, permisos y recuperación. No consta aprobación de los contratos externos. |
| Implementación y rutas observadas | `/campanas` usa `starterkit/src/app/pages/campanas/campanas.component.ts` y `.html`: las acciones de generación están deshabilitadas y los datos de cotización de ejemplo son temporales; el modo real informa que el servicio no está conectado. No se identificó controlador de cotizaciones ni envío en los fuentes principales revisados. Las rutas `/campaigns/{id}/quotations` y `/quotations/{id}/send` del maestro son propuestas, no API confirmada. |
| Archivos existentes | `bkp-root-services/src/main/java/ec/com/smx/bkp/controller/file/FileController.java`, `bkp-root-core/src/main/java/ec/com/smx/bkp/file/connector/FileConnector.java`, `bkp-root-client/src/main/java/ec/com/smx/bkp/file/connector/IFileConnector.java` y `bkp-root-vo/src/main/java/ec/com/smx/bkp/vo/file/FileVo.java` proporcionan un conector SFTP heredado. No acreditan vínculo, autorización por campaña, inmutabilidad, política de archivos ni entrega de cotización; deben evaluarse antes de su reutilización. |
| Entidades y contratos | Versiones comerciales, documento, envío y evento de salida requieren diseño, DTO, identificadores, transiciones y errores aprobados. Los borradores Java observados en la ficha DEV-07 no implementan estas operaciones. El proveedor de correo y el almacenamiento no se eligen desde el navegador. |
| Permisos y comportamiento | Definir capacidad y alcance para generar, consultar, descargar y enviar; comprobarlos en backend. Usar confirmación humana y deduplicación por solicitud; registrar resultado sin afirmar entrega cuando el proveedor no la confirme. El envío no cambia la reserva. |
| Pruebas y evidencia | Existen `starterkit/src/app/pages/campanas/campanas.component.spec.ts` y controladores de campaña documentados en DEV-07; no prueban versiones ni correo reales. T099–T106 deben cubrir fotografía inmutable, AC-03/13, permisos, actor, UUID, contratos, reintentos y entorno integrado. No se ejecutaron pruebas para esta ficha. |
| UUID, auditoría y baja | Los registros persistentes futuros requieren PK/FK UUID y auditoría por actor y versión; la fotografía aceptada no se sobrescribe. Precisar qué eventos son append-only y si procede baja lógica; no aplicar baja a una consulta efímera. |
| Migración y recuperación | Comparar con el esquema real; para entornos compartidos acordar migración, restauración y responsables. Definir además recuperación del almacenamiento y eventos de envío, sin inferir una estrategia aprobada. |
| Bloqueos y dependencias | DEV-06/07, P-04 de precios, WS CF P-05, contratos y entornos de archivos/correo, destinatario, capacidades y reglas de idempotencia. T099–T106 permanecen abiertas; no existe evidencia integrada de generación o envío. |

### Ficha DEV-10: reserva, cambios y cancelación (T180)

| Campo | Estado y evidencia |
|---|---|
| Fuentes y aceptación | Documento maestro, §§6 y 13; AC-01/02/04/05/06/19; `specs/001-modularizacion-backend-java/plan.md`, DEV-10. La confirmación revalida y reserva atómicamente; cambio fallido conserva la reserva previa y cancelación libera solo futuro afectado. |
| Responsables | CF comercial, inventario, arquitectura y administración de base deben asignar responsables de reglas, concurrencia, permisos y esquema. |
| Implementación observada | `starterkit/src/app/pages/campanas/campanas.component.ts` y `.html` presentan un flujo de ejemplo sin confirmación real. No se identificó implementación específica de reserva en los fuentes principales Java revisados. Las rutas de confirmación, cambio y cancelación del maestro son orientativas, sin contrato aprobado. |
| Entidades y contratos | Reserva, asignaciones, clave idempotente y versión aceptada requieren modelo, DTO y errores acordados. La confirmación debe considerar demanda agregada y paquetes indivisibles; la consulta o cotización no reserva. No inferir una implementación desde el ERD. |
| Archivos candidatos | Según T107–T115 y T170: `bkp-root-core/src/main/java/ec/com/smx/bkp/reservation/`, DTO en `bkp-root-vo`, REST en `bkp-root-services` y consumidor en `starterkit/src/app/pages/campanas/`. La ubicación definitiva depende de los límites acordados. |
| Permisos y pruebas | Capacidad y alcance por comando deben validarse en backend; matriz pendiente. T107 requiere PostgreSQL real para concurrencia, idempotencia y rollback; T108/T113/T170 cubren contrato y UI. No se ejecutaron pruebas para esta ficha. |
| UUID, auditoría y baja | Aplicables a entidades persistentes; cambios y cancelaciones deben conservar actor, motivo, versión e historia. No eliminar físicamente fotografías o reservas históricas. |
| Migración y recuperación | Contrastar esquema real y acordar migración, recuperación y responsables; una base local o H2 no demuestra concurrencia de PostgreSQL. |
| Bloqueos | DEV-05/06/07/09, ADR-07 de concurrencia, fechas, zona, idempotencia y cancelación; contratos, matriz y ambiente. T107–T115 y T170 permanecen abiertas. |

### Ficha DEV-11: plan operativo y tareas (T181)

| Campo | Estado y evidencia |
|---|---|
| Fuentes y aceptación | Documento maestro, §§7 y 13, AC-04/14/17; `spec.md` capacidad 11. La confirmación genera un plan lógico y fotografía de componentes, contextos y ventanas; el reintento no duplica plan. Si no hay responsable compatible, la reserva sigue válida y se alerta. |
| Responsables | CF operación y arquitectura deben asignar propietarios de plantillas, tareas, asignación, permisos y revisiones. |
| Implementación observada | `starterkit/src/app/pages/operacion/operacion.routes.ts`, `operacion.component.ts/.html` y `operacion-adaptador.ts` exponen superficies y ejemplos en memoria; en modo real el adaptador devuelve estado vacío. No se identificó servicio Java específico de plan o tareas en los fuentes principales revisados. |
| Contrato y entidades | Futuros plan, revisión, frente, tarea y plantilla requieren contrato, transiciones y datos aprobados. Las rutas orientativas del maestro no acreditan endpoints implementados. No se considera asignación real una tarjeta simulada. |
| Archivos candidatos | T116–T123 apuntan a `bkp-root-core/src/main/java/ec/com/smx/bkp/operation/`, DTO en `bkp-root-vo`, REST en `bkp-root-services` y consumidor en `starterkit/src/app/pages/operacion/`. Las ubicaciones finales respetarán el límite de dominio aprobado. |
| Permisos y pruebas | Autorizar empresa/filial, asignación y acciones por capacidad en backend. T116–T123 cubren plan único, plantillas, actor, revisión, contrato, permisos e integración. No se ejecutaron pruebas para esta ficha. |
| UUID, auditoría y baja | Aplicables a persistencia nueva: PK/FK UUID, actor, versión e historia. Establecer si cada entidad admite baja lógica y conservar revisiones operativas. |
| Migración y recuperación | Comparar con esquema real y definir migración y restauración de entornos compartidos; no existe estrategia aprobada acreditada por el prototipo. |
| Bloqueos | DEV-10, plantillas versionadas, responsables, permisos, contrato API y estrategia de datos. T116–T123 permanecen abiertas. |

### Ficha DEV-12: ejecución, evidencia e incidencias (T182)

| Campo | Estado y evidencia |
|---|---|
| Fuentes y aceptación | Documento maestro, §§7 y 13; AC-15/16/17. El asistente solicita cambios fuera de su capacidad; evidencia obligatoria y bloqueos impiden completar o cerrar; las revisiones conservan ejecución anterior. |
| Responsables | CF operación y seguridad deben asignar responsables de evidencia, tipos/tamaños de archivos, excepciones, revisiones y alcance. |
| Implementación observada | `starterkit/src/app/pages/operacion/flujo-operativo/flujo-operativo.component.ts/.html` y `operacion.component.ts/.html` contienen superficies y ejemplos; no acreditan ejecución ni carga real. `bkp-root-services/src/main/java/ec/com/smx/bkp/controller/file/FileController.java` y `bkp-root-core/src/main/java/ec/com/smx/bkp/file/connector/FileConnector.java` son infraestructura SFTP heredada, sin evidencia aquí de autorización por tarea o de política de evidencia aprobada. |
| Entidades y contrato | Tarea, checklist, evidencia, incidencia, cierre y revisión requieren entidad y contrato propios acordados; no se identificó servicio Java de ejecución específico en los fuentes principales revisados. No interpretar una carga de archivo genérica como evidencia aceptada. |
| Archivos candidatos | T124–T131 señalan `bkp-root-core/src/main/java/ec/com/smx/bkp/operation/`, DTO en `bkp-root-vo`, REST en `bkp-root-services` y `starterkit/src/app/pages/operacion/`; validar propiedad y aislamiento. |
| Permisos y pruebas | Aplicar alcance y capacidad en servidor para reasignar, adjuntar, revisar y cerrar. T124–T131 cubren AC-15/16/17, actor, contrato, persistencia y UI. No se ejecutaron pruebas para esta ficha. |
| UUID, auditoría y baja | Definir PK/FK UUID, actor y revisión de entidades persistentes; preservar evidencia e historial y evaluar baja lógica o eventos append-only por entidad. |
| Migración y recuperación | Contrastar esquema real y aprobar estrategia de migración y restauración de datos y archivos antes de uso compartido. |
| Bloqueos | DEV-11, política de evidencia/archivos, contrato, responsabilidades y permisos; T124–T131 permanecen abiertas. |

### Ficha DEV-13: notificaciones y preferencias (T183)

| Campo | Estado y evidencia |
|---|---|
| Fuentes y aceptación | Documento maestro, §§3, 7, 13 y política de eventos: publicar tras commit, deduplicar por usuario/evento/canal y registrar estados acreditables. Una falla de correo o Flux no revierte una reserva confirmada. |
| Responsables | CF integraciones, operación y seguridad deben asignar responsables de proveedores, reglas, escalamiento, plantillas y destinatarios. |
| Implementación observada | `starterkit/src/app/pages/operacion/operacion.routes.ts` y `flujo-operativo/` incluyen superficies de demostración. `starterkit/src/app/pages/perfil/preferencias.service.ts` consume `GET/PUT /api/v1/me/preferences`, implementado por `bkp-root-services/src/main/java/ec/com/smx/bkp/controller/preferences/PreferencesController.java` y `PreferencesService.java`. Estas preferencias no demuestran envío o entrega de notificaciones. |
| Entidades y contratos | No se identificó en los fuentes principales revisados un dominio específico de bandeja de salida o proveedor Flux/correo. Se requieren contrato de evento, idempotencia, estados, canal, destinatario y reintentos; las rutas de alertas del maestro son orientativas. |
| Archivos candidatos | T132–T139 señalan `bkp-root-core/src/main/java/ec/com/smx/bkp/notification/`, DTO en `bkp-root-vo`, REST en `bkp-root-services` y `starterkit/src/app/pages/operacion/`; validar dominio y fronteras. |
| Permisos y pruebas | El servidor debe filtrar destinatarios por alcance y evitar estados de entrega o lectura no confirmados. T132–T139 cubren deduplicación, falla posterior al commit, permisos y contratos; no se ejecutaron pruebas para esta ficha. |
| UUID, auditoría y baja | Definir UUID, actor, trazabilidad de evento e intentos y tratamiento append-only de historial; evaluar baja lógica solo para configuración mutable, según política aprobada. |
| Migración y recuperación | Contrastar esquema y acordar migración, recuperación de bandeja y retención antes de un ambiente compartido. |
| Bloqueos | DEV-02/11, P-11, contratos Flux/correo, reglas críticas, plantillas, permisos y ambientes. T132–T139 permanecen abiertas. |

### Ficha DEV-14: referencias financieras (T184)

| Campo | Estado y evidencia |
|---|---|
| Fuente y criterio | Documento maestro, §8 y §13 DEV-14; AC-18 y P-14. Actor financiero autorizado adjunta una factura o finaliza una campaña: la aserción es que ninguna de estas acciones infiere pago ni cambia por sí sola la condición financiera. |
| Responsables | CF Finanzas y seguridad deben asignar responsables de referencias, autorización y alcance de pagos. |
| Rutas y entidades observadas | `starterkit/src/app/pages/campanas/campanas.component.ts` y `.html` contienen estado y vista previa de factura de demostración. No se identificó dominio Java específico de referencias financieras en los fuentes principales revisados; las rutas orientativas del maestro no son contrato aprobado. |
| Archivos candidatos y contrato | T140–T147: `bkp-root-core/src/main/java/ec/com/smx/bkp/finance/`, DTO en `bkp-root-vo`, REST en `bkp-root-services` y consumidor en `starterkit/src/app/pages/campanas/`. Definir fuente, referencia, estado, versión, errores y responsabilidades antes de implementar. |
| Permisos y pruebas | La capacidad financiera y su alcance requieren aprobación explícita; no se deducen del rol de operación. T140 cubre AC-18; T141–T147 cubren actor, concurrencia, contrato y prueba integrada. No se ejecutaron pruebas para esta ficha. |
| UUID, auditoría y baja | Las referencias persistentes deben evaluar PK/FK UUID, actor, revisión, historial y baja lógica; una referencia no constituye por sí sola confirmación de pago. |
| Migración y bloqueos | Contrastar esquema y acordar migración/recuperación compartidas. DEV-10, política financiera P-14, permisos, contrato y entorno siguen pendientes; T140–T147 permanecen abiertas. |

### Ficha DEV-15: reportes y exportación (T185)

| Campo | Estado y evidencia |
|---|---|
| Fuente y criterios | Documento maestro, §10 y §13 DEV-15; AC-20/21/23/24 y P-13. Actor limitado que consulta, agrega o exporta no recibe datos ajenos; una exportación multipágina conserva filtros/corte y evita doble conteo; denominador cero no fabrica un porcentaje. |
| Responsables | CF gerencia, finanzas y datos deben asignar responsables de fuentes, elegibilidad, fórmulas, corte y alcance. |
| Rutas y estado | `/reportes` apunta a `starterkit/src/app/pages/reportes/reportes.component.ts` y `.html`. La vista contiene ejemplos en modo simulado; no se identificó servicio Java de agregación o exportación específico en los fuentes principales revisados. |
| Entidades y contrato | No se fija API real: filtros, unidades homogéneas, imputación, fuente, corte, orden y exportación requieren contrato. T148–T155 proponen backend en `bkp-root-core/src/main/java/ec/com/smx/bkp/reporting/`, DTO/REST y consumidor frontend; validar propiedad y límites. |
| Permisos y pruebas | Alcance antes de filtros, conteos y agregaciones; probar resultados fuera de alcance, exportación completa, paquetes, cero y unidades por T148–T155. La presencia de `starterkit/src/app/pages/reportes/reportes.component.spec.ts` no acredita integración. No se ejecutaron pruebas aquí. |
| UUID, auditoría y baja | Una consulta efímera no requiere baja; si hay exportación o corte persistido definir UUID, actor, historial y retención según política aprobada. |
| Migración y bloqueos | Si se persisten cortes o trabajos, contrastar esquema y aprobar migración/recuperación. DEV-10/12/14, P-13, permisos, datos y fuentes aprobados están pendientes; T148–T155 siguen abiertas. |

### Ficha DEV-16: asistencia de búsqueda y analítica (T186)

| Campo | Estado y evidencia |
|---|---|
| Fuente y criterios | Documento maestro, §10 y §13 DEV-16; AC-20 y P-16. Actor autorizado revisa filtros interpretados antes de consultar; las cifras son reproducibles y se identifica fuente, método y límites. Si el proveedor falla, el flujo manual continúa. |
| Responsables | CF datos, seguridad y arquitectura deben asignar responsable, proveedor/región, coste, datos autorizados y retención. |
| Rutas y estado | `/buscador` usa `starterkit/src/app/pages/buscador/buscador.component.ts` y `.html`; el modo simulado contiene ejemplos y el servicio de IA no está conectado. No se identificó adaptador IA específico en los fuentes principales Java revisados. |
| Contrato y archivos candidatos | Definir peticiones, filtros revisables, fuentes, confidencialidad, errores, límites y degradación. T156–T163 apuntan a `bkp-root-core/src/main/java/ec/com/smx/bkp/integration/`, DTO/REST y `starterkit/src/app/pages/buscador/`; no se aprueba proveedor ni endpoint desde esta ficha. |
| Permisos y pruebas | Aplicar el mismo alcance antes de proporcionar contexto a IA; probar exclusión de datos ajenos, límites y caída sin bloquear flujo manual en T156–T163. No se ejecutaron pruebas aquí. |
| UUID, auditoría y baja | Una consulta efímera no crea entidad ni exige baja; para historiales persistidos definir UUID, actor, retención y auditoría sin registrar datos sensibles innecesarios. |
| Migración y bloqueos | Persistencia futura requiere contraste de esquema y recuperación aprobada. DEV-08/15 y P-16, permisos, proveedor, datos, contrato y ambiente siguen pendientes; T156–T163 permanecen abiertas. |

### Ficha DEV-17: aceptación y recuperación (T187)

| Campo | Estado y evidencia |
|---|---|
| Fuente y criterios | Documento maestro, §13–14 DEV-17 y P-15/P-17/P-18. Actores internos de dos alcances recorren el sistema integrado; operaciones no filtran datos ajenos, concurrencia no sobrevende y recuperación se demuestra con datos y objetivos aprobados. |
| Responsables | CF producto, seguridad, operaciones, infraestructura y dirección deben asignar responsables de aceptación, ambientes, recuperación y salida. |
| Implementación y archivos | La evidencia local se centraliza en `specs/002-frontend-booking/quickstart.md`; las entradas existentes no prueban aceptación integrada ni salida. Las rutas y capacidades definitivas son las de las entregas realmente incluidas. |
| Contratos y permisos | Requiere contratos versionados, cuentas y alcances aprobados, accesos a Keycloak y servicios CF, configuración y datos de prueba; no se fija SLA, RPO o RTO sin aprobación. |
| Pruebas y criterios | T164 exige aceptación integrada, seguridad de dos alcances, contrato real, concurrencia PostgreSQL, carga y restauración según objetivos aprobados. Las fichas o builds locales no constituyen evidencia de esas pruebas; no se ejecutaron en esta intervención. |
| UUID, auditoría y baja | No crea entidad de negocio por sí; verificar controles aplicables de las entregas incluidas y trazabilidad de la evidencia, evitando credenciales y datos reales. |
| Migración y bloqueos | Requiere estrategia y restauración aprobadas, ambientes, objetivos, responsables y entregas integradas. T164 y las tareas de infraestructura y migración siguen abiertas; no se autoriza salida a producción. |

### Estado de regresión local (10-12-2026)

Frontend: 83 pruebas y build aprobados. Backend: build aprobado; cliente, núcleo, servicios y VO superan PMD con la configuración actual y sus advertencias. La evidencia local no valida contratos, permisos o servicios externos de CF; ver quickstart para detalle y pendientes.

**Avance de persistencia de medios:** `IMediaRepository` y `MediaRepository` incorporan una consulta paginada interna para medios activos filtrados por canal, empresa y pa?s. El consumidor debe comprobar la capacidad antes de consultarlos; el repositorio no constituye una autorizaci?n ni una API p?blica. Su ejecuci?n contra PostgreSQL y las reglas comerciales, la creaci?n, la interfaz y los contratos de medios siguen pendientes. T062?T066 permanecen abiertas.

**Consulta local provisional de medios:** `GET /api/v1/media` recibe `channelId`, `enterpriseId`, `countryId` y paginaci?n; requiere `MEDIA_READ` en la empresa. En modo de permisos simulados local se concede solo al sujeto y empresa configurados. La pantalla real de canales incorpora una consulta de medios; siguen pendientes las pruebas de contrato y la validación integrada; T062?T066 contin?an pendientes.

**Frontend de medios:** `/inventario/medios` reutiliza la selecci?n autorizada de empresa y canal para consultar medios con el endpoint provisional. Exige `CHANNEL_READ` para descubrir el canal y `MEDIA_READ` para consultar medios. Permite crear medios con el contrato provisional; queda pendiente la verificaci?n integrada de acceso y datos.

**Registro provisional de medios:** `POST /api/v1/media` requiere `MEDIA_CREATE` y recibe canal, empresa, pais, codigo, nombre, alcance, modelo y contextos. Guarda medio y contextos en la misma transaccion y comprueba referencias activas. El formulario Angular lo consume; los valores y el contrato siguen pendientes de validacion de negocio e integracion. No existe idempotencia ni regla acordada de unicidad de codigo. T062-T066 siguen abiertas.

Tras bloquear las referencias, la creación de medios verifica nuevamente el enlace del canal a la empresa; la creación de variantes también verifica los enlaces medio–canal y canal–empresa. La validación concurrente y de integración sigue pendiente.

Cuando no se confirma la creación de un medio o una variante, la interfaz conserva el alcance, solicita actualizar la lista y pide revisar todas sus páginas antes de reconocer la revisión y permitir otro intento. La confirmación de revisión es manual; estas operaciones aún no disponen de idempotencia y el usuario debe evitar un registro duplicado.

**Contextos de medios:** las respuestas locales de consulta y registro incluyen `contexts` con los tipos de contexto activos. La consulta obtiene la pagina autorizada y agrupa sus contextos en una consulta adicional; el frontend exige el campo y lo muestra en el listado. Para usar el frontend actualizado debe levantarse el backend actualizado. La validacion en ejecucion y el contrato definitivo siguen pendientes.

**Variantes de medio:** consulta local provisional `GET /api/v1/media/{mediaId}/variants`, con canal, empresa y pais, paginada y protegida por `VARIANT_READ`. La pantalla de medios presenta la lista; la creacion, reglas, contrato definitivo y validacion integrada siguen pendientes. T062-T066 permanecen abiertas.

**Registro provisional de variante:** `POST /api/v1/media/{mediaId}/variants` exige `VARIANT_CREATE`, audita el registro, valida referencias activas y comprueba que una unidad opcional pertenezca a la empresa. El contrato acepta medidas positivas opcionales; la pantalla permite tambien seleccionar unidad e ingresar medidas decimales opcionales. La escritura, las reglas y la integracion completa requieren validacion; no existe unicidad de codigo ni idempotencia acordada. T062-T066 permanecen abiertas.

**Unidad y medidas de variante:** Angular obtiene unidades paginadas mediante `GET /api/v1/units` con `UNIT_READ` para la empresa. En el registro envia UUID opcional y medidas decimales como texto para conservar su precision. La interoperabilidad del contrato y las validaciones completas estan pendientes de verificacion integrada.

**Datos de variante en el listado:** la respuesta provisional agrega `unitName`, `widthMmExact` y `heightMmExact`; las medidas exactas son textos decimales para su visualizacion y se conservan los campos numericos existentes. El backend omite la referencia de unidad si pertenece a otra empresa o si el usuario no tiene `UNIT_READ` en la empresa. Angular requiere los nuevos campos; deben actualizarse frontend y backend juntos. La consulta y los datos historicos requieren verificacion integrada.

**Modelo inicial de activos:** `AssetEntity` representa identidad de activo y referencia obligatoria a variante; `AssetRepository` ofrece consulta interna paginada por variante, empresa y pais. El repositorio no autoriza por si mismo; la consulta se expone mediante un servicio y endpoint provisionales con verificacion de capacidad. El mapeo es provisional: ubicacion, vigencias, reglas de propiedad y movilidad, migracion y contrato aun deben definirse. La tabla no se ha incorporado al filtro local de esquema ni al inicializador y no se ha ejecutado DDL. T062-T066 permanecen abiertas.

**Consulta provisional de activos:** `GET /api/v1/assets` exige `ASSET_READ` en la empresa y devuelve identidades paginadas por variante y pais. `/inventario/activos` ofrece navegacion jerarquica de solo lectura. La tabla sigue fuera del filtro local y del inicializador, y no hay validacion integrada ni reglas de contexto o disponibilidad. Existe un registro inicial provisional de identidad de activos. T062-T066 permanecen abiertas.

**Registro inicial de activos:** `POST /api/v1/assets` exige `ASSET_CREATE`, valida alcance y referencias activas, y acepta unicamente medios de modelo `ACTIVO` o `HIBRIDO`. Guarda codigo, propiedad, movilidad y condicion; contexto de vigencia y disponibilidad no estan implementados. Es un contrato provisional sin idempotencia ni unicidad acordadas y no se ha validado en ejecucion. La tabla sigue fuera del filtro local y el inicializador. T062-T066 permanecen abiertas.

**Historial de contextos en preparacion:** `InventoryContextEntity` y `AssetContextEntity` modelan contextos y asignaciones historicas. `IAssetContextRepository` y `AssetContextRepository` ofrecen una consulta interna paginada por activo, empresa y pais, que excluye contextos sin organizacion verificable o con referencias de empresa incompatibles. El servicio que la utilice debe autorizar la capacidad correspondiente. No se ha aplicado DDL ni validado la consulta contra PostgreSQL. T062-T066 continuan abiertas.

**Decision de vigencia del activo:** por indicacion del usuario, las fechas inicial y final de una asignacion de activo a contexto son obligatorias y se incluyen ambas. Dos asignaciones con un dia compartido se solapan. `AssetContextDateRange` expresa esta regla y la propuesta de esquema exige fechas y orden validos; la persistencia de asignaciones y la validacion transaccional ante concurrencia siguen pendientes. Esta decision no define las fechas de otros procesos.

**Preparacion del control de conflictos:** `AssetContextConflictGuard` bloquea el activo dentro de una transaccion `READ COMMITTED` y consulta asignaciones activas con limites inclusivos; registros existentes sin fechas completas o con fechas invertidas impiden continuar de forma conservadora. El escritor provisional lo utiliza. Para asegurar concurrencia todos los escritores deben coordinarse con el mismo bloqueo o existir una restriccion equivalente en base de datos; se requiere validar el comportamiento con PostgreSQL.

**Registro provisional de asignaciones:** `POST /api/v1/assets/{assetId}/contexts` se prepara para `CONSOLA` con `ASSET_CREATE`, fechas obligatorias inclusivas, comprobacion de alcance, tipos admitidos por el medio, auditoria y control transaccional de conflictos. Requiere `bkp.inventory.asset-context-write-enabled=true` y Keycloak local; permanece desactivado por defecto. Angular incorpora un formulario con seleccion de contexto, fechas y motivo, protegido por `asignacionContextosActivo` y `historialContextosActivo`, ambos desactivados por defecto. La solicitud incluye `requestKey`: el backend devuelve la asignacion existente si coinciden activo, actor y contenido, y rechaza la reutilizacion con datos distintos. Antes del envío, el formulario guarda la solicitud por usuario y activo en `sessionStorage`; tras navegar o recargar la misma pestaña permite recuperar y reintentar los mismos datos y clave. Si no puede guardar, recuperar o limpiar la solicitud, bloquea nuevos envíos. Cerrar la pestaña o borrar su almacenamiento impide esa recuperación; el historial sigue siendo necesario para investigar resultados inciertos. El esquema propuesto incorpora una restriccion unica para la clave y el activo, pero no ha sido aplicado. Persisten pendientes la validacion integrada, los controles de baja y actualizacion de dependencias y la restriccion PostgreSQL contra solapamientos; no habilitar la escritura hasta resolverlos.

Al crear una asignación, la relación que habilita el tipo de contexto se bloquea y se comprueba nuevamente antes de guardar. En un reintento con la misma clave, se valida el alcance actual y el estado de las referencias antes de devolver el resultado; el nombre y código del contexto corresponden a sus datos actuales. Un rechazo del reintento no confirma por sí solo el resultado de la solicitud anterior. Este control transaccional no sustituye los controles pendientes de modificación o baja de dependencias.

La consulta local provisional `POST /api/v1/assets/{assetId}/contexts/confirmations` permite comprobar una solicitud de asignación incierta sin crear otra. Exige el mismo actor con `ASSET_CREATE`, empresa y país actuales, activo, clave, contexto, fechas y motivo. Devuelve `204` cuando encuentra una coincidencia única, incluso si la asignación fue desactivada después; una respuesta diferente no demuestra que la solicitud no se haya procesado. Angular conserva la solicitud hasta recibir la confirmación y limpiar el almacenamiento; luego indica consultar el historial para conocer el estado actual. Requiere las mismas opciones de activación de la escritura y continúa pendiente de validación integrada con PostgreSQL y Keycloak.

Cuando una asignación queda sin confirmar, el formulario conserva la clave mientras permanece abierto y evita que la paginación de activos o la creación de otro activo lo cierren accidentalmente. Se puede consultar el historial y reintentar, o cerrar expresamente el formulario para revisar el historial; cerrar, recargar o abandonar la pantalla pierde la clave. Antes de crear otra asignación, revisar todas las páginas del historial.

Mientras el formulario conserve una asignación sin confirmar, también se bloquea el cambio de empresa, canal, medio o variante. El bloqueo se libera al confirmar la operación o al cerrar expresamente el formulario para revisar el historial. La revisión sigue siendo manual y abandonar o recargar la página pierde la clave.

El historial permite actualizarse desde la primera página para consultar cambios posteriores a su apertura. Esa actualización no garantiza una instantánea estable entre páginas ni reemplaza la revisión de todas ellas.

Al cerrar una asignación incierta para revisión, la pantalla conserva el activo, actualiza la primera página del historial y bloquea nuevas asignaciones y cambios de alcance hasta que se hayan consultado correctamente todas las páginas y el usuario confirme la revisión. Un cambio del número total de páginas o de registros, o una actualización explícita, reinicia el seguimiento. Esto no garantiza que el usuario haya revisado su contenido ni una instantánea estable; recargar o salir sigue perdiendo la clave de reintento.

Al cerrar una creación de contexto sin confirmar, el catálogo conserva empresa y sucursal, elimina el filtro de tipo y vuelve a consultar la primera página. Antes de habilitar otro registro o cambiar el alcance, exige consultar correctamente todas las páginas y una confirmación manual de revisión. Si cambia el número total de páginas o de registros, el seguimiento comienza de nuevo. La consulta de páginas no demuestra que se haya encontrado el resultado ni garantiza una instantánea estable.

El interceptor del frontend incluye las rutas locales de lectura de sucursales autorizadas y contextos, y de lectura y registro del historial de un activo identificado por UUID. El token solo se agrega para los métodos y direcciones exactos construidos desde la API configurada. La comprobación integrada con Keycloak y la aprobación de la lista definitiva de API siguen pendientes; T034 y T037 permanecen abiertas.

**Creación provisional de contextos:** se preparó `POST /api/v1/assets/contexts` para `CONSOLA`, bajo `bkp.inventory.context-create-enabled=false` por defecto y Keycloak local. Requiere la capacidad provisional `CONTEXT_CREATE`, empresa, país, sucursal, código, nombre y tipo (`LOCAL`, `EMPLAZAMIENTO` o `PLATAFORMA`); las fechas son opcionales y, si se indican ambas, el fin debe ser igual o posterior al inicio. El backend verifica y bloquea las referencias organizacionales activas y registra auditoría. La capacidad también está incluida en la autorización simulada local ya configurada para un usuario y una empresa. El frontend incorpora un formulario provisional tras seleccionar una sucursal, protegido por `creacionContextosActivo=false` y por la opción de consulta de contextos. La solicitud incorpora una clave UUID para reintentos por sucursal y actor; el formulario la conserva mientras permanece abierto. La restricción de unicidad de esa clave está solo en el esquema propuesto y no aplicado. La operación no tiene unicidad de código ni detalles de ubicación o plataforma; tampoco se han validado sus reglas ni su persistencia. La tabla propuesta y los controles de baja de dependencias siguen pendientes, por lo que la opción debe permanecer deshabilitada. T062–T066 siguen abiertas.

El diagnóstico de solo lectura `BACK/docs/migrations/preflight_activos_contextos.sql` incluye las columnas de claves de reintento y detecta índices únicos inmediatos compatibles para las dos operaciones. La presencia del índice por sí sola no valida migración, concurrencia ni reglas; el diagnóstico no se ha ejecutado sobre `booking3` en este avance.

El preflight incluye la tabla y las columnas de tipos admitidos por medio. Tras confirmar que las tablas y columnas necesarias existen, `BACK/docs/migrations/diagnostico_compatibilidad_contextos.sql` permite revisar tipos activos no admitidos, duplicados y asignaciones activas sin relación medio/tipo; no detecta referencias huérfanas. Ambos archivos son de solo lectura y no se han ejecutado en este avance.

La consulta del historial comprueba primero la capacidad de lectura y que el activo pertenezca a la empresa y país solicitados. Un activo inexistente o fuera de ese alcance devuelve `404`; un activo dentro del alcance sin registros devuelve una página vacía. El contenido histórico sigue filtrado por el alcance actual de cada contexto.

La interfaz sitúa el catálogo de contextos al nivel de la empresa seleccionada, sin requerir la selección previa de canal, medio o variante. La consulta conserva la opción `historialContextosActivo`; el formulario requiere además `creacionContextosActivo`. La vista de contextos consulta las empresas mediante `ASSET_READ`, que también exige el backend para consultar contextos. La capacidad provisional de creación `CONTEXT_CREATE` se comprueba por separado al guardar; la matriz definitiva sigue pendiente de validación.

La creación provisional de contextos exige que la conexión use aislamiento `READ COMMITTED`: tras obtener el bloqueo de la sucursal, la consulta de la clave debe poder observar una transacción anterior confirmada. Otro nivel produce un error y no registra el contexto. La restricción única en PostgreSQL sigue siendo necesaria y debe validarse con concurrencia real antes de habilitar la operación.

La configuración `bkp.inventory.context-schema-enabled` está desactivada por defecto. Cuando se habilita para un esquema de contextos instalado, la baja de una sucursal o formato comprueba sus contextos activos; la creación de contextos y la asignación de activos requieren esta protección y fallan al iniciar si no está habilitada. Una vez instalado el esquema y creados datos, mantener la protección habilitada aunque se desactiven las escrituras. Faltan la validación integrada y los controles sobre bajas y cambios de las demás dependencias; esta opción no acredita por sí sola que el esquema sea compatible.

El guardián de dependencias también puede comprobar asignaciones activas de un activo o contexto cuando la protección de esquema está habilitada; si no lo está, rechaza esa comprobación. Asimismo, considera los tipos de contexto activos como dependientes de un medio. Estas comprobaciones son infraestructura para futuros casos de baja: no añaden endpoints de baja y necesitan validación integrada y de concurrencia antes de habilitarlos.

El guardián prepara además una consulta para detectar asignaciones activas del medio y tipo de contexto antes de una futura baja de la relación medio-tipo. Requiere la protección de esquema y `READ COMMITTED`; el futuro caso de uso debe bloquear la relación en la misma transacción. Si el tipo está ausente, la comprobación trata conservadoramente las asignaciones del medio como dependientes. No se ha ejecutado la consulta ni validado la concurrencia en PostgreSQL.

Para comprobar dependencias de un activo, contexto o relación medio-tipo, el guardián exige que el registro esté gestionado y tenga bloqueo pesimista de escritura en la transacción, además de la protección de esquema y `READ COMMITTED`. La pantalla de asignación presenta el HTTP 409 como conflicto que requiere revisar los datos y el historial; ese código puede tener varias causas y no identifica por sí solo un solapamiento.

Al actualizar una empresa, cambiar su país requiere que no tenga dependientes activos; al actualizar un formato, cambiar su empresa exige lo mismo. Ambas operaciones bloquean el registro y verifican su revisión antes de comprobar dependencias. La comprobación de contextos vinculados al formato depende de `context-schema-enabled`; estas reglas aún requieren validación integrada y de concurrencia.

Las actualizaciones y bajas de empresa y formato, y la baja de sucursal, solicitan aislamiento `READ COMMITTED` al iniciar sus transacciones. Antes de comprobar dependencias para una baja o cambio de alcance, se verifica el aislamiento efectivo de la conexión; si una transacción exterior usa otro nivel, la operación falla sin aplicar el cambio. La validación concurrente en PostgreSQL sigue pendiente.

El mismo criterio se aplica a las bajas de país, región, ciudad, usuario, rol y unidad; también a la actualización de rol y al cambio de indivisibilidad de una unidad cuando se comprueban dependientes. Estos controles requieren que los procesos que crean dependencias respeten el bloqueo del registro padre, y siguen pendientes de validación concurrente integrada.

El cambio de país de una región y el cambio de país o región de una ciudad también bloquean el registro, comprueban su versión y rechazan el cambio si existen dependientes activos. Se requiere `READ COMMITTED` para la comprobación y continúa pendiente la validación concurrente en PostgreSQL.

**Consulta optativa de historial:** se incorpora `GET /api/v1/assets/{assetId}/contexts` para el perfil `CONSOLA`, protegido por Keycloak y `ASSET_READ`. El endpoint permanece deshabilitado por defecto y requiere tanto `bkp.catalog.local-keycloak-enabled=true` como `bkp.inventory.asset-context-history-enabled=true`. Angular incorpora una vista de lectura y el adaptador `historialActivo`, protegidos por la opcion `historialContextosActivo`, desactivada por defecto. Activar solo tras preparar y contrastar las tablas de activo, contexto y asignacion; la consulta y la autorizacion no se han validado en ejecucion. No representa disponibilidad ni permite crear asignaciones. T062-T066 permanecen abiertas.

**Catalogo provisional de contextos:** `GET /api/v1/assets/contexts` comparte el mismo control optativo y exige `ASSET_READ`. Filtra por empresa y pais en las relaciones de sucursal y formato; la respuesta incluye fechas sin interpretar vigencia. Angular dispone del metodo `contextosInventario` y una vista paginada de lectura en activos, controlada por `historialContextosActivo`. La consulta y el contrato no se han validado contra PostgreSQL; no habilitan la creacion de contextos ni asignaciones.

Los servicios opcionales de creación de contextos y asignación de activos solicitan
`READ COMMITTED` y verifican el aislamiento efectivo antes de aplicar sus controles.
Si participan en una transacción exterior con otro aislamiento, rechazan la operación.
La validación concurrente en PostgreSQL sigue pendiente.

El catalogo de contextos activos tambien exige que las referencias organizacionales presentes y sus paises esten activos. La vista muestra las fechas sin decidir si estan vigentes; el historial conserva su consulta separada. El filtro requiere validacion en ejecucion.

La consulta de catalogo admite el parametro opcional `type` con `LOCAL`, `EMPLAZAMIENTO` o `PLATAFORMA`. La interfaz reinicia la paginacion al cambiar el tipo y el adaptador comprueba el alcance y el tipo devuelto. Las consultas sin `type` conservan el comportamiento anterior; esta ampliacion permanece pendiente de validacion en ejecucion.

El catalogo incluye `subsidiaryId`, `subsidiaryName`, `formatId` y `formatName` cuando las relaciones existen; el frontend muestra ambos nombres y exige pares consistentes. Para habilitarlo debe desplegarse el backend actualizado junto con el frontend, ademas de preparar el esquema. La respuesta y las relaciones siguen pendientes de validacion integrada.

El catalogo permite consultar sucursales autorizadas mediante `/api/v1/me/subsidiaries` y `ASSET_READ`. En la demostracion local, el servicio devuelve sucursales activas solo para el sujeto autenticado, el acceso local y la empresa configurados; otras capacidades se delegan a la autorizacion persistida. La consulta no crea ni asigna contextos y permanece pendiente de validacion integrada.

El catalogo admite ademas `subsidiaryId` opcional. Se filtra por la sucursal directa del contexto o la sucursal de su formato; el DTO incluye `effectiveSubsidiaryId` para comprobar el resultado en Angular. La interfaz permite seleccionar una sucursal autorizada y quitar el filtro. El contrato ampliado requiere actualizar ambos proyectos y validar las consultas contra PostgreSQL antes de habilitarlo.

**Diagnostico de esquema:** `BACK/docs/migrations/preflight_activos_contextos.sql` inventaria las tablas del alcance, compara columnas y tipos provisionales, y muestra restricciones, claves foraneas entrantes e indices existentes en `public`. Es de solo lectura; sus resultados requieren revision y no demuestran que el esquema, la seguridad o la concurrencia sean correctos. No se ha ejecutado sobre `booking3`.

**Propuesta de esquema:** `BACK/docs/migrations/propuesta_activos_contextos.sql` prepara DDL transaccional para las tres tablas si aun no existen, con UUID, auditoria, referencias e indices. No se ha aplicado ni valida esquemas existentes; su uso requiere revisar el diagnostico, respaldo y politica de migracion. No contiene restricciones de solapamiento ni sustituye los controles de baja de dependientes y autorizacion; la escritura de contextos no debe habilitarse hasta completarlos.

**Propuesta de concurrencia para vigencias:** `BACK/docs/migrations/propuesta_restriccion_vigencia_activo.sql` prepara una restriccion PostgreSQL de exclusion para evitar rangos inclusivos solapados entre asignaciones activas del mismo activo. Requiere fechas obligatorias, `btree_gist`, revision de datos y privilegios; no se ha ejecutado ni validado contra PostgreSQL. Complementa el bloqueo Java y no reemplaza autorizacion, auditoria ni validacion de referencias.

`BACK/docs/migrations/diagnostico_vigencias_activo.sql` identifica fechas invalidas y pares activos solapados sin modificar datos; requiere una tabla existente y compatible con los nombres del preflight. No se ha ejecutado.

**Rangos temporales de campana:** el borrador de Angular comprueba fechas validas y que el fin no sea anterior al inicio. No aplica una regla provisional de solapamiento: los limites de los intervalos siguen pendientes segun el documento maestro. La seleccion es temporal y no reserva capacidad. T045 permanece abierta.


### Sesi?n y solicitudes de inventario

Si la sesión no está disponible o no se puede renovar antes del envío, el frontend informa que la solicitud no se envió. Un fallo o cambio de sesión posterior al envío no confirma el resultado de una escritura; se conserva la recuperación existente para operaciones inciertas. La validación integrada con los servicios reales permanece pendiente.


### Alta provisional de unidades desde inventario

En la pantalla de variantes se puede registrar una unidad para la empresa seleccionada mediante `POST /api/v1/units`, con `enterpriseId`, `code`, `name` e `indivisible`. El backend existente exige la capacidad `UNIT_CREATE`; la consulta y revisión de unidades requieren acceso de lectura. El frontend comprueba que la respuesta corresponda a los datos enviados. Si el resultado del envío no se puede confirmar, solicita actualizar y revisar todas las páginas antes de permitir un nuevo intento. Esta integración sigue sujeta a la disponibilidad del esquema y de los permisos provisionales en el entorno.

La consulta de unidades presenta si cada unidad es divisible o indivisible según el campo booleano `indivisible` del contrato. Una respuesta sin ese campo válido se trata como error de contrato.

La pantalla de variantes permite editar una unidad seleccionada mediante `PUT /api/v1/units/{id}`. Envía la versión leída junto con código, nombre e indicador de divisibilidad; el backend aplica `UNIT_UPDATE`, alcance de empresa y validación de versión y dependencias. Ante conflicto debe actualizarse la lista antes de volver a editar; ante resultado incierto se requiere revisión manual. Integración provisional pendiente de validación con servicios y esquema reales.

La pantalla permite solicitar la baja lógica de una unidad seleccionada mediante `DELETE /api/v1/units/{id}?version=...`, previa confirmación. El backend existente requiere `UNIT_DEACTIVATE`, valida alcance y versión, y rechaza dependencias activas. Si no se confirma la respuesta, la interfaz solicita revisar el listado antes de reintentar. La validación de extremo a extremo queda pendiente.

Para las escrituras de unidades con resultado incierto, la interfaz conserva por separado la operación y la identidad enviada. La revisión de una desactivación no modifica el formulario de creación; después de revisar se vuelve a seleccionar la unidad antes de editarla o desactivarla.

Ante un `409` al actualizar una unidad, el formulario conserva el borrador, bloquea el reenvío de la versión anterior y solicita de nuevo el listado antes de seleccionar la unidad para otra edición. La respuesta puede indicar conflicto de versión, código o dependencias; la validación final corresponde al backend.

Desde la empresa seleccionada en canales o medios se puede consultar y crear unidades sin seleccionar un canal o medio. La consulta usa `UNIT_READ` y la creación `UNIT_CREATE`; el selector actual de empresas sigue limitado por `CHANNEL_READ`. Las operaciones y recuperación ante resultado incierto requieren servicios y esquema disponibles.

La vista de unidades por empresa permite buscar por código o nombre y conserva el filtro al cambiar de página. Al revisar un registro no confirmado, limpia el filtro y exige consultar todas las páginas para evitar una revisión parcial.

La administración de unidades por empresa permite editar o solicitar baja lógica desde el listado, con la versión del registro y confirmación explícita de baja. Se reutilizan los endpoints y permisos provisionales de unidad; ante resultado incierto se revisa el listado sin filtros antes de continuar. La ejecución integrada con base de datos y autorización permanece pendiente.

La ruta `/inventario/unidades` consulta empresas con `GET /api/v1/me/enterprises?capability=UNIT_READ`, sin depender de `CHANNEL_READ`. Solo utiliza el servicio real en modo real; en modo simulado muestra el estado no disponible. El backend sigue autorizando cada operación de unidad por capacidad y empresa. Pendiente validar con identidades y permisos reales.

El menú Inventario incluye acceso directo a `/inventario/unidades`. La ruta usa el selector de empresas autorizado por `UNIT_READ`; en modo simulado informa que la administración real no está disponible. T023 permanece abierta hasta completar su dependencia y verificación de navegación.

En el catálogo de unidades por empresa, un conflicto `409` al editar conserva el borrador y bloquea su envío con la versión anterior. La lista se recarga; al volver a elegir la misma unidad, se conserva lo escrito y se usa la versión consultada para un nuevo intento explícito.


### Consulta provisional de borradores en frontend

En modo real, `CampanasRealesComponent` consulta y administra borradores, contactos y participantes mediante los endpoints provisionales descritos anteriormente. El interceptor adjunta el token exclusivamente a las rutas y métodos configurados; el backend determina permisos y alcance. La vista no integra el WS CF ni crea cotizaciones o reservas. La integración con Keycloak y PostgreSQL sigue pendiente de validación; T089 y T090 permanecen abiertas.

Las respuestas correctas de lectura de campañas, contactos y participantes incluyen `Cache-Control: no-store`, al igual que la consulta de usuarios elegibles. Esto indica a los clientes y cachés que no almacenen las respuestas; no garantiza una instantánea estable ni reemplaza el control de versión o autorización.
# Avance provisional: edición de canales

El perfil local `CONSOLA`, con `bkp.catalog.local-keycloak-enabled`, ofrece
`PUT /api/v1/channels/{id}` con `enterpriseId`, `countryId`, `version`, `code` y
`name`. El servicio exige la capacidad empresarial `CHANNEL_UPDATE`, comprueba
el alcance y la versión, y registra la modificación en auditoría. Ningún rol
recibe la nueva capacidad automáticamente. La configuración de demostración local,
cuando está habilitada explícitamente, la concede al usuario y empresa configurados.
La interfaz de canales permite editar
los campos y avisa ante conflictos o resultados de guardado inciertos.

Este contrato es provisional y no cierra DEV-04: faltan la matriz y el contrato
definitivos, pruebas e integración de extremo a extremo. La baja de canales
dispone ahora de una implementación provisional según se describe a continuación.

**Baja provisional de canales:** `DELETE /api/v1/channels/{id}` recibe empresa,
país y versión; exige `CHANNEL_DEACTIVATE` y registra la baja lógica en auditoría.
Con bloqueo transaccional del canal, rechaza medios o atributos activos. Los
servicios existentes que crean medios bloquean el canal antes de crear la referencia;
cualquier futura escritura de atributos deberá seguir el mismo protocolo. La
capacidad no se concede automáticamente a roles; el permiso simulado se limita al
usuario y empresa configurados cuando la demostración local está habilitada.
Angular solicita confirmación y exige revisar los resultados cuando el desenlace
sea incierto. La concurrencia, el contrato y la operación completa permanecen sin
validación integrada; T060 y T063–T066 continúan abiertas.

**Edición descriptiva provisional de medios:** `PUT /api/v1/media/{id}` exige
`MEDIA_UPDATE`, identificadores de empresa, país y canal, y la versión observada.
Actualiza código, nombre y alcance con auditoría; mantiene el modelo de inventario
y los contextos. La demostración local concederá la capacidad solo al usuario y
empresa configurados cuando se encuentre habilitada. Angular permite editar esos
campos y solicita revisar el listado cuando el resultado es incierto. No existe
una regla aprobada de unicidad de código. Las pruebas, el contrato definitivo y
la validación integrada siguen pendientes; T063–T066 permanecen abiertas.

**Edición descriptiva provisional de variantes:**
`PUT /api/v1/media/{mediaId}/variants/{variantId}` recibe empresa, país, canal,
versión, código y nombre y exige `VARIANT_UPDATE`. El servicio valida el alcance,
bloquea las referencias activas y audita el cambio; conserva unidad y medidas.
La demostración local habilitada explícitamente concede la capacidad al usuario y
empresa configurados. La interfaz permite editar y requiere revisar la lista si el
resultado es incierto. La unicidad de código, las pruebas, el contrato definitivo
y la validación integrada siguen pendientes; T063–T066 permanecen abiertas.

**Baja provisional de variantes:**
`DELETE /api/v1/media/{mediaId}/variants/{variantId}` exige empresa, país, canal,
versión y `VARIANT_DEACTIVATE`. Se rechaza si existen activos asociados activos;
la baja es lógica y auditable. La creación existente de activos bloquea la variante
antes de asociarla. Las futuras relaciones de capacidad, componentes de paquetes,
tarifas y otras referencias deberán incorporarse al control de dependencias antes
de habilitar sus escrituras. En demostración local el permiso se concede solo al
usuario y empresa configurados. La interfaz pide confirmación y exige revisar el
listado ante un resultado incierto. Quedan pendientes pruebas, concurrencia en
PostgreSQL, contrato definitivo y validación integrada; T060 y T063–T066 siguen abiertas.

**Corrección provisional del código de activo:** `PUT /api/v1/assets/{assetId}`
recibe empresa, país, variante, versión y código; exige `ASSET_UPDATE`, comprueba
la jerarquía activa y audita el cambio. Conserva propiedad, movilidad y condición,
sin modificar el historial de contextos. La demostración local habilitada de
forma explícita concede la capacidad solo al usuario y empresa configurados.
Angular permite corregir el código y solicita revisar la lista si el resultado es
incierto. La unicidad de código, las pruebas, el contrato definitivo y la validación
integrada siguen pendientes; T063–T066 permanecen abiertas.

**Fechas de auditoría de variantes y activos:** las respuestas provisionales de
ambos recursos incluyen `createdAt` y `updatedAt` como instantes UTC, cuando están
disponibles en la entidad. Los listados de Angular presentan esas fechas en la
zona horaria del navegador y toleran respuestas anteriores que omitan los campos.
La información indica las fechas del registro actual y no constituye un historial
de cambios. Las pruebas de contrato y la validación integrada siguen pendientes.

Los listados de canales y medios también muestran las fechas disponibles en
`audit.createdDate` y `audit.lastModifiedDate` en la zona horaria del navegador.
Cuando el objeto o alguna fecha no está disponible, se omite esa fecha. Se
reutiliza el contrato provisional existente; las pruebas y la validación integrada
siguen pendientes.

El adaptador de inventario rechaza una página cuya cantidad de elementos no
coincide con sus metadatos; la consulta puede reintentarse ante cambios
concurrentes. Esta comprobación no garantiza una instantánea estable entre
páginas ni reemplaza la validación integrada.
En los listados de canales, medios, variantes, activos y unidades, si la página solicitada
queda fuera del total actualizado, la interfaz vuelve a consultar la primera.
El mismo comportamiento se aplica a selectores de empresa, sucursal y contexto,
al selector de unidades y al historial de activos. Las revisiones de páginas
afectadas se reinician antes de acreditar nuevamente su consulta.
En los borradores de campaña y sus selectores de empresa y sucursal, una página
fuera del total también provoca la consulta de la primera; la revisión de
borradores vuelve a comenzar si estaba en curso.
Los listados de contactos, participantes y usuarios elegibles hacen lo mismo;
las revisiones de contactos y participantes se reinician cuando ocurre.
El adaptador de campañas rechaza páginas cuyo contenido no coincide con el total
y tamaño declarados. Una respuesta inconsistente requiere reintentar; esta
comprobación no asegura una instantánea estable entre páginas.

**Adición provisional de tipos de contexto a un medio:**
`POST /api/v1/media/{id}/contexts` recibe empresa, país, canal, versión y uno de
los tipos `LOCAL`, `EMPLAZAMIENTO` o `PLATAFORMA`. Exige `MEDIA_CONTEXT_ADD`,
bloquea el medio, rechaza versiones obsoletas o tipos activos duplicados y audita
el medio y la nueva relación. La demostración local concede la capacidad solo al
usuario y empresa configurados. Angular permite seleccionar un tipo no presente
y requiere revisar el listado ante un resultado incierto. La prevención de
duplicados depende del bloqueo seguido por los servicios participantes y de la
consulta bajo `READ COMMITTED`, aislamiento que el servicio exige; no se
ha incorporado una restricción de base de datos. Las reglas definitivas, pruebas
y validación integrada siguen pendientes; T060 y T063–T066 permanecen abiertas.

Antes de añadir un tipo, el servicio rechaza con conflicto las relaciones activas
históricas sin tipo, con tipo desconocido o con tipos duplicados. Así evita
guardar una adición cuya respuesta no pueda representar coherentemente el estado;
esos datos requieren revisión. El retiro aplica la misma comprobación antes de
contar los tipos que quedarían activos. El control no corrige registros existentes.
La respuesta incorpora `contextsNeedReview` para indicar tipos nulos, duplicados
o desconocidos; los valores nulos o en blanco se omiten de la lista. La pantalla advierte y
deshabilita los cambios de contexto cuando recibe el indicador o detecta valores
duplicados o desconocidos. Con un backend anterior que no envíe el indicador,
la interfaz no puede detectar tipos nulos; el backend debe comprobarlos al escribir.
Esta ampliación todavía requiere validación integrada del contrato.
La creación de una asignación también rechaza contextos del medio incompletos,
duplicados o desconocidos; la pantalla deshabilita la acción cuando detecta esa
situación. Los reintentos idempotentes conservan la consulta de una asignación
ya registrada tras comprobar el alcance actual.

**Retiro opcional de tipos de contexto:** se preparó
`DELETE /api/v1/media/{id}/contexts`, con parámetros de empresa, país, canal,
versión y tipo. Requiere `MEDIA_CONTEXT_REMOVE`, conserva al menos un tipo
activo, bloquea el medio y la relación, rechaza asignaciones activas y audita la
baja lógica. Para registrar el endpoint se requieren `CONSOLA`, Keycloak local y
`bkp.inventory.media-context-removal-enabled=true`; la comprobación de dependencias
requiere `bkp.inventory.context-schema-enabled=true`. La interfaz utiliza
`retiroContextoMedio=false` por defecto en ambos entornos. Mantener la opción
desactivada hasta verificar el esquema, la concurrencia y el contrato HTTP a través
de la infraestructura objetivo.
Las reglas definitivas y T060 y T063–T066 siguen pendientes.

**Baja de medios preparada y desactivada por defecto:** el endpoint local
`DELETE /api/v1/media/{id}` exige empresa, país, canal, versión y
`MEDIA_DEACTIVATE`. En una transacción bloquea el medio y sus tipos de contexto,
comprueba que no haya asignaciones activas ni variantes activas y desactiva de
forma lógica las relaciones y el medio con auditoría. El endpoint requiere perfil
`CONSOLA`, Keycloak local y `bkp.inventory.media-deactivation-enabled=true`; el
servicio exige también `bkp.inventory.context-schema-enabled=true`. La interfaz
requiere `desactivacionMedios=true`, desactivado en ambos entornos. Mantener esta
opción desactivada hasta verificar el esquema, las restricciones, la concurrencia
y las futuras dependencias de inventario; no se ha validado la operación integrada.
La demostración local concede el permiso solo al usuario y empresa configurados.
La búsqueda para la baja incluye relaciones históricas activas sin tipo; para
ellas se consideran dependientes todas las asignaciones activas del medio.
T060 y T063–T066 permanecen abiertas.

Los controladores opcionales de baja de medios y activos y de retiro de tipos
de contexto están incluidos en el manejador común de catálogo: los argumentos o
restricciones inválidos se mapean a 400 y los conflictos de integridad o versión
a 409, con detalles genéricos. Falta validar el comportamiento HTTP integrado.

**Baja de activos preparada y desactivada por defecto:** el endpoint local
`DELETE /api/v1/assets/{assetId}` se registra únicamente con el perfil `CONSOLA`,
`bkp.catalog.local-keycloak-enabled=true` y `bkp.inventory.asset-deactivation-enabled=true`.
Requiere `ASSET_DEACTIVATE`, empresa, país, variante y versión. La comprobación de
asignaciones requiere además `bkp.inventory.context-schema-enabled=true`; si no está
habilitada, el servicio rechaza la operación. Se bloquea el activo y se rechazan
asignaciones activas antes de registrar la baja lógica y su auditoría. El permiso
simulado corresponde exclusivamente al usuario y empresa de demostración local.
Angular incorpora la confirmación detrás de `desactivacionActivos=false` en ambos
entornos. Mantener las opciones desactivadas hasta contrastar el esquema y sus
restricciones, verificar concurrencia y ampliar el control para futuras referencias
de capacidad, paquetes, tarifas y campañas. La operación y su contrato siguen sin
validación integrada; T060 y T063–T066 permanecen abiertas.

**Conflictos de edición en inventario:** ante una respuesta `409` al editar un
canal, medio, variante o código de activo, la interfaz conserva el borrador y
actualiza la lista sin filtro. Para conservar el borrador y desbloquear el guardado
se debe volver a seleccionar el mismo registro; el usuario también puede cancelar
la edición o seleccionar otro registro. El backend conserva la verificación de versión
existente. Este comportamiento aún requiere pruebas y validación integrada; no
cierra las tareas de DEV-04.

# Continuidad de sesión en solicitudes protegidas

El interceptor compara el sujeto y el identificador de sesión que proporciona
Keycloak antes del envío y al recibir eventos. Cuando el identificador no está
disponible, esta comparación no distingue dos sesiones del mismo usuario. La
validación integrada de renovación, cierre y reinicio de sesión sigue pendiente;
T034 permanece abierta.

# Lectura provisional de períodos de inventario

El backend dispone de `GET /api/v1/inventory-periods`, con parámetros obligatorios `mediaId`, `enterpriseId` y `countryId` y paginación. El parámetro opcional `search` admite hasta 100 caracteres y busca literalmente por código o tipo de período y código o nombre del contexto, sin distinguir mayúsculas. La respuesta contiene identificadores, versión, tipo, código, fechas y estado del período, además de código, nombre y tipo del contexto cuando existe. La consulta está limitada a la empresa autorizada y al país y medio solicitados. El consumidor actualizado necesita la versión del backend que incluye estos campos de contexto y el filtro.

La interfaz identifica el filtro aplicado, permite quitarlo y distingue una búsqueda sin coincidencias de un medio sin períodos. Al quitar el filtro vuelve a la primera página; la revisión de una creación sin confirmar sigue requiriendo la consulta sin filtro.

El interceptor Angular adjunta el token a la URL exacta configurada de períodos para `GET` y `POST`; mantiene la comprobación de sesión antes y después de la solicitud. La integración autenticada todavía requiere validación en ejecución.

La lectura provisional `GET /api/v1/inventory-periods/{periodId}/capacities` requiere `mediaId`, `enterpriseId`, `countryId`, paginación y capacidad `CAPACITY_READ`. Devuelve la cantidad registrada en el campo `publishedQuantity` como texto decimal, junto con variante y unidad. La consulta puede incluir períodos en borrador y no determina si la capacidad está publicada; tampoco calcula disponibilidad ni suma cantidades. La consulta incluye registros activos cuya variante pertenece al medio y cuya unidad pertenece a la empresa; los registros incompletos o fuera de alcance no aparecen. En `CONSOLA` requiere `bkp.catalog.local-keycloak-enabled=true` y `bkp.catalog.capacity-read-enabled=true`. Angular muestra el acceso cuando `lecturaPeriodos` y `lecturaCapacidad` están habilitados; ambos están desactivados por defecto. La autorización provisional de demostración local concede la capacidad solamente al usuario y empresa configurados. Este flujo aún necesita validación con PostgreSQL y Keycloak, y no implementa escritura de capacidad.

**Avance posterior:** la lectura incluye `draftQuantity` y `version`. `POST /api/v1/inventory-periods/{periodId}/capacities` crea un borrador con `enterpriseId`, `countryId`, `mediaId`, `variantId`, `unitId`, `requestKey` y `quantity` decimal textual. Requiere `CAPACITY_CREATE`, período en borrador, unidad y variante compatibles, y ambas restricciones únicas físicas. La cantidad admite cero, como máximo tres decimales y hasta 18 dígitos enteros; una unidad indivisible rechaza fracciones. Reintentar la misma clave con los mismos datos recupera el borrador mientras su cantidad no haya cambiado; una combinación de período, variante y unidad ya registrada genera conflicto. La restricción actual abarca también registros inactivos: no se ha implementado la sustitución por versiones históricas. Los endpoints están limitados a `CONSOLA` y requieren `bkp.inventory.capacity-write-enabled=true`; el formulario usa `creacionCapacidad`. La autorización definitiva y el contrato integrado están pendientes. No existe todavía publicación de capacidad ni se calcula disponibilidad.

`PUT /api/v1/inventory-periods/{periodId}/capacities/{capacityId}` actualiza únicamente la cantidad de un borrador sin cantidad publicada. Recibe `enterpriseId`, `countryId`, `mediaId`, `version` y `quantity`; requiere `CAPACITY_UPDATE`, valida nuevamente el alcance y las referencias y rechaza revisiones obsoletas con conflicto. Ante una respuesta incierta, la interfaz solicita consultar de nuevo antes de editar; no reenvía automáticamente la modificación. La edición integrada aún está pendiente de validación.

La lectura de capacidad incluye `unitIndivisible` cuando el backend dispone de esa propiedad. La edición advierte y rechaza fracciones para una unidad indivisible antes de enviar; acepta decimales con parte fraccionaria cero. Si un backend anterior omite el campo, el formulario conserva la validación general y el servidor sigue comprobando la unidad al guardar. Cambio compilado; pendiente comprobar el intercambio integrado y la compatibilidad con los consumidores existentes.

Tras una respuesta de creación validada, la pantalla muestra la variante, unidad y cantidad enviadas, incluso si el registro queda en otra página. Ese aviso refleja la creación respondida; el listado debe consultarse para conocer el estado actual. La confirmación de una solicitud incierta no devuelve esos detalles.

La lectura admite el parámetro opcional `capacityId` para consultar la referencia recién creada dentro del mismo período, medio, empresa y país, con la misma autorización `CAPACITY_READ`. La pantalla ofrece esa consulta y permite volver al listado completo; rechaza respuestas que contienen otra referencia o declaran más de un resultado. El backend debe actualizarse para aplicar el filtro. La ausencia de resultados no demuestra que nunca se haya creado el registro. Pendiente de validación integrada.

Cuando una edición no recibe confirmación, la interfaz conserva durante la revisión la cantidad anterior y la solicitada y consulta por referencia el estado accesible. La lectura no demuestra que la operación pendiente haya terminado ni identifica quién produjo el estado observado; no se reenvía automáticamente la edición. La información de comparación se mantiene solamente mientras la pantalla está abierta.

`POST /api/v1/inventory-periods/{periodId}/capacities/confirmations` consulta si la clave de una solicitud creó un registro para el mismo usuario, período, empresa, país, medio, variante y unidad. Requiere `CAPACITY_CREATE` y devuelve `204` únicamente al encontrar una coincidencia. Confirma que ocurrió la creación, incluso si el registro fue modificado o desactivado después; no acredita la cantidad original ni el estado actual. Un `404` o fallo no demuestra que la solicitud haya terminado sin crear datos: podría seguir en curso. Está sujeto a las mismas opciones locales de la escritura y no modifica datos. La interfaz conserva la solicitud ante respuestas negativas y solo la limpia tras una confirmación y una comprobación del almacenamiento; después solicita consultar el estado actual. Esta recuperación requiere validación integrada.

El formulario de capacidad busca variantes y unidades mediante los filtros de sus catálogos. La lectura de variantes conserva `unitId` cuando el servicio lo devuelve; con ese dato la interfaz limita la unidad elegible a la asociada y, si no está en la página de unidades, consulta `GET /api/v1/units/{id}`. El backend exige `UNIT_READ`; el cliente comprueba que la unidad recibida corresponde a la empresa y al identificador solicitados. Si la consulta falla se puede buscar la unidad manualmente. Un valor nulo puede representar una unidad no asignada o un dato no visible, por lo que la compatibilidad se vuelve a comprobar en el backend. Este recorrido directo requiere validación integrada.

El formulario conserva en `sessionStorage`, por usuario y período, la solicitud y su clave antes de enviarla. Al recargar la misma pestaña recupera la solicitud pendiente y permite reintentarla con los mismos datos; si no puede recuperar o comprobar el almacenamiento, bloquea una nueva escritura. Una respuesta incierta no se considera confirmada. El cierre de la pestaña, la limpieza del almacenamiento y otras pestañas quedan fuera de esta recuperación; el flujo requiere comprobación integrada.

Mientras hay una variante, unidad o cantidad introducida en el formulario de capacidad, la navegación de inventario asociada permanece bloqueada. El usuario puede guardar el borrador o confirmar el descarte para continuar. Esta protección conserva los datos durante la navegación interna y no persiste el formulario antes del envío; recargar o cerrar la pestaña puede descartarlos.

La escritura local provisional `POST /api/v1/inventory-periods` crea un período en estado `BORRADOR`, sin publicar capacidad. Exige `PERIOD_CREATE`, identificadores de empresa, país, canal, medio y contexto, `requestKey`, código y tipo; las fechas pueden omitirse juntas o indicarse como un par ordenado. La clave es idempotente por medio y debe reutilizarse con el mismo actor y datos al reintentar. La entidad agrega `request_key` y una restricción única por medio y clave; el esquema local debe estar actualizado por Hibernate antes de habilitar la opción. En `CONSOLA` exige `bkp.catalog.local-keycloak-enabled=true`, `bkp.inventory.period-write-enabled=true` y protecciones de esquema de contexto y capacidad activadas. El formulario Angular usa el catálogo de contextos y requiere `lecturaPeriodos` y `creacionPeriodos`; estas opciones están desactivadas por defecto. El flujo requiere validación con PostgreSQL y Keycloak. Las reglas definitivas de vigencia, solapamiento y publicación siguen pendientes.

El formulario de períodos conserva en `sessionStorage`, por usuario y medio, los datos y la clave antes del envío. Al volver a abrirlo en la misma pestaña recupera una solicitud pendiente y permite reintentarla sin cambiar el alcance ni el contenido. Se limpia tras una respuesta confirmada o un rechazo inequívoco de la primera solicitud. Si un resultado anterior era incierto, los errores posteriores no demuestran que no se haya creado y la solicitud permanece guardada. El almacenamiento no sobrevive necesariamente al cierre de pestaña y este recorrido requiere comprobación integrada.

`POST /api/v1/inventory-periods/confirmations` comprueba la solicitud pendiente sin crear otro período. Requiere `PERIOD_CREATE` y la misma configuración local del escritor; busca una única coincidencia de actor, clave, empresa, país, canal, medio y contexto, y contrasta código, tipo y fechas actuales. Devuelve `204` si coinciden. La confirmación no indica si el período está activo ni si tiene capacidad publicada; si los datos cambiaron, o la consulta falla, no demuestra que la creación no haya ocurrido. Angular conserva la solicitud hasta recibir la confirmación y limpiar el almacenamiento. Esta operación sigue pendiente de comprobación integrada con PostgreSQL y Keycloak.

Antes de insertar, el servicio comprueba en PostgreSQL que la tabla visible en el esquema de conexión tenga una restricción única válida y no diferible sobre `medio_uuid` y `request_key`. Si falta, rechaza la escritura; la configuración de Hibernate por sí sola no demuestra que la restricción se haya aplicado.

Si no se confirma la respuesta de creación, el formulario permite reintentar con la misma clave. Si se cierra esa solicitud, la interfaz solicita consultar todas las páginas del listado sin filtro y reconocer la revisión antes de iniciar otra creación. El seguimiento usa los metadatos de paginación y no constituye una instantánea transaccional del listado.

Antes de cerrar un formulario con datos o contexto seleccionados, la interfaz solicita confirmar el descarte. Mientras el formulario está abierto, se bloquea el cambio de medio o canal en la navegación de inventario; para cambiar de alcance hay que guardar o cerrar el formulario. La solicitud sin respuesta confirmada conserva su opción independiente de reintento o revisión del listado.

En la selección simulada de campañas, los paquetes temporales creados en inventario permiten identificar códigos de componentes compartidos entre paquetes o seleccionados también como línea individual. El aviso es orientativo: no suma demanda, no compara fechas ni comprueba disponibilidad; esas comprobaciones siguen pendientes de integración.

La creación simulada de campañas permite agregar y quitar terceros con nombre y rol de ejemplo. Se mantienen en memoria para la campaña en edición, se muestran en la preparación de cotización y sus cambios invalidan la vista previa simulada. No consultan ni crean clientes CF y no se envían al backend; la asociación real y sus roles permanecen pendientes en DEV-07.

Cada línea de la campaña simulada permite registrar una clasificación de ejemplo. Para endémico se exige departamento y clasificación auxiliar; para no endémico, sector. Solo se conserva la rama activa en el borrador, y cambiarla invalida la vista previa simulada. Los valores son texto de demostración, no catálogos CF; no se guarda una fotografía histórica real ni se envía esta información al backend. La vista previa exige clasificar cada línea seleccionada. AC-10 y DEV-07 permanecen pendientes de persistencia, catálogos y validación de extremo a extremo.

La consulta local provisional `GET /api/v1/campaigns/{campaignId}/items` devuelve páginas de ítems activos con identificador, revisión, tipo, cantidad decimal como texto, tipo de tarifa y marca de endémico. Reutiliza la visibilidad y capacidad `CAMPAIGN_READ` de la campaña, limita la página a 100, rechaza ordenamiento externo y no calcula disponibilidad. Solo se registra en `CONSOLA` con `bkp.catalog.local-keycloak-enabled`, `bkp.campaign.item-schema-enabled` y `bkp.campaign.item-read-enabled` habilitados; este último está desactivado por defecto. El detalle Angular permite consultar y paginar estos ítems cuando `lecturaItemsCampana=true`, opción desactivada por defecto; el interceptor envía el token solo a la URL autorizada. La consulta, el esquema y el aislamiento requieren verificación con PostgreSQL y Keycloak; DEV-07 sigue abierto.

Con las mismas opciones, `GET /api/v1/campaigns/{campaignId}/items/{itemId}/ranges` devuelve los rangos activos del ítem, con fechas y cantidad decimal como texto. La campaña debe ser accesible y el ítem activo debe pertenecer a ella; de lo contrario se responde 404. Angular permite consultar y paginar rangos desde el ítem seleccionado. No se interpreta la vigencia, no se calcula disponibilidad y no hay escritura; la consulta y la autorización necesitan validación integrada con PostgreSQL y Keycloak.

`POST /api/v1/campaigns/{campaignId}/items` prepara una identidad mínima de ítem con `requestKey` UUID y `itemType` textual no vacío. Requiere `CAMPAIGN_UPDATE`, bloqueo de autorización y de campaña, y la restricción única válida y no diferible sobre `campaign_uuid` y `request_key`; falla si esta no existe. Reintentar la misma clave con el mismo actor y tipo recupera el ítem, mientras que una reutilización distinta devuelve conflicto. El endpoint es local y solo se registra con `bkp.catalog.local-keycloak-enabled`, `bkp.campaign.item-schema-enabled` y `bkp.campaign.item-write-enabled` habilitados; escritura está desactivada por defecto. No asigna inventario, clasificación, precio ni reserva. Angular ofrece el formulario solo si `lecturaItemsCampana` y `creacionItemsCampana` están habilitados; ambas opciones están desactivadas por defecto. Antes del envío conserva clave y tipo en `sessionStorage` por usuario y campaña para permitir un reintento con la misma solicitud tras navegar o recargar la pestaña. Si no puede guardar, recuperar o limpiar esa solicitud, bloquea nuevas creaciones en el componente; el almacenamiento es por pestaña y no garantiza recuperación si se cierra o borra. La columna, restricción, concurrencia y autorización no se han verificado en PostgreSQL y Keycloak; DEV-07 sigue abierto.

El adaptador acepta que los campos opcionales de cantidad, tarifa y clasificación se omitan en un ítem recién creado o consultado. En las páginas de ítems y rangos, solo trata `content` omitido como lista vacía cuando los metadatos indican que la página solicitada no contiene registros; verifica también que el tamaño del contenido coincida con dichos metadatos. Si existe una solicitud pendiente en la pestaña, el formulario evita sobrescribirla. Estos ajustes requieren comprobación integrada.

`POST /api/v1/campaigns/{campaignId}/items/confirmations` permite comprobar una solicitud de creación pendiente con su `requestKey` y `itemType`. Usa las mismas condiciones de activación y autorización `CAMPAIGN_UPDATE` del endpoint de creación y exige coincidencia de campaña, actor, clave y tipo. Devuelve `204` cuando encuentra un único registro, incluso si este fue desactivado; la confirmación solo acredita que se creó, no su estado actual. Una respuesta distinta no acredita que la solicitud no se haya procesado. Angular conserva la solicitud hasta recibir la confirmación y limpiar el almacenamiento; luego solicita consultar el listado actual. El contrato y la autorización siguen pendientes de validación integrada.

Cuando la creación devuelve un ítem válido, Angular conserva temporalmente su referencia y permite abrir sus rangos y clasificación sin buscarlo en todas las páginas. Esas vistas consultan el estado actual mediante sus propias operaciones autorizadas. La confirmación `204` no devuelve la referencia. La consulta opcional `POST /api/v1/campaigns/{campaignId}/items/confirmations/visible-receipt` recibe la misma solicitud, exige coincidencia de actor, clave y tipo y comprueba `CAMPAIGN_UPDATE` y `CAMPAIGN_READ`; devuelve el ítem actual si sigue activo y visible. Una respuesta negativa no demuestra que la solicitud no se haya procesado. Comparte las opciones locales de creación y requiere validación integrada.

Antes de enviar una edición de clasificación, el formulario conserva los valores en `sessionStorage`, asociados al usuario, campaña e ítem. Al reabrirlos en la misma pestaña, exige consultar la versión actual antes de recuperar o descartar esos valores; no reenvía automáticamente. El intento anterior podría seguir procesándose. Al cerrar la pestaña o borrar el almacenamiento se pierde esta recuperación. Su comportamiento con PostgreSQL y Keycloak sigue pendiente de comprobación integrada.

La consulta paginada de ítems admite `itemType` opcional con coincidencia exacta, sensible a mayúsculas, dentro de la campaña autorizada y únicamente para ítems activos. Tras confirmar una solicitud sin referencia, Angular consulta ese tipo para ayudar a localizarlo; puede haber varias coincidencias y una lista vacía no contradice una creación posteriormente desactivada. La aplicación rechaza elementos de otro tipo en la respuesta. Es necesario actualizar el backend para disponer del filtro y comprobar el recorrido integrado.

La ruta solo se registra en el perfil `CONSOLA` cuando `bkp.catalog.local-keycloak-enabled` y `bkp.catalog.period-read-enabled` son `true`. Requiere la capacidad `PERIOD_READ`; la configuración de demostración local existente puede concederla provisionalmente al usuario y empresa configurados. La ruta está desactivada por defecto. Debe existir el esquema generado por Hibernate antes de utilizarla. Angular dispone de un adaptador de lectura que valida el medio y la paginación recibidos. Con `lecturaPeriodos` habilitado en el entorno Angular, la sección de períodos permite navegar por empresa, canal y medio; también requiere las capacidades de lectura de canales y medios. La opción permanece desactivada por defecto. Este contrato y la consulta todavía requieren validación funcional; no hay escritura de períodos ni consulta de capacidad.


### Clasificación provisional de ítem

`PUT /api/v1/campaigns/{campaignId}/items/{itemId}/classification` reemplaza la clasificación provisional. Está disponible solo en `CONSOLA`, con `bkp.catalog.local-keycloak-enabled`, `bkp.campaign.item-schema-enabled` y `bkp.campaign.item-classification-enabled` habilitados. Requiere permiso `CAMPAIGN_UPDATE` en el alcance de la campaña y su propietario según la política local.

El cuerpo contiene `endemic` (booleano), `expectedVersion` (entero no negativo) y los textos `department`, `auxiliary` y `sector` (máximo 100 caracteres). Endémico requiere departamento y auxiliar; no endémico requiere sector. La rama inactiva se limpia. Responde 204 al aplicar, 409 si la versión está obsoleta; requiere volver a consultar antes de otro cambio. El servicio registra historia en la misma transacción. Los catálogos son provisionales y no hay verificación en PostgreSQL, Keycloak o de concurrencia. El endpoint no reserva inventario.

`GET /api/v1/campaigns/{campaignId}/items/{itemId}/classification` usa las mismas opciones de activación y requiere `CAMPAIGN_READ` en el alcance visible de campaña. Devuelve `campaignId`, `itemId`, `version`, `endemic` y los campos de la rama activa (`department`, `auxiliary`, `sector`); `endemic` puede ser nulo antes de clasificar. La respuesta no se almacena en caché. El auxiliar provisional debe ser una cadena JSON; formatos existentes diferentes producen 409 y requieren revisión. La API y su persistencia siguen sin verificarse en ejecución.

El adaptador Angular dispone de consulta y actualización para esta ruta, con validación de identificadores, versión y rama activa; el interceptor autoriza exclusivamente GET y PUT de esa ruta. La pantalla opcional de ítems reales permite consultar y modificar la clasificación. Tras guardar o ante un resultado incierto o conflicto de versión, exige una nueva consulta antes de permitir otro cambio. Se habilita con `lecturaItemsCampana` y `clasificacionItemsCampana` en Angular; ambas opciones están desactivadas por defecto.

La interfaz acepta campos opcionales omitidos al consultar la clasificación y sus fotografías, y reconoce el historial vacío cuando los metadatos de la página lo confirman. Un auxiliar histórico que no contiene JSON válido se muestra como formato anterior no compatible, sin descartar las demás entradas. Durante la creación de un ítem, el guardado de su clasificación o una edición de clasificación sin guardar, la pantalla bloquea el cambio de ítem, la recarga de la lista y el cierre o cambio del detalle de campaña. La edición puede descartarse explícitamente; durante el envío sus campos quedan deshabilitados. Ante un fallo, los valores permanecen temporalmente en la pantalla y mantienen el bloqueo hasta recuperarlos después de consultar la versión actual o descartarlos explícitamente. Esto no evita el cierre de la pestaña ni acredita el resultado de una solicitud interrumpida; el flujo integrado sigue pendiente de comprobación.

`GET /api/v1/campaigns/{campaignId}/items/{itemId}/classification/history` consulta el historial del ítem visible con `CAMPAIGN_READ` y las mismas opciones de activación de clasificación. Devuelve páginas de hasta 100 registros, ordenadas por fecha y UUID descendentes; cada registro contiene identificadores, fecha y fotografías anterior y posterior como cadenas JSON provisionales. No incluye el actor. La respuesta no se almacena en caché; las páginas no constituyen una fotografía estable ante escrituras concurrentes. Angular ofrece una consulta paginada en la pantalla opcional de clasificación; la lectura no se ha validado en PostgreSQL ni Keycloak.

En la creación simulada de campaña, el usuario puede simular la indisponibilidad del servicio de clientes CF: se limpia el cliente seleccionado, se impide avanzar y se ofrece restaurar la lista de ejemplo. No se crea un cliente sustituto. El estado es temporal y no verifica ni representa la disponibilidad del WS real; T083 y DEV-07 permanecen abiertos.

El editor simulado de rangos de ítems conserva fechas válidas y ordenadas sin rechazar solapamientos: la regla de límites y solapamiento para estos rangos sigue pendiente. La pantalla indica que esta comprobación está pendiente; no calcula disponibilidad ni reserva. La decisión previa de días inclusivos y fechas obligatorias aplica a las asignaciones de activo a contexto y no se extiende por inferencia a estos rangos.

En modo simulado, el explorador puede transferir una selección al formulario de nueva campaña de ejemplo. La transferencia es de un solo uso, permanece en memoria y se limita al sujeto de la sesión; el formulario solo incorpora identificadores presentes en sus ejemplos e informa los omitidos. No persiste campañas ni reserva capacidad. La conexión real del explorador y DEV-08 permanecen pendientes.

El listado simulado de campañas dispone de filtros multiselección de ubicación y sector para líneas ficticias. Dentro de cada selector se usa OR; entre selectores, AND sobre la misma línea. La tabla muestra las líneas coincidentes y conserva el total ilustrativo de la campaña completa. Los datos y resultados son de demostración y no representan inventario ni campañas reales; T091 y DEV-08 continúan abiertos.


### Recuperación de una capacidad visible

La ruta local opcional `POST /api/v1/inventory-periods/{periodId}/capacities/confirmations/visible-receipt` recibe la solicitud original de creación y devuelve `{ "capacityId": "UUID" }` cuando coinciden actor, clave y referencias y el registro sigue siendo visible con `CAPACITY_READ`. También exige `CAPACITY_CREATE`. La referencia permite consultar el estado actual mediante el filtro autorizado; no confirma que la cantidad permanezca igual. Si falla, no se puede concluir que la creación no ocurrió; la solicitud pendiente y la confirmación sin referencia se conservan. Comparte las opciones locales de escritura de capacidad y requiere comprobación integrada.
