# Plan vivo: Administración, locales e inventario

**Creado:** 28-12-2026. **Estado:** implementación por incrementos.  
**Responsable de ejecución:** equipo de proyecto; asignación nominal pendiente.  
**Alcance:** organizar en Administración la configuración de geografía, empresas, filiales, formatos, locales, contextos, identidad y permisos, y conectar los locales con su inventario. Este plan complementa `tasks.md`; no cierra ni reemplaza sus tareas.

## 1. Uso y actualización

Este documento es el registro de trabajo por incrementos. En cada avance se debe actualizar la casilla y el estado de cada tarea afectada, añadir fecha, archivos, resultado, evidencia, límites y siguiente paso en la bitácora y reflejar el progreso correspondiente en `tasks.md`. Una tarea solo se marca completada cuando su criterio de salida se cumple; una interfaz, compilación o tabla aislada no demuestra el recorrido completo. Si una dependencia externa está pendiente, continuar el trabajo local independiente y registrar el bloqueo específico. No inventar responsables, fechas, contratos o resultados.

La sección 10 refleja el avance individual; las casillas se completan únicamente al cumplir toda la salida. Las propuestas técnicas y reglas no confirmadas se identifican como tales. No se establecen fechas de entrega sin estimación y capacidad acordadas.

**Entorno acordado:** desarrollo local y datos nuevos desde cero. Al arrancar con el perfil `CONSOLA`, el backend solicita a Hibernate actualizar las tablas incluidas en el catálogo sobre PostgreSQL local; la base debe existir y estar accesible previamente. Esta actualización no carga empresas, roles ni asignaciones, y no garantiza modificar restricciones preexistentes. No se han eliminado datos ni se ha ejecutado una actualización de la base en esta entrega.

## 2. Fuentes y alcance funcional

- [Especificación inicial](../../Recursos/CF_MEDIA_ESPECIFICACIONES_INICIO_DESARROLLO_2026-11-05.md), secciones 2, 4, 7 y 13: organización, tipos de contexto, inventario, permisos y dependencias DEV-03–05.
- [Transcripción WM](<D:/Mbrion/1/Recursos/Análisis WM/08_transcripcion_con_marcas_de_tiempo.srt>), aproximadamente 12:03–17:27: locales, emplazamientos, plataformas y organización. Es contexto de reunión, no un contrato de integración.
- [Análisis de Administración](analisis-administracion.md), [revisión de flujo](revision-flujo-inventario-figma.md), [modelo](data-model.md), [contratos](contracts/frontend-integration.md), [tareas](tasks.md) y [dependencias CF](dependencias-servicios-cf.md).
- Referencias de Figma en `D:/Mbrion/1/Figma/07 Inventario/` y sistema visual existente. No se ha identificado una pantalla de Administración aprobada; usar los componentes del proyecto y documentar las decisiones visuales.

Administración será el punto de configuración y consulta organizacional. Podrá ofrecer acceso contextual al inventario del local; la gestión de canales, medios, variantes, activos, períodos y paquetes conserva sus casos de uso de Inventario, accesibles desde la ficha del local. La autorización se decide en backend.

## 3. Modelo y flujos objetivo

```mermaid
flowchart TD
  P[País, región, ciudad] --> E[Empresa]
  E --> F[Filial]
  F --> T[Formato]
  T --> L[Local]
  E --> X[Emplazamiento o plataforma]
  E --> C[Canal]
  C --> M[Medio: modelo y contextos admitidos]
  M --> V[Variante y unidad]
  L --> CT[Contexto real]
  X --> CT
  V --> A[Activo identificable]
  CT --> A
  M --> PE[Período por contexto]
  CT --> PE
  V --> CA[Capacidad por período, variante y unidad]
  PE --> CA
  A --> PA[Paquete]
  CA --> PA
```

1. **Geografía:** crear o consultar país, región y ciudad. Para altas nuevas, la ciudad selecciona región y se deriva su país; conservar edición de datos heredados conforme al contrato vigente.
2. **Organización:** seleccionar empresa → filial → formato → local. Filtrar por identificadores reales, mostrar nombres, estado y procedencia. Empresas autorizadas y permisos se obtienen del backend.
3. **Local:** ficha con identidad, organización, ubicación, estado, responsables disponibles y pestaña de activos. Un local puede existir sin activos y se muestra como «Inventario pendiente» o vacío sin atribuirle disponibilidad.
4. **Inventario de local:** desde la ficha elegir canal → medio → variante → activo o seleccionar un activo existente autorizado; vincular al contexto concreto y vigencia. Consultar también desde Inventario. No duplicar activos ni crear asignación automáticamente por coincidencia de nombre.
5. **Otros contextos:** un emplazamiento o plataforma debe existir como contexto apropiado sin forzar un local. Las reglas de jerarquía de cada tipo deben confirmarse y reflejarse en el contrato.
6. **Período:** pertenece a medio y contexto; admite varias capacidades, cada una por variante y unidad. Publicación y disponibilidad son trabajo separado del borrador.
7. **Paquete:** agrupa referencias reales de activos o capacidad, y eventualmente híbridos; no crea inventario. Mantener fuente, cantidad, unidad, contexto y vigencia; publicar no reserva.
8. **Acceso:** Keycloak autentica; Booking determina rol, capacidad y alcance. Modelo objetivo propuesto: catálogo común de nueve roles y asignaciones con empresa y posible filial; la aplicación actual mantiene roles por empresa. Migrar solo con estrategia y datos comprobados; no ampliar permisos por unificación.

## 4. Diagnóstico de partida

| Área | Observación del código/documentación | Brecha |
|---|---|---|
| País, región, ciudad y empresa | Hay componentes de Administración y rutas backend; ciudades nuevas seleccionan región. | Validación integrada y de datos históricos pendientes. |
| Filiales | Existen entidad, controlador y operaciones; la consulta administrativa requiere empresa. | Falta experiencia completa de Administración y validación del alcance. |
| Formatos | Existen operaciones backend; `subsidiary` es opcional en datos heredados. | Pantalla de mantenimiento y coherencia empresa–filial–formato. |
| Locales | Existe `EstablishmentEntity` y controlador; campos de empresa, formato, ciudad y región. | Falta pantalla de administración y acuerdo de fuente oficial/sincronización. |
| Contexto local | `InventoryContextEntity` referencia filial/formato, pero no directamente establecimiento. | Un contexto LOCAL no acredita por sí mismo un local concreto; deben analizarse relaciones y datos previos. |
| Activos | Activo pertenece a variante y se relaciona con contexto por vigencia. | Falta consulta desde local y correspondencia explícita con establecimiento. |
| Capacidad y paquetes | Existen operaciones de borrador para capacidad y entidades de paquetes. | Publicación y disponibilidad no están cerradas; la ruta de paquete de demostración no prueba persistencia real. |
| Acceso | Roles, capacidades y asignaciones locales existen; la asignación desde la interfaz usa empresa. | Matriz definitiva, catálogo general propuesto, filial y revocación en UI están pendientes. |

Estos datos describen revisión de código; no certifican el estado actual de PostgreSQL, las integraciones CF ni el funcionamiento integrado. Ver T048–T057, T062–T074, T193–T194, T203–T204 y T210–T214.

## 5. Decisiones y reglas que deben acompañar la ejecución

| ID | Tema | Propuesta y estado | Dependencia |
|---|---|---|---|
| D01 | Local–contexto | Para `LOCAL`, vincular contexto a establecimiento estable; precisar cardinalidad y estrategia antes de modificar datos. | A05, A20–A24 |
| D02 | Datos existentes | Analizar coincidencias por ID y fuente; registros ambiguos quedan para revisión humana, sin vinculación por nombre automática. | A03, A21–A24 |
| D03 | Fuente CF | Acordar propiedad, identificación, actualizaciones, inactivación y contratos de locales, formatos y zonas. Los servicios no están confirmados. | A06, A30–A32, T204 |
| D04 | Local sin inventario | Permitir local sin activos y mostrar estado vacío; un activo local debe quedar vinculado antes de presentarse como operativo. Regla propuesta para validar con producto. | A14, A25–A27 |
| D05 | Roles | Catálogo general y asignación por empresa/filial como objetivo; estudiar migración de roles por empresa sin alterar concesiones. | A07–A09 |
| D06 | Medios sin variante visible | Evaluar variante interna o relación opcional; no cambiar nulabilidad hasta registrar decisión. | T210 |
| D07 | Capacidad compartida/híbrido | Precisar equivalencias y vínculo activo–capacidad antes de disponibilidad o reserva híbrida. | T212, A35–A36 |
| D08 | Identidad y duplicados | Definir alcance de códigos y correspondencia de identidades CF; advertencias no equivalen a una regla de unicidad aprobada. | A03, A12, T213 |
| D09 | Vigencia y bajas | Conservar historia de movimientos, impedir incoherencias y definir efecto de bajas sobre inventario y reservas. No asumir cascadas. | A22–A27 |

## 6. Trabajo ordenado por tarea

Las tareas usan identificadores `Axx` locales a este documento; sus dependencias se suman a las existentes, no sustituyen el orden ni el estado de `tasks.md`.

### Fase 0 — Preparación y decisiones

- [ ] **A01 · Inventario técnico.** Revisar versiones, configuración activa, entidades, rutas, pantallas, banderas y permisos para geografía, empresa, filial, formato, local y contexto. **Salida:** matriz de archivos/contratos y estados real, simulado o pendiente. Relación: T004, T173.
- [ ] **A02 · Flujos de usuario.** Definir acciones y estados para administración global, administrador de empresa, inventario y lectura local; registrar navegación y alcance para cada pantalla. **Salida:** flujos, pantallas, estados de error y criterios de aceptación. Relación: T034–T037, T048–T057.
- [ ] **A03 · Diagnóstico de datos.** Preparar consultas de solo lectura para locales, formatos sin filial, contextos `LOCAL`, sus asignaciones y referencias inválidas o ambiguas. **Salida:** conteos y clasificación por ambiente sin publicar datos sensibles. Relación: T015, T190, T213.
- [ ] **A04 · Matriz de autorización.** Definir operaciones de consulta, alta, cambio, baja y asociación por rol y alcance; conservar los nueve roles de la especificación. **Salida:** matriz trazable y restricciones por empresa/filial. Relación: T031–T037, T203.
- [ ] **A05 · Diseño de local y contexto.** Comparar el modelo de establecimiento, ubicación y contexto; definir relación, cardinalidad, vigencias, restricciones y consecuencias de baja. **Salida:** decisión documentada con D01/D09 y contrato propuesto. Relación: T052–T055, T062–T066.
- [ ] **A06 · Fuentes corporativas.** Precisar datos mínimos y correspondencia de locales, filiales, formatos y zonas; actualizar solicitud y estado CF sin afirmar que fue enviada. **Salida:** ficha CF-03–05 y alternativa local etiquetada. Relación: T204.
- [ ] **A07 · Roles comunes.** Diseñar catálogo general y asignación por empresa/filial, con mapa de roles/capacidades existentes. **Salida:** modelo, contratos y análisis de diferencias entre roles homónimos. Relación: T203, D05.
- [ ] **A08 · Migración y recuperación.** Para organización y roles, preparar cambios versionados, diagnóstico previo, mapeo, compatibilidad, recuperación y plan de reversión. **Salida:** revisión lista para el ambiente aplicable; no ejecutar sobre datos compartidos durante el diseño. Relación: T015–T017, T190.
- [ ] **A09 · Datos del caso local.** Definir una empresa, filial, formato, local, contexto, medio y variantes de ejemplo claramente identificados; registrar procedencia y evitar duplicados. **Salida:** guion y datos de demostración sin modificar datos existentes inesperadamente. Relación: T189–T194.

### Fase 1 — Base de Administración

- [ ] **A10 · Navegación.** Incorporar secciones Geografía, Organización e Identidad y acceso, preservando rutas y diseño existentes. **Salida:** opciones accesibles, estados de carga/error/vacío y navegación contextual.
- [ ] **A11 · Geografía.** Revisar formularios y selección país → región → ciudad; mantener tratamiento explícito de ciudades heredadas sin región. **Salida:** nombres legibles, validaciones y coherencia de país. Relación: T052–T056.
- [ ] **A12 · Empresas.** Revisar alta, edición y baja existentes, dependencias, duplicados y datos obligatorios del contrato. **Salida:** flujo trazable con estado y errores claros; sin sustituir datos corporativos. Relación: T052–T056, T213.
- [ ] **A13 · Filiales.** Completar API/servicio necesarios y pantalla para listar, crear, editar y desactivar por empresa, comprobando referencias y dependencias. **Salida:** filial seleccionable sin exponer UUID al usuario. Relación: T052–T056.
- [ ] **A14 · Formatos.** Completar mantenimiento por empresa y filial; tratar explícitamente registros heredados sin filial. **Salida:** formato visible y seleccionable con sus nombres y estado. Relación: T052–T056, T204.
- [ ] **A15 · Roles generales.** Aplicar diseño A07/A08 en modelo, API y carga inicial de nueve roles, conservando permisos y asignaciones existentes sin fusionar diferencias automáticamente. **Salida:** catálogo disponible sin crear empresa y compatibilidad documentada. Relación: T203.
- [ ] **A16 · Asignaciones y revocación.** Implementar selección de usuario, empresa, rol y alcance; incluir filial cuando corresponda, paginación y retiro con revisión. **Salida:** listado legible y autorización validada en backend. Relación: T034–T037, T203.

### Fase 2 — Locales y contextos reales

- [ ] **A17 · Contrato del local.** Definir DTO/API de lectura y escritura o sincronización, estado, filtros, paginación, códigos, geografía, organización y versión, según fuente D03. **Salida:** contrato y compatibilidad documentados. Relación: T052–T055.
- [ ] **A18 · Servicio de locales.** Adaptar repositorio y servicio existentes para coherencia país/empresa/filial/formato/ciudad/región, autorización y dependencias según A17. **Salida:** operaciones de dominio con auditoría y concurrencia documentadas.
- [ ] **A19 · Pantalla de locales.** Implementar listado, búsqueda, detalle y operaciones permitidas en Administración, con selectores por nombre y contexto. **Salida:** local existente o nuevo seleccionable; estado sin activos visible.
- [ ] **A20 · Mapeo contexto–local.** Implementar D01 con migración versionada y validación de tipo, empresa, filial, formato y estado; permitir emplazamiento/plataforma sin local. **Salida:** referencia verificable a local para nuevas asignaciones de tipo LOCAL.
- [ ] **A21 · Reconciliación histórica.** Clasificar contextos anteriores como vinculables, sin correspondencia o ambiguos con A03; preparar informe y herramienta revisable. **Salida:** mapeo propuesto y excepciones, sin inferir coincidencias por nombre.
- [ ] **A22 · Aplicación de migración.** En el ambiente indicado, aplicar A08/A20 con respaldo, precondiciones y procedimiento de recuperación; registrar resultado. **Salida:** esquema y datos preservados; excepciones visibles. El trabajo de preparación local no implica autorizar cambios compartidos.
- [ ] **A23 · Contextos restantes.** Completar o conectar emplazamientos y plataformas en Administración, con tipo, propiedad, estado y relaciones aplicables. **Salida:** contextos reales independientes de local cuando corresponda.
- [ ] **A24 · Ficha e historial.** Mostrar local, empresa, filial, formato, geografía, contexto e historial disponible; presentar registros sin correspondencia para revisión. **Salida:** navegación legible sin UUID y sin crear registros duplicados.

### Fase 3 — Activos de cada local

- [ ] **A25 · Consulta de activos por local.** Definir e implementar consulta paginada autorizada por local y vigencia, con estado y filtros. **Salida:** lista real vinculada al contexto correcto; sin resultados fuera de alcance.
- [ ] **A26 · Registro desde el local.** Diseñar selección de canal, medio y variante y alta de activo con contexto y fechas; reutilizar casos de uso de Inventario. **Salida:** activo creado una vez y visible desde ambas entradas.
- [ ] **A27 · Vinculación y traslado.** Permitir asociar activo existente autorizado y registrar cambios de local por vigencia, con prevención de solapamientos y conservación de historia. **Salida:** asignación verificable, sin asociación ambigua ni pérdida histórica.
- [ ] **A28 · Estado de preparación.** Diferenciar local sin inventario, activo incompleto, asignado y habilitado según D04; evitar inferir disponibilidad. **Salida:** mensajes y acciones acordes al estado confirmado por backend.
- [ ] **A29 · Navegación integrada.** Conectar Administración → Local → Activos ↔ Inventario → Variante → Activo, preservando filtros y alcance donde sea viable. **Salida:** recorrido completo y retorno comprensible.

### Fase 4 — Integración de fuentes CF

- [ ] **A30 · Adaptador de locales.** Implementar interfaz desacoplada y proveedor local de demostración; añadir adaptador CF solo con contrato real. **Salida:** fuente explícita, paginación, errores y datos de prueba identificados. Relación: T204, CF-03.
- [ ] **A31 · Equivalencias y sincronización.** Diseñar y completar vínculos de IDs oficiales con empresa, filial, formato, zona y local; controlar actualizaciones, bajas y conflictos. **Salida:** conciliación trazable y revisión de excepciones. Relación: CF-04/05, T213.
- [ ] **A32 · Operación de integración.** Documentar permisos, ejecución, reintentos, auditoría, fallos y recuperación. **Salida:** guía operativa sin credenciales; no afirmar integración real antes de disponer de servicio y ambiente.

### Fase 5 — Continuación del inventario y paquetes

- [ ] **A33 · Catálogo y compatibilidad.** Completar canal → medio → variante y validación de contextos heredados en los casos necesarios. **Salida:** referencias y restricciones coherentes. Relación: T058–T066, T210.
- [ ] **A34 · Períodos y capacidad.** Completar borrador, edición, publicación y consulta por período, variante y unidad; diferenciar capacidad publicada de disponible. **Salida:** datos persistidos y estados reales. Relación: T067–T074, T194, T212.
- [ ] **A35 · Paquete real.** Diseñar e implementar componentes con referencia explícita a activo o capacidad/período y el tratamiento híbrido definido en D07; mantener versión y vigencia. **Salida:** borrador persistido y publicación según contrato. Relación: T070–T074, T208.
- [ ] **A36 · Disponibilidad y reserva.** Agregar demanda de componentes e ítems, comprobar bloqueos y concurrencia y confirmar reserva transaccional. **Salida:** rechazo de solapamientos/sobreventa y sin duplicar consumo. Relación: T099–T115, T199, T214.
- [ ] **A37 · Caso transversal.** Ejecutar con una empresa, local, activo y período/capacidad; crear paquete y continuar a campaña usando fuentes claramente identificadas. **Salida:** evidencia por paso y lista de interrupciones. Relación: T194–T200, T214.

### Fase 6 — Cierre y seguimiento

- [ ] **A38 · Autorización y aislamiento.** Verificar con actores y empresas distintas que roles, permisos, consultas de locales, filtros y activos no mezclen alcances. **Salida:** evidencia y corrección de hallazgos. Relación: T031–T037, AC-20.
- [ ] **A39 · Compatibilidad y operación.** Revisar migración, recuperación, integraciones, accesibilidad, errores y observabilidad para el ambiente definido. **Salida:** guía operativa y riesgos pendientes. Relación: T015–T017, T190, T204.
- [ ] **A40 · Cierre por entrega.** Registrar resultados y evidencia, actualizar `tasks.md`, contratos, modelo y este plan; dejar abiertas las tareas que carezcan de validación. **Salida:** estado real por capacidad y siguientes responsables.

## 7. Dependencias y ruta de ejecución

1. A01–A06 preparan el dominio y pueden adelantarse con A07–A09 cuando no dependan de decisiones pendientes.
2. A10–A14 permiten administrar organización. A15–A16 son una línea paralela de identidad; las operaciones reales siguen protegidas por backend.
3. A17–A20 necesitan A05 y el diseño de migración A08. A21 clasifica datos existentes; A22 solo se ejecuta con el ambiente, respaldo y procedimiento apropiados. A23 puede avanzar por tipo de contexto.
4. A25–A29 dependen de locales, contexto y compatibilidad del catálogo; A33 puede avanzar en paralelo.
5. A30–A32 se preparan sin esperar CF; la conexión real depende de contratos y accesos confirmados.
6. A34–A37 amplían el recorrido hacia capacidad, paquetes y reservas; no declaran disponibilidad real mientras falten sus controles.
7. A38–A40 acompañan cada entrega y consolidan su cierre; no convierten muestras o capturas en pruebas de integración.

## 8. Criterios de aceptación del primer recorrido

1. Un usuario autorizado selecciona una empresa y consulta una filial, un formato y un local con nombres legibles y relaciones coherentes.
2. El local sin activos se muestra sin inventario; no se inventan cantidades ni disponibilidad.
3. Un activo local se registra o vincula desde el local, mantiene su medio y variante y aparece en ambas vistas con su contexto y vigencia.
4. Un cambio de asignación conserva el historial y rechaza solapamientos según la regla acordada; los datos previos ambiguos quedan identificados.
5. Un emplazamiento o plataforma puede funcionar sin local, respetando sus propias relaciones y permisos.
6. Un usuario fuera de alcance no obtiene locales, activos, conteos ni opciones pertenecientes a otra empresa o filial.
7. Las respuestas inciertas, errores y conflictos se muestran de forma que permitan revisar el estado antes de reintentar.
8. En cada pantalla y evidencia se distingue información real, local de ejemplo y simulada. La publicación, disponibilidad y reserva solo se afirman cuando existan sus controles y evidencia.

## 9. Bitácora de ejecución

| Fecha | Tarea | Cambio y evidencia | Pendiente / siguiente paso |
|---|---|---|---|
| 28-12-2026 | Planificación | Documento inicial creado tras revisar especificación, transcripción, tareas, contratos, componentes y entidades existentes. | Iniciar A01–A06; ninguna tarea Axx se considera terminada por crear el plan. |
| 28-12-2026 | A13 | Se incorporó en Angular la sección Filiales: selección paginada de empresa, consulta por empresa, creación, edición y baja con versión; utiliza las rutas existentes de Spring. La compilación `ng build --configuration local-real` terminó correctamente. | Falta verificación autenticada del flujo integrado; autorización y permisos definitivos continúan pendientes. |
| 28-12-2026 | A03 | Se preparó [diagnostico-organizacion-locales.sql](diagnostico-organizacion-locales.sql), con consultas agregadas de solo lectura. | Falta contrastar el esquema y ejecutar en un ambiente identificado; no se han obtenido resultados. |
| 28-12-2026 | A14 | Se añadió mantenimiento de formatos en Administración: listado paginado, nombres de empresa y filial, creación, edición y desactivación mediante la API existente. El formulario mantiene las metas exigidas por el contrato. `npx ng build --configuration local-real` finalizó correctamente. | Falta comprobar el flujo autenticado y la persistencia local; el contrato no permite asignar filial a formatos existentes. |
| 28-12-2026 | A01/A08 | Se revisó la configuración de arranque: `CONSOLA` utiliza `hibernate.hbm2ddl.auto=update` sobre tablas seleccionadas de PostgreSQL local, sin crear la base ni cargar datos. | Falta comprobar el arranque con base nueva y resolver actualizaciones de restricciones y datos iniciales. |
| 28-12-2026 | A17–A19 | Se agregó Administración → Locales, con consulta paginada, nombres legibles, alta, edición de datos básicos y desactivación sobre la API existente. Para nuevas altas se seleccionan empresa, filial, formato y ciudad; la región se obtiene de la ciudad. El servicio guarda el nombre de la región seleccionada desde la entidad del servidor. Compilaron correctamente `:bkp-root-core:compileJava` y `ng build --configuration local-real`. | Faltan búsqueda del lado del servidor, cambios de organización o ubicación, comprobación de dependencias al desactivar y validación integrada. El filtro de formatos y ciudades se aplica a cada página del catálogo global. No existe aún relación directa de local con contexto ni consulta de sus activos. |
| 28-12-2026 | A05/A18/A20 | Se añadió una referencia opcional de contexto a establecimiento. Las nuevas altas `LOCAL` requieren un local activo de la empresa y filial, toman su formato y bloquean el local al validar. La baja o cambio organizativo de un local comprueba contextos activos. El selector de Inventario consulta locales paginados con capacidad `CONTEXT_CREATE`. Los contextos antiguos no se asocian automáticamente; una nueva asignación de activo a un contexto local sin local se rechaza. Compilaron `:bkp-root-services:compileJava` y `ng build --configuration local-real`. | Falta comprobar el arranque y el esquema en PostgreSQL local, el flujo autenticado y la consulta de activos desde Administración. Mantener habilitada la protección del esquema de contextos. La escritura de contextos continúa sujeta a su bandera y a las restricciones previas de idempotencia. |
| 28-12-2026 | A19/A25 | Se añadió «Ver activos» en Administración → Locales. Consulta asignaciones activas y vigentes por fecha con paginación; muestra canal, medio, variante, activo, condición y vigencia. El backend comprueba `ASSET_READ` para empresa o filial y filtra relaciones organizativas coherentes. Compilaron `:bkp-root-services:compileJava` y `ng build --configuration local-real`. | Falta comprobar la consulta con PostgreSQL, Keycloak y usuarios de diferentes alcances. La pantalla no calcula disponibilidad ni registra activos; quedan pendientes búsqueda y filtros adicionales. |
| 28-12-2026 | A17/A19/A29 | Se añadió búsqueda de locales por nombre o código en el servidor. Los selectores de formato y ciudad filtran por empresa/filial y por país/región antes de paginar. Desde la consulta del local se añadió acceso a Inventario. Compilaron `:bkp-root-services:compileJava` y `ng build --configuration local-real`. | Falta comprobar el recorrido autenticado con PostgreSQL; el enlace no conserva el local ni selecciona automáticamente canal, medio o variante, y aún no existe retorno contextual. |
| 28-12-2026 | A27/A29 | La navegación desde la ficha del local conserva su identificador, el catálogo de asignación filtra contextos por local en backend antes de paginar y el enlace de retorno reabre la ficha en Administración. Una solicitud pendiente de otro recorrido se bloquea hasta revisar su historial. Compilaron `:bkp-root-services:compileJava` y `ng build --configuration local-real`. | Falta comprobar el flujo con Keycloak y PostgreSQL; la selección de empresa, canal, medio y variante sigue siendo manual. Los traslados, la conciliación histórica y el alta directa de activos aún están pendientes. |
| 28-12-2026 | A29 | Se incorporó una consulta del alcance del local protegida por `CHANNEL_READ`; al abrir Inventario desde el local se selecciona su empresa, incluso si no está en la primera página de empresas autorizadas. La empresa queda fija durante ese recorrido. Compilaron `:bkp-root-services:compileJava` y `ng build --configuration local-real`. | Falta comprobar el flujo con usuarios y datos reales; canal, medio y variante se eligen manualmente y el alta directa desde la ficha sigue pendiente. |
| 28-12-2026 | A26/A29 | Al confirmar el registro de un activo se busca por codigo y, si aparece en la pagina y las funciones estan habilitadas, se abre la asignacion de contexto y vigencia del identificador confirmado. | El alta y la asignacion son operaciones separadas; si no aparece en la primera pagina debe localizarse manualmente. Falta comprobar el recorrido con PostgreSQL y Keycloak. |
| 28-12-2026 | A26/A29 | El identificador confirmado se conserva al recorrer las páginas de la búsqueda; al encontrar el activo se abre la asignación si está habilitada. Se bloquea la paginación con el formulario de asignación abierto. Compiló `ng build --configuration local-real`. | No se recorren las páginas automáticamente ni se crea el contexto; falta comprobar el flujo integrado con PostgreSQL y Keycloak. |

## 10. Seguimiento individual — 28-12-2026

Los estados son el resultado de la revisión de código y los cambios registrados en esta iteración. «Parcial» no significa aceptado ni desplegado; los pendientes siguen abiertos.

| Tarea | Estado | Avance y trabajo necesario para cerrar |
|---|---|---|
| A01 | Parcial | Se identificaron entidades, controladores y componentes de organización; falta inventario completo de configuración y permisos efectivos. |
| A02 | Parcial | Están descritos los recorridos objetivo; faltan detalle de pantallas, actores y estados por operación. |
| A03 | Parcial | Consultas agregadas preparadas; falta contrastar el esquema, ejecutar por ambiente y clasificar excepciones. |
| A04 | Pendiente | Establecer y validar la matriz de capacidades y alcance por actor. |
| A05 | Parcial | Cada contexto local nuevo referencia un establecimiento; pueden existir varios contextos por local y se conservan las vigencias propias del contexto. Falta acordar reglas definitivas de simultaneidad e historia. |
| A06 | Parcial | CF-03–05 documentadas; precisar contratos, fuente y responsables con CF. |
| A07 | Parcial | Catálogo general propuesto; falta diseño de migración y comparación de roles homónimos. |
| A08 | Pendiente | Preparar migraciones, diagnóstico, respaldo y recuperación de organización y roles. |
| A09 | Parcial | Hay un caso local documentado; falta completar local real y referencias coherentes. |
| A10 | Parcial | Administración dispone de opciones y se añadió Filiales; falta agrupar secciones y completar navegación contextual. |
| A11 | Parcial | Países, regiones y ciudades cuentan con pantallas; falta validación integrada y tratamiento histórico completo. |
| A12 | Parcial | Hay mantenimiento de empresas; faltan validación integrada y reglas definitivas de duplicados y fuente. |
| A13 | Parcial | Pantalla de filiales conectada al controlador existente; falta validar el recorrido autenticado, permisos, dependencias y persistencia. |
| A14 | Parcial | Interfaz de formatos con altas, edición, baja y referencias legibles; falta validación integrada y soporte para asignar filial a registros que no la tienen. |
| A15 | Pendiente | Implementar catálogo general de roles y migrar concesiones sin ampliarlas. |
| A16 | Parcial | Hay asignaciones por empresa; faltan alcance de filial, revocación y paginación completas en UI. |
| A17 | Parcial | Contrato CRUD paginado con búsqueda por nombre o código; faltan fuente definitiva, filtros adicionales y compatibilidad documentada. |
| A18 | Parcial | El servicio valida empresa, formato, ciudad y región, deriva el nombre de región y protege contextos activos al dar de baja o cambiar empresa/formato; faltan alcance definitivo y validación integrada. |
| A19 | Parcial | Pantalla de locales con búsqueda, alta, edición básica, desactivación, referencias legibles y consulta de activos por fecha; falta comprobación del recorrido completo. |
| A20 | Parcial | Referencia en entidad, creación y consulta con validación de empresa/filial/formato; falta comprobar PostgreSQL y el flujo integrado, así como preparar el tratamiento explícito de contextos anteriores. |
| A21 | Pendiente | Clasificar y conciliar contextos existentes, con revisión humana de ambigüedades. |
| A22 | Pendiente | Preparar y aplicar migración en ambiente identificado con recuperación documentada. |
| A23 | Parcial | Existen contextos y adaptadores parciales; faltan gestión y validación de emplazamientos y plataformas. |
| A24 | Pendiente | Construir ficha de local e historial con referencias legibles. |
| A25 | Parcial | Consulta y panel paginados por local y fecha, con autorización de empresa o filial; faltan comprobación integrada y filtros adicionales. |
| A26 | Parcial | Tras registrar el activo, se busca por código y se abre su asignación cuando aparece en una de las páginas y está habilitada; faltan validación integrada y recorrido completo desde el local. |
| A27 | Parcial | Desde Inventario se filtran contextos del local de origen para asignar un activo existente; faltan validación integrada y traslados con vigencias e historia. |
| A28 | Pendiente | Acordar e implementar estados de preparación sin inferir disponibilidad. |
| A29 | Parcial | La navegación conserva el local, selecciona su empresa autorizada y permite regresar a su ficha; faltan selección contextual de oferta y validación integrada. |
| A30 | Pendiente | Diseñar proveedor de locales y simulación explícita; contrato CF no recibido. |
| A31 | Pendiente | Definir equivalencias y sincronización con catálogos oficiales CF. |
| A32 | Pendiente | Documentar operación, reintentos, conciliación y recuperación de integración. |
| A33 | Parcial | Hay canal, medio, variante y rutas reales; faltan compatibilidad integral y reglas pendientes. |
| A34 | Parcial | Hay borradores de período y capacidad; faltan publicación, disponibilidad y validación integrada. |
| A35 | Pendiente | Implementar paquete persistido y referencias de capacidad/híbrido. |
| A36 | Pendiente | Implementar disponibilidad y confirmación transaccional sin doble consumo. |
| A37 | Pendiente | Ejecutar el caso transversal cuando existan los componentes necesarios. |
| A38 | Pendiente | Verificar aislamiento de empresas, filiales, actores y capacidades. |
| A39 | Pendiente | Completar revisión de recuperación, compatibilidad, accesibilidad y operación. |
| A40 | Parcial | Este registro conserva el estado por tarea; falta cierre con evidencia de cada entrega. |

## 11. Preparación para validar y cerrar

### Estado observado el 28-12-2026

- Hay procesos escuchando en los puertos locales 4200 (frontend), 5432 (PostgreSQL) y 8082 (Keycloak). El puerto 8080, configurado para el backend, no aparece escuchando. Un puerto abierto no confirma que el servicio o los datos sean correctos.
- La compilación Angular `local-real` fue correcta en la última entrega. No se ha comprobado el recorrido autenticado con la versión actual, ni se ha ejecutado una prueba integral en esta revisión.
- El perfil `CONSOLA` configura por defecto la base `booking3` y puede actualizar el esquema al iniciar. Confirmar la URL y el estado de la base elegida antes del arranque; no ejecutar el inicializador para esquema vacío sobre una base con datos.
- El frontend `local-real` habilita la creación y asignación de contextos, pero los controladores del backend también requieren habilitar las opciones de Keycloak local, creación de contexto, lectura de historial y escritura de asignación descritas en `quickstart.md`, además de los permisos efectivos. Paquetes en `local-real` son demostrativos.

### Casos mínimos y evidencia

Registrar para cada caso la fecha, versión, base y usuario de prueba, pasos, resultado esperado, resultado observado y evidencia sin tokens ni contraseñas. Mantener abierta la tarea si falla o si falta una parte del alcance.

1. **Identidad y alcance (A04, A15–A16, A38):** iniciar sesión con usuarios de al menos dos empresas y con permisos diferentes; comprobar roles reales, concesión y denegación por empresa y filial. El catálogo general de roles y la revocación aún requieren implementación.
2. **Organización (A11–A14, A17–A19):** crear y editar país, región, ciudad, empresa, filial, formato y local; verificar nombres, relaciones y persistencia tras recargar. Comprobar bajas con dependencias y mensajes ante errores.
3. **Contextos y activos (A20, A23–A27, A29):** crear canal, medio y variante compatibles; crear contexto `LOCAL` para un local activo; crear y asignar un activo con vigencia; comprobar que aparece desde Administración y desde Inventario y que el retorno conserva el local. Comprobar páginas, ausencia de permisos y errores de red. Los traslados y la ficha histórica completa todavía requieren implementación.
4. **Integridad de datos (A03, A08, A21–A22, A39):** inspeccionar esquema, índices y restricciones en la base elegida; comprobar arranque y actualización desde una base vacía local y documentar recuperación. Si existen datos anteriores, clasificarlos antes de conciliar; no asociar registros por nombre sin revisión.
5. **Inventario comercial (A28, A33–A37):** definir estados de preparación y reglas de capacidad/híbrido; implementar y verificar período, capacidad, paquete persistido y reserva, incluyendo concurrencia y ausencia de doble consumo. Los paquetes demostrativos no sirven como evidencia de persistencia.
6. **Integración externa (A06, A30–A32):** acordar con CF contratos, propiedad y fuente de datos, identificadores, sincronización, reintentos y conciliación; integrar y validar cuando el servicio esté disponible.
7. **Cierre (A01–A02, A05, A07, A09–A10, A40):** completar decisiones y documentación, vincular resultados a cada tarea y actualizar sus casillas únicamente cuando su salida y evidencia estén completas.
