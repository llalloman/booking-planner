# Auditoría estática del backend: capas y ejemplo de Persona

## Avance de refactorización posterior

**28-12-2026:** se separaron en repositorios las escrituras y consultas de contextos, ubicaciones y plataformas, y la persistencia de clasificación e historial y de borradores de campaña. Los controladores de contexto, ubicación, plataforma y borradores de campaña consumen interfaces de servicio. Se conservaron en los servicios las validaciones de autorización, referencias, versión y límites de transacción; las consultas trasladadas conservan sus filtros y bloqueo explícito. El recorrido y la concurrencia siguen pendientes de validación funcional. La obtención de filial en el adaptador de contextos continúa requiriendo revisión de propiedad entre dominios.

En el mismo avance se separaron la persistencia de asignaciones activo-contexto y el acceso usado para el bloqueo del activo; el guard sigue exigiendo una transacción y aislamiento `READ COMMITTED`. La clasificación de campañas utiliza también un contrato de servicio. Esta reestructuración no acredita por sí sola la equivalencia de comportamiento ni la exclusión de conflictos en PostgreSQL.

También se trasladó el acceso a datos de la resolución del perfil a un repositorio y el acceso a los bloqueos de autorización a un adaptador; permanecen en los servicios la coordinación y las validaciones. El inicio de sesión y la coordinación concurrente requieren comprobación integrada antes de considerarse verificados.

Se separaron en repositorios las lecturas de capacidades, restricciones de variantes, detalles de contexto e ítems/rangos de campaña, y la persistencia de borradores de ítems, períodos y capacidades. Los servicios conservan sus validaciones, autorización y fronteras transaccionales; los controladores modificados utilizan contratos de servicio. Se mantienen las condiciones de activación local. Las consultas y bloqueos trasladados requieren aún validación funcional e integración con PostgreSQL; compilar no demuestra equivalencia de comportamiento ni concurrencia.

**Pendiente:** trasladar y revisar las demás operaciones que acceden directamente a persistencia, la separación de preferencias, las referencias entre dominios, la revisión del ejemplo Persona y la configuración de otros ambientes. A4, A5, A7 y A8 no se consideran cerrados. La coordinación de unidad en el repositorio de capacidad requiere revisar propiedad entre dominios, sin alterar la semántica de los bloqueos. La base local continúa usando Hibernate según la decisión existente.

**Corte:** 27 de diciembre de 2026. **Alcance:** inventario estático de `D:/Mbrion/1/SDD 2/bkp-root`, lectura del recorrido completo de Persona y revisión focalizada de controladores, servicios y persistencia de inventario, campañas, preferencias, seguridad y límites modulares. Se contrastó con la constitución y el contrato de fronteras, además de las guías locales `spring-boot` y `code-quality`. No se revisó manualmente cada método, cada consulta ni toda la configuración corporativa; no se ejecutaron pruebas, compilaciones ni llamadas HTTP. Por ello este informe no certifica todo el backend ni demuestra explotabilidad o comportamiento en un entorno concreto.

## Inventario y criterio

Se encontraron 126 archivos Java de producción en `client`, 87 en `core`, 69 en `services` y 98 en `vo`; el inventario de nombres `*Controller*.java` contiene 54 archivos. La búsqueda sintáctica detectó 20 archivos bajo carpetas `service` de `core` que mencionan `EntityManager`; el número incluye guardas y no implica que cada uno realice consultas, ni cubre acceso JDBC o indirecto. Las cifras describen el árbol en el momento de la auditoría, incluidos archivos locales sin seguimiento.

El contrato propuesto en `specs/001-modularizacion-backend-java/contracts/module-boundaries.md` establece: controlador REST → contrato/caso de uso → repositorio del dominio → persistencia; `vo` transporta DTO y `client` declara contratos compartidos. El controlador atiende HTTP; las reglas, autorización y transacción pertenecen al servicio. El backend de negocio también requiere alcance, auditoría, concurrencia y reglas propias; pasar por clases con esos nombres no demuestra que se cumplan.

## Recorrido real de Persona

`PersonController` (`services/controller/person/PersonController.java:38`) recibe `PersonVo`, valida cuerpos y delega en `IPersonService` (`client/person/service/IPersonService.java:17`). `PersonService` (`core/person/service/PersonService.java:23`) implementa el contrato, delimita transacciones y llama a `IPersonRepository` (`client/person/repository/IPersonRepository.java:17`). `PersonRepository` (`core/person/repository/PersonRepository.java:31`) implementa consultas y actualizaciones QueryDSL contra `PersonEntity` (`client/person/entity/PersonEntity.java:34`). `PersonVo` se encuentra en `vo/person/PersonVo.java:26`.

Esta estructura **sí presenta capas y contratos diferenciados**. Es un ejemplo heredado: `PersonEntity` usa la clase corporativa y una clave `String`, mientras las entidades nuevas de Booking siguen las reglas UUID y auditoría de la constitución. Su código no debe copiarse automáticamente como patrón completo de seguridad, integridad o reglas comerciales.

## Hallazgos priorizados

### A1 — Alta: validación de duplicados de Persona fuera del servicio

En `PersonController.java:79–85` se consulta `service.exist(documentNumber)` y después se invoca `service.save(...)`. `PersonService.java:67–70` guarda sin repetir esa comprobación. Por tanto, otro consumidor del servicio puede omitirla y la consulta previa y la escritura no forman por sí mismas una garantía de unicidad ante concurrencia. No se ha verificado si la base tiene una restricción que limite el efecto.

**Acción:** si el ejemplo se usa como API real, llevar la regla al caso de uso y acordar una restricción de datos compatible con su alcance; conservar compatibilidad y documentar qué se hace ante conflicto. Aplicar la lección al producto sin trasladar automáticamente las reglas específicas de Persona.

### A2 — Alta: alcance de Persona no uniforme en los caminos revisados

`PersonRepository.java:78` filtra por empresa en `findByFilter`, y `updateValues` incluye empresa en `:107`. En cambio, `list` filtra por estado (`:43–53`), `findByCode` por identificador (`:130–138`) y `updateStatus` por identificador (`:117–123`), sin predicado explícito de empresa en esas consultas. En el recorrido revisado no se identificó una validación equivalente dentro de `PersonService` para esas operaciones. Las clases corporativas heredadas o filtros de seguridad no fueron inspeccionados íntegramente, por lo que debe comprobarse su efecto antes de afirmar acceso entre empresas.

**Acción:** verificar filtros corporativos, configuración efectiva y autorización del actor para cada operación; definir el alcance de Persona como ejemplo. Para Booking, la constitución exige capacidad y alcance también en consultas y bajas. Referencia de trabajo: T031–T037 y T052–T066.

### A3 — Alta: actualizaciones de Persona no comprueban filas afectadas

`PersonRepository.java:106–112` ejecuta actualización por identificador y empresa y devuelve el VO recibido sin revisar el resultado de `execute()`. `updateStatus`, en `:117–123`, también ignora el número de filas. El controlador devuelve una respuesta correcta tras la llamada. Si la actualización afecta cero filas, el código visible no distingue esa situación de una actualización efectiva; los filtros y excepciones de la infraestructura externa deben contrastarse.

**Acción:** definir respuestas para inexistencia, alcance denegado y revisión obsoleta, preservando el contrato cuando corresponda. Aplicar controles análogos a operaciones del producto que todavía no los tengan.

### A4 — Alta: varios servicios de producto acceden directamente a JPA

Ejemplos: `core/inventory/service/InventoryCapacityDraftService.java:34–42`, `AssetContextAssignmentService.java:31–38` y `core/campaign/service/CampaignItemDraftService.java:25–31` inyectan `EntityManager`; el servicio de asignaciones formula consultas en `AssetContextAssignmentService.java:62,91`. Esto omite el repositorio explícito presente en Persona y acopla el caso de uso a persistencia. El uso de JPA en el mismo dominio no demuestra por sí solo una regla de negocio incorrecta ni una escritura ajena.

**Acción:** inventariar métodos y operaciones por dominio; extraer consultas y persistencia a repositorios/puertos del propietario por recorridos funcionales, conservando los bloqueos y el límite transaccional. No hacer un traslado masivo sin caracterizar cada caso. Relacionar con T008, T012 y las tareas DEV correspondientes.

### A5 — Media: preferencias combina servicio y SQL en el módulo web

`services/controller/preferences/PreferencesController.java:25–30` delega a `PreferencesService`, pero `services/controller/preferences/PreferencesService.java:13–18,21–25` usa `JdbcTemplate` y SQL directamente dentro del módulo y paquete del controlador. El servicio contiene transacciones y control de versión; eso no elimina la mezcla de presentación y persistencia respecto del límite propuesto.

**Acción:** acordar el dominio propietario y separar el adaptador JDBC y contrato del servicio; mantener identidad por usuario/empresa, transacciones y control optimista.

### A6 — Media: controladores dependen de implementaciones concretas en parte del inventario

`AssetContextWriteController.java:28`, `InventoryCapacityDraftController.java:29` e `InventoryPeriodDraftController.java:24` usan servicios concretos, mientras `ChannelController.java:39` usa `IChannelService`. Esto no invalida automáticamente la lógica de negocio, pero difiere del contrato explícito de Persona y hace menos uniforme el límite entre módulos.

**Acción:** donde el límite de dominio y el uso entre módulos lo justifiquen, definir contratos de caso de uso en `client`, con DTO públicos y responsabilidad clara. Evitar crear interfaces sin necesidad funcional o arquitectónica.

### A7 — Alta: disponibilidad de APIs de producto limitada al perfil local

`ChannelController.java:35–36`, `InventoryCapacityDraftController.java:25–26` y `CampaignController.java:26–27` están condicionados a `CONSOLA` y/o indicadores de configuración. La cadena de seguridad `LocalKeycloakCatalogSecurityConfiguration.java:34–51` también es local y solo cubre las rutas indicadas por su matcher. Es una protección intencional de capacidades provisionales, pero estas APIs no pueden darse por habilitadas en otro perfil a partir de la demostración local.

**Acción:** definir y revisar seguridad, configuración, contratos y despliegue para cada ambiente antes de habilitarlas. No retirar condiciones locales simplemente para hacer visibles las rutas. No se han inspeccionado todas las cadenas de seguridad externas al repositorio.

### A8 — Alta: límites entre dominios documentados como excepciones

`core/src/test/resources/architecture/legacy-boundaries.txt` registra 19 referencias entre servicios y repositorios de otros dominios: por ejemplo `CampaignService` a repositorios de empresa y sucursal, y `CityService` a país y región. La existencia de referencias no demuestra una escritura ajena; sí evidencia acoplamiento al repositorio de otro dominio frente a la frontera propuesta. El contrato de arquitectura también limita el alcance de su detector sintáctico.

**Acción:** asignar propietario y analizar cada referencia, comenzar por las que bloqueen inventario/campaña, y sustituirlas gradualmente por operaciones internas explícitas. Conservar T008 y T012 abiertas mientras falte cobertura y decisión sobre excepciones.

### A9 — Alta: capas presentes no equivalen al proceso comercial terminado

`InventoryCapacityDraftService.java:31,206` implementa capacidad en borrador y declara que no publica ni reserva. `InventoryAvailability.java:15–19` contiene una fórmula aislada; su existencia no demuestra que los datos publicados, asignaciones y bloqueos estén integrados. `CampaignService.java:153` devuelve estado `DRAFT`; no se identificó en el alcance revisado una cadena completa de reserva transaccional conectada a operación. La planificación mantiene DEV-05 y DEV-09–15 pendientes.

**Acción:** completar capacidades según DEV-05–15 y T194–T200: oferta persistida, disponibilidad autoritativa, tarifas, cotización, reserva, operación y reportes. Mantener bloqueadas o identificadas las partes simuladas hasta que estén conectadas.

## Ejemplo favorable: canal

`services/controller/inventory/ChannelController.java:39–64` usa `IChannelService`, DTO, validación e identidad obtenida por `CatalogAccess`. `core/inventory/service/ChannelService.java:31–42,61–84,118–140` usa repositorios e interfaces, transacciones, autorización por capacidad y empresa, auditoría y controles de dependencias/revisión. Es una estructura útil para comparar nuevas funcionalidades, aunque todavía deben comprobarse reglas y comportamiento real por operación y ambiente. El servicio accede también a `IEnterpriseRepository`; la propiedad de esa colaboración y su frontera requieren revisión específica, sin concluir que sea una escritura ajena.

## Plan de corrección sugerido

1. Confirmar si las APIs heredadas Persona/Parameters se exponen en ambientes de producto y revisar sus controles efectivos (A1–A3). No reescribir el ejemplo ni imponer sus campos a Booking.
2. Levantar la matriz completa controlador → contrato → servicio → repositorio → entidad/DTO, propietario y autorización por operación. La inspección presente es un inventario general y una muestra focalizada, no esa matriz exhaustiva.
3. Priorizar inventario y campañas: desplazar acceso directo a persistencia gradualmente, conservando semántica transaccional, bloqueos y contratos (A4, A6, A8).
4. Separar preferencias por capas (A5) y preparar configuración segura por ambiente (A7) según decisiones del proyecto.
5. Completar y verificar los casos de negocio en el orden del plan (A9), incluyendo PostgreSQL, contrato y concurrencia cuando corresponda. La base local limpia continúa generándose con Hibernate; una estrategia para compartidos requiere decisión independiente.

**Evidencia y límites:** las referencias a línea corresponden a archivos bajo `D:/Mbrion/1/SDD 2/bkp-root`; el directorio tiene cambios previos sin commit que se conservaron. No se modificó código ni se ejecutaron pruebas. Las pruebas existentes en el repositorio se inventariaron, pero su presencia no acredita su resultado ni cobertura. La configuración, librerías y seguridad corporativas externas no fueron revisadas por completo.


## Avance: separaci?n de preferencias

Se extrajo la consulta y escritura JDBC a `PreferencesJdbcRepository`, con el contrato `IPreferencesRepository` en client. `PreferencesApplicationService`, mediante `IPreferencesService`, conserva los valores iniciales y el control de versiones y conflictos. El adaptador HTTP mantiene el contrato existente y la identidad obtenida desde el contexto autenticado. Se conserv? un constructor de compatibilidad para consumidores que instancian el adaptador directamente; a?n referencia las implementaciones concretas y debe revisarse cuando esos consumidores migren a los contratos.

La compilaci?n `:bkp-root-services:compileJava -x test -x integrationTest` finaliz? correctamente. No se ejecutaron pruebas ni se valid? el comportamiento en ejecuci?n. T008 y T012 siguen abiertas mientras existan dependencias y validaciones pendientes.


## Validación de preferencias y fronteras (28-12-2026)

Las pruebas automáticas de arquitectura pasaron al registrar cinco referencias adicionales observadas: el inventario contiene 24 excepciones temporales. El contrato de límites asigna un dominio técnico propuesto a cada referencia; falta confirmar la asignación organizacional. T008 se marca terminada por las pruebas implementadas; T012 permanece abierta por esa confirmación. La comprobación es sintáctica y no cubre SQL dinámico, reflexión ni todas las referencias indirectas.

Se adaptaron las bases H2 de catálogo al tipo `jsonb` y los datos de las pruebas de inventario para incluir la empresa obligatoria. Una prueba de integración adicional verifica la inyección de Spring y el proxy transaccional de preferencias. Resultados registrados: core unitarias 122/122; core integración 17 aprobadas y una PostgreSQL omitida; services unitarias 45/45; services integración 16 aprobadas y una PostgreSQL omitida. La ejecución con PostgreSQL y la validación de flujos completos siguen pendientes.
