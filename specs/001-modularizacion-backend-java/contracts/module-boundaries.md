# Contrato interno de límites modulares

**Estado:** propuesta de diseño para DEV-01 y aplicación incremental DEV-02..DEV-17. No agrega endpoints ni aprueba cambios de API.

## Contratos
| Frontera | Regla |
|---|---|
| REST | services delega al caso de uso; sin reglas comerciales |
| Aplicación | Coordina dominio, autorización, transacción y puertos |
| Dominio | No depende de controlador web ni detalle de persistencia |
| Persistencia | Adaptador del propietario; sin escritura directa ajena |
| Entre dominios | API interna explícita, nunca repositorio/clase interna ajena |
| API pública | DTO/VO versionado y validado; nunca entidad JPA/lazy |
| Integración | Puerto/adaptador; diferenciar mock de proveedor verificado |
| Frontend | Consume API; no referencia paquetes Java internos |

## Grafo Gradle auditado
```text
bkp-root-services -> bkp-root-core
bkp-root-core -> bkp-root-client, bkp-root-vo
bkp-root-client -> bkp-root-vo
bkp-root-vo -> (sin dependencia de proyecto)
```
No hay ciclo declarado entre proyectos. Las dependencias `api` exponen tipos transitivos y se auditan antes de reducirlas. El grafo físico no equivale a los dominios lógicos.

## Invariantes verificables propuestos
1. Sin ciclos de módulos.
2. Controladores sin reglas comerciales ni acceso directo a persistencia.
3. Sin acceso a repositorios internos propiedad de otro dominio.
4. DTO API no serializa entidades Hibernate.
5. Autorización backend conserva capacidad y alcance.
6. Secretos Gateway fuera del frontend.
7. Colaboración transversal con propietario, API interna y estrategia transaccional explícitos.
8. Pruebas por nivel; concurrencia dependiente del motor en PostgreSQL.
9. Elegir herramienta de pruebas de arquitectura después de comprobar compatibilidad. No se presupone ArchUnit ni Spring Modulith.

La automatización concreta se decide en DEV-01 conforme a build y estándar corporativo. Esta funcionalidad conserva rutas/payloads/versiones REST; las clases heredadas pueden permanecer temporalmente con excepción registrada y plan de evolución.

## Inventario inicial de dependencias y excepciones (T004)

Revisión estática de `D:\Mbrion\1\SDD 2\bkp-root` el 2026-12-09. El grafo declarado arriba se confirmó en los `build.gradle`; el uso de `api` permite exposición transitiva y debe evaluarse antes de reducirla. La inspección no demuestra que todos los límites de dominio ya se cumplan.

| Capacidad | Ubicación observada | Propiedad y excepción a revisar |
|---|---|---|
| Campañas | `client/campaign` contiene entidades e interfaces; `core/campaign/service/CampaignService.java` y repositorios implementan lógica; `services/controller/campaign/` expone REST. | El dominio candidato es campaña; los DTO y la colaboración entre dominios requieren inventario por operación antes de declarar la API interna definitiva. Existen modificaciones locales en curso que deben preservarse. |
| Organización y catálogos | Paquetes `company`, `enterprise`, `establishment`, `country`, `region`, `city`, `catalog` y `common` aparecen en módulos `client` y/o `core`; controladores en `services`. | La propiedad de entidades y controles transversales debe verificarse por caso de uso; su presencia en `client` no implica propiedad compartida. |
| Usuarios y autorización | `client/user`, `client/role`, `core/user/service/UserService.java` y controles en `core/common/service/`; configuración de seguridad en `services/config/`. | La identidad procede de Keycloak y el alcance debe validarse en backend. Hay cambios locales pendientes; no asumir aprobadas las reglas solo por existir código. |
| Unidades | Paquetes `unit` nuevos en client/core/services/vo, presentes como archivos locales sin seguimiento. | Capacidad en curso, con responsabilidad y contratos por validar; no se registra como entrega final ni se descartan archivos. |
| Objetos de API | `bkp-root-vo` y controladores de `bkp-root-services`. | Verificar por endpoint separación de DTO y JPA; una prueba automática y el alcance de excepciones siguen pendientes de elección en DEV-01. |

Las pruebas JUnit y la configuración de `integrationTest` existen en el proyecto; la ejecución y cobertura efectivas deben registrarse aparte. No se movieron clases ni se modificó el grafo.

### Detalle adicional del inventario en curso

En `client` se observaron entidades y contratos de repositorio para campaña, ciudad, país, región, empresa, establecimiento, sucursal, formato, unidad, usuario, roles, persona y parámetros; `core` contiene implementaciones de servicios/repositorios para esas capacidades. `company` y `catalog` además exponen conectores. La auditoría compartida aparece bajo `common`, y el acceso autorizado se expresa en contratos de `role`, `enterprise` y `subsidiary`. Estos nombres describen la ubicación actual, no una aprobación de propiedad o de acceso transversal.

En `core/src/test` existen pruebas de servicios, repositorios, conectores y auditoría; `core/src/integration-test` contiene pruebas de persona y parámetros. El build también ejecuta `integrationTest` de services. El [inventario detallado](inventario-backend.md) enumera clases y dependencias explícitas entre dominios; los imports cruzados son excepciones candidatas con responsable pendiente de asignación. El análisis estático por imports no cubre referencias completamente calificadas, SQL o reflexión; la revisión de endpoints y el endurecimiento automático de fronteras corresponden a tareas posteriores.

## Piloto de frontera de company (T007 y T011)

Se utiliza JUnit 5 y reflexión, presentes en el build, para comprobar la forma de inyección del `CompanyService`: recibe únicamente `ICompanyConnector`, contrato de `company` en `client`, mediante constructor. No añade dependencia de herramienta ni modifica la API `ICompanyService`. La prueba cubre campos y constructor del servicio piloto, no analiza todos los usos de bytecode ni garantiza el resto de fronteras. El catálogo de imports cruzados y sus responsables pendientes permanecen en el inventario; las reglas generales siguen en T008 y T012.

La prueba falló inicialmente porque no existía el constructor requerido; el cambio pasa el contrato por constructor sin cambiar el método público ni la operación remota. La propiedad técnica propuesta del piloto es `company`, pendiente de confirmación organizacional.

## Grafo Gradle: avance de T008 y T012

`bkp-root-core/build.gradle` obtiene del modelo de Gradle las dependencias directas entre proyectos declaradas en `api`, `implementation`, `compileOnly` y `runtimeOnly`, y las entrega a `ModuleBoundariesTest`. La prueba valida que estén presentes los cuatro proyectos y las aristas conocidas, y detecta ciclos mediante recorrido en profundidad; también ejercita ciclos directos y separados. El grafo se registra como entrada de la tarea para volver a ejecutar el test cuando cambie.

El alcance es el grafo de esas configuraciones principales; no incluye configuraciones personalizadas, dependencias externas, imports entre paquetes, entidades JPA expuestas ni reflejo/SQL. El inventario conserva los accesos cruzados heredados y sus responsables pendientes; T008 y T012 siguen abiertas hasta completar los demás controles. La prueba requiere ejecutarse desde Gradle para recibir el grafo.

## Declaraciones VO: avance de T008 y T012

`ApiShapeInspector`, usado por `ModuleBoundariesTest`, inspecciona bytecode de las clases en `ec.com.smx.bkp.vo` del módulo `bkp-root-vo`, tanto desde un JAR como desde un directorio compilado. Usa ASM incluido en Spring para detectar anotaciones `@Entity` y referencias en declaraciones y firmas genéricas a paquetes de entidad del proyecto. La prueba falla si no encuentra clases para inspeccionar y verifica el detector con DTO de ejemplo y una entidad existente.

No se detectaron violaciones en las declaraciones VO inspeccionadas. El control no inspecciona los controladores, el cuerpo de los métodos, serialización dinámica, entidades que no sigan el paquete `entity` ni dependencias entre dominios; no demuestra por sí solo que toda respuesta HTTP esté libre de entidades JPA. T008 y T012 permanecen abiertas.

### Firmas declaradas de controladores

`ControllerApiInspector` analiza con el parser del JDK los tipos de retorno y parámetros de métodos públicos de los archivos bajo `bkp-root-services/src/main/java/ec/com/smx/bkp/controller`. Detecta referencias a paquetes `entity` del proyecto mediante imports explícitos o nombres completos, incluso en tipos genéricos; rechaza imports de entidad con comodín y falla si no encuentra fuentes o no puede analizarlas. Gradle registra el directorio como entrada de la prueba. Se verificó el detector con ejemplos de retorno y parámetros directos, genéricos y con nombres completos.

No se detectaron entidades declaradas en las firmas públicas de los controladores inspeccionados. Esta revisión no resuelve tipos indirectos, `Object`, serialización dinámica, entidades en otros paquetes, cuerpos de método ni fuentes fuera del directorio indicado. Los accesos a repositorios ajenos y paquetes internos siguen pendientes; no se considera completa la verificación de T008 o T012.

## Referencias directas entre dominios

`DomainBoundaryInspector` analiza las fuentes Java de producci?n de `bkp-root-client` y `bkp-root-core` con el parser del JDK. Detecta imports y nombres completamente calificados que apuntan a `repository` o `internal` de un dominio diferente. El archivo `bkp-root-core/src/test/resources/architecture/legacy-boundaries.txt` registra 19 referencias existentes por archivo y destino; no implica aprobaci?n, y su responsable y plan de retiro permanecen pendientes. Una referencia nueva falla la prueba si no est? registrada. Gradle registra ambos directorios como entradas.

La regla reconoce la convenci?n `ec.com.smx.bkp.<dominio>.(repository|internal)` y distingue tipos e imports con comodín dentro de subpaquetes. Conserva la ruta completa de los imports explícitos, incluidos nombres que no sigan la convención habitual; en imports estáticos registra el tipo al que pertenece el miembro. Para referencias totalmente calificadas dentro del código sigue usando la convención de tipo con mayúscula inicial, por lo que nombres no convencionales pueden no analizarse correctamente. No cubre reflexi?n, SQL, resoluci?n indirecta de tipos, entidades de otros dominios, convenciones distintas ni otros m?dulos. Las tareas T008 y T012 siguen abiertas hasta completar los controles y gestionar las excepciones.

Las pruebas de frontera incluyen dos tipos distintos en un mismo subpaquete, un import con comodín, un import estático y una referencia completamente calificada. El control analiza sintaxis y no resuelve semánticamente los tipos; una excepción registrada no sustituye la revisión arquitectónica.

Se agregó un caso con tipo en minúscula, paquete en mayúscula e import estático para evitar que una excepción heredada agrupe imports distintos. No se modificó el inventario de excepciones.

## Endpoints no públicos: avance de T008 y T012

El inspector de firmas revisa métodos no públicos que declaran `RequestMapping`, `GetMapping`, `PostMapping`, `PutMapping`, `PatchMapping` o `DeleteMapping`, además de los métodos públicos ya inspeccionados. La prueba incluye anotaciones simples y completamente calificadas. Las 14 pruebas de arquitectura y 11 de integración existentes pasaron; los controladores inspeccionados no declararon entidades en las firmas detectadas.

La detección es sintáctica por nombre de anotación: no resuelve anotaciones compuestas, tipos indirectos ni serialización dinámica, y puede producir coincidencias por anotaciones homónimas. T008 y T012 continúan abiertas.

## Tipos declarados con nombre completo (T008/T012)

Además de la regla anterior, el inspector examina tipos declarados en variables y retornos, incluso genéricos, para detectar nombres completamente calificados de clases en minúscula bajo los paquetes `repository` e `internal` de otro dominio. Se verificó con 15 pruebas de arquitectura y 11 de integración existentes.

Esta ampliación no elimina la limitación de las referencias en expresiones, ni cubre reflexión, SQL o resolución indirecta. T008 y T012 continúan abiertas.

## Referencias de tipo en expresiones (T008/T012)

El análisis de tipos completamente calificados en minúscula incluye construcción de objetos, conversiones, `instanceof` y literales de clase. La regresión aprobó 16 pruebas de arquitectura y 11 de integración existentes; el inventario no requirió nuevas excepciones. Otras expresiones, reflexión, SQL y tipos resueltos indirectamente siguen fuera de esta cobertura. T008 y T012 permanecen abiertas.

## Herencia y límites genéricos (T008/T012)

El inspector examina también los tipos completamente calificados de herencia, interfaces, cláusulas `permits` y límites de parámetros genéricos. La prueba nueva de herencia, interfaces y límites genéricos falló antes del ajuste y pasó después; `permits` no tiene un caso específico todavía. La ejecución focalizada aprobó 17 pruebas de arquitectura y 11 de integración existentes, sin nuevas excepciones registradas. El análisis sigue siendo sintáctico y no cubre reflexión, SQL ni resolución indirecta. T008 y T012 continúan abiertas.

## Arreglos y `permits` (T008/T012)

Una prueba cubre `permits` y construcción de arreglos con referencias completamente calificadas en minúscula, además de una referencia del mismo dominio que no debe reportarse. La prueba falló porque no se detectaba el arreglo y pasó después de ampliar el inspector. La regresión aprobó 18 pruebas de arquitectura y 11 de integración existentes, sin excepciones nuevas en el inventario. El análisis sigue siendo sintáctico y no cubre reflexión, SQL o resolución indirecta; T008 y T012 permanecen abiertas.

## Límites genéricos en controladores (T008/T012)

El inspector de firmas comprueba ahora entidades referenciadas en los límites genéricos de métodos públicos o mapeados. Una prueba para entidad importada, nombre completo y tipo ajeno a JPA falló antes del ajuste y pasó después. La regresión aprobó 19 pruebas de arquitectura y 11 de integración existentes. La detección continúa siendo sintáctica y no resuelve tipos indirectos ni serialización dinámica; T008 y T012 siguen abiertas.

## Parámetros genéricos de la clase controladora (T008/T012)

El inspector detecta una entidad referenciada en el límite de un parámetro genérico de la clase cuando el método usa ese parámetro en retorno o argumentos. La prueba también comprueba un método que no usa el parámetro y otro que declara uno propio con el mismo nombre; falló antes del ajuste. La regresión focalizada aprobó 20 pruebas de arquitectura y 11 de integración existentes.

El análisis también sigue cadenas de límites genéricos declarados en la clase y en clases anidadas, respetando el sombreado de parámetros. La prueba correspondiente falló antes del ajuste; la regresión aprobó 21 pruebas de arquitectura y 11 de integración existentes. La inspección sigue siendo sintáctica y no resuelve herencia indirecta, tipos ajenos a las convenciones detectadas ni serialización dinámica. T008 y T012 siguen abiertas.

## Referencias a métodos y constructores (T008/T012)

El inspector revisa el calificador de referencias `::` para reconocer tipos completamente calificados en minúsculas de los paquetes internos o repositorios de otros dominios. Una prueba de referencias a método y constructor, con un control del mismo dominio, falló antes del ajuste y pasó después. El análisis es sintáctico: no resuelve tipos o expresiones indirectas, reflexión ni SQL, y puede señalar expresiones que aparenten ser nombres de tipo.

La ejecución `gradlew.bat :bkp-root-core:test --tests "*ModuleBoundariesTest" --no-daemon` completó 22 pruebas de arquitectura y 17 de integración H2; la integración PostgreSQL optativa quedó omitida. No aparecieron nuevas excepciones en el inventario. T008 y T012 continúan abiertas.

## Sombreado de nombres de entidades (T008/T012)

El inspector de firmas respeta la precedencia de parámetros genéricos de método y clase frente a entidades importadas con el mismo nombre, y continúa detectando las referencias explícitas a entidades. La prueba del falso positivo falló antes de la corrección. La regresión de `ModuleBoundariesTest` aprobó 23 pruebas de arquitectura y 17 pruebas de integración H2; la prueba optativa de PostgreSQL quedó omitida. La inspección sigue siendo sintáctica y no cubre todos los tipos indirectos; T008 y T012 permanecen abiertas.

## Inventario operativo de excepciones (28-12-2026)

La columna responsable identifica el dominio técnico propietario del servicio consumidor; la asignación a una persona o equipo requiere confirmación organizacional. Cada acceso es una excepción temporal, no una aprobación del acoplamiento. Antes de retirarlo debe definirse una operación interna del dominio proveedor que preserve autorización, transacción y bloqueos; después eliminar la entrada del inventario y comprobar la regresión. El inventario cubre referencias sintácticas directas, no SQL dinámico, reflexión ni tipos indirectos.

| Servicio consumidor | Referencia al proveedor | Responsable técnico propuesto |
|---|---|---|
| `CampaignParticipantService` | `ec.com.smx.bkp.user.repository.IUserRepository` | Dominio `campaign` |
| `CampaignService` | `ec.com.smx.bkp.enterprise.repository.IEnterpriseRepository` | Dominio `campaign` |
| `CampaignService` | `ec.com.smx.bkp.subsidiary.repository.ISubsidiaryRepository` | Dominio `campaign` |
| `IdempotentCampaignDraftService` | `ec.com.smx.bkp.enterprise.repository.IEnterpriseRepository` | Dominio `campaign` |
| `IdempotentCampaignDraftService` | `ec.com.smx.bkp.subsidiary.repository.ISubsidiaryRepository` | Dominio `campaign` |
| `CityService` | `ec.com.smx.bkp.country.repository.ICountryRepository` | Dominio `city` |
| `CityService` | `ec.com.smx.bkp.region.repository.IRegionRepository` | Dominio `city` |
| `EnterpriseService` | `ec.com.smx.bkp.country.repository.ICountryRepository` | Dominio `enterprise` |
| `EstablishmentService` | `ec.com.smx.bkp.city.repository.ICityRepository` | Dominio `establishment` |
| `EstablishmentService` | `ec.com.smx.bkp.enterprise.repository.IEnterpriseRepository` | Dominio `establishment` |
| `EstablishmentService` | `ec.com.smx.bkp.format.repository.IFormatRepository` | Dominio `establishment` |
| `EstablishmentService` | `ec.com.smx.bkp.region.repository.IRegionRepository` | Dominio `establishment` |
| `EstablishmentService` | `ec.com.smx.bkp.user.repository.IUserRepository` | Dominio `establishment` |
| `FormatService` | `ec.com.smx.bkp.enterprise.repository.IEnterpriseRepository` | Dominio `format` |
| `FormatService` | `ec.com.smx.bkp.subsidiary.repository.ISubsidiaryRepository` | Dominio `format` |
| `ChannelService` | `ec.com.smx.bkp.enterprise.repository.IEnterpriseRepository` | Dominio `inventory` |
| `InventoryLocationCreateService` | `ec.com.smx.bkp.city.repository.ICityRepository` | Dominio `inventory` |
| `VariantService` | `ec.com.smx.bkp.unit.repository.IUnitRepository` | Dominio `inventory` |
| `RegionService` | `ec.com.smx.bkp.country.repository.ICountryRepository` | Dominio `region` |
| `RoleService` | `ec.com.smx.bkp.enterprise.repository.IEnterpriseRepository` | Dominio `role` |
| `UserRoleAssignmentService` | `ec.com.smx.bkp.subsidiary.repository.ISubsidiaryRepository` | Dominio `role` |
| `UserRoleAssignmentService` | `ec.com.smx.bkp.user.repository.IUserRepository` | Dominio `role` |
| `SubsidiaryService` | `ec.com.smx.bkp.enterprise.repository.IEnterpriseRepository` | Dominio `subsidiary` |
| `UnitService` | `ec.com.smx.bkp.enterprise.repository.IEnterpriseRepository` | Dominio `unit` |

La fuente ejecutable de este inventario es `bkp-root-core/src/test/resources/architecture/legacy-boundaries.txt`. La prueba impide referencias adicionales que el inspector pueda detectar; no elimina las existentes.
