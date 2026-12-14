# Validación TDD integrada de Booking

El flujo completo incluye backend `D:\Mbrion\1\SDD 2\bkp-root` y frontend `D:\Mbrion\1\SDD 2\starterkit`. Aplicar RED → GREEN → REFACTOR en cada repositorio para el mismo criterio, después validar el contrato entre ambos.

Las pruebas descritas son comandos para implementación. La primera línea base se ejecutó el 2026-12-09; resultados y fallos observados se registran a continuación.

## Resultado de línea base: 2026-12-09 (T006)

- Frontend: `npm run build` terminó correctamente con avisos de deprecación de Webpack/Sass. `npm test -- --watch=false` terminó con **9 pruebas fallidas y 15 correctas** de 24. Entre los fallos observados: `StarterComponent` carece de proveedor `ActivatedRoute` en el entorno de prueba, y la prueba de `SessionService` esperaba estado autenticado pero obtuvo `error-perfil`. Son ejemplos observados; revisar la salida completa antes de atribuir una causa a cada fallo.
- Backend: `gradlew.bat test --no-daemon` terminó con error en `:bkp-root-services:test`: **1 prueba fallida de 29** en ese módulo, `BkpRootSpringBootApplicationTest.testApplicationError`, por inicialización de datasource sin driver adecuado. Los módulos client y core ejecutaron pruebas antes de ese fallo; `:bkp-root-core:integrationTest` se ejecutó, pero la suite global no completó todos los módulos/tareas posteriores.
- Las pruebas locales del backend registraron Spring Boot 4.1.2 y Spring 7.0.9. La versión efectiva observada no aprueba la matriz corporativa ni estabiliza los scripts/BOM remotos `HEAD`/`latest`.
- Estado inicial: línea base roja. Los cambios locales preexistentes en backend estaban presentes antes de ejecutar la línea base.

### Reejecución tras corregir las pruebas: 2026-12-09

- Frontend: `npm test -- --watch=false` terminó con **25 pruebas correctas**; se configuraron el router, los iconos y la respuesta simulada del perfil en sus pruebas, y se agregó la verificación del fallo al resolver el perfil. `npm run build` terminó correctamente.
- Backend: `gradlew.bat test --no-daemon` terminó con `BUILD SUCCESSFUL`, incluidas las tareas de integración configuradas por el build. La prueba de `main` verifica la delegación a Spring y `contextLoads` conserva la comprobación del contexto de prueba.
- Alcance: estas ejecuciones comprueban la línea base local; no acreditan conexión con Keycloak o CF reales, autorización entre organizaciones ni concurrencia sobre PostgreSQL. Las decisiones de ambiente y migración compartidos siguen pendientes.

### Fundamentos frontend: 2026-12-09 (T009, T010, T013, T014)

- TDD: las pruebas nuevas fallaron inicialmente por ausencia de los módulos de configuración y estados; después de implementarlos, `npm test -- --watch=false` finalizó con 29 pruebas correctas y `npm run build` terminó correctamente.
- La configuración exige URL de API y datos de Keycloak y rechaza el modo simulado en producción. La configuración productiva versionada sigue vacía: el arranque de producción fallará hasta configurar los valores públicos aprobados. Los archivos de entorno no deben contener secretos.

### Límite piloto backend: 2026-12-09 (T007 y T011)

- La prueba JUnit de `CompanyService` falló inicialmente por ausencia de su constructor con `ICompanyConnector`. Tras aplicar inyección por constructor, `gradlew.bat :bkp-root-core:test --tests '*ModuleBoundariesTest' --tests '*CompanyServiceTest' --no-daemon` finalizó con `BUILD SUCCESSFUL`; el build ejecutó además `:bkp-root-core:integrationTest`.
- La prueba solo verifica la forma de las dependencias del servicio piloto. Las verificaciones generales de ciclos, accesos entre dominios y DTO/JPA siguen pendientes en T008 y T012; no se ha validado una integración externa real.

### Navegación frontend: avance de T019 y T023

- Se agregó una prueba para una opción sin destino: inicialmente falló porque no se anunciaba como deshabilitada y conservaba un lugar en la tabulación. Tras el ajuste, `npm test -- --watch=false` terminó con 30 pruebas correctas y `npm run build` terminó correctamente.
- La prueba también comprueba foco en el botón nativo del submenú y sus atributos; falta comprobar la interacción completa con teclado y revisar todas las superficies activas para cerrar T019 y T023.

### Inicio frontend: T020 y T024

- Las pruebas se escribieron primero y fallaron al faltar el estado de pantalla. Tras el cambio, `npm test -- --watch=false` pasó con 32 pruebas y `npm run build` terminó correctamente. Se cubren el origen simulado, carga, vacío y error.
- Inicio usa la fixture únicamente cuando `modoDatos` se configura explícitamente como `simulado` fuera de producción; de lo contrario presenta vacío hasta disponer de un proveedor real. La integración real sigue pendiente. Las otras pantallas todavía requieren revisión de sus datos demo.

### Selector de adaptadores: T038 y T043

- La prueba falló inicialmente por ausencia del módulo. Tras implementarlo, `npm test -- --watch=false` pasó con 36 pruebas y `npm run build` terminó correctamente.
- El selector valida configuración antes de ejecutar una fábrica y crea únicamente el adaptador elegido; rechaza simulación en producción y configuración incompleta. Es una función disponible para las tareas posteriores: aún no sustituye los datos demo de otras pantallas ni conecta un servicio real, y no modifica la autenticación Keycloak.

### Grafo de proyectos backend: avance de T008 y T012

- Las pruebas del detector se escribieron primero y fallaron al no existir su implementación. `gradlew.bat :bkp-root-core:test --tests '*ModuleBoundariesTest' --no-daemon` pasó tras el cambio e incluyó la tarea de integración configurada por Gradle.
- Tras ampliar los controles de entrada y aristas conocidas, la ejecución focalizada con `-x :bkp-root-core:integrationTest` también pasó. Esta segunda ejecución excluyó integración; el alcance y las restricciones del análisis se documentan en `specs/001-modularizacion-backend-java/contracts/module-boundaries.md`.

### Inventario frontend: T021 y T025

- Las pruebas se escribieron antes del cambio y fallaron por ausencia de la configuración y el estado. Tras implementarlos, `npm test -- --watch=false` pasó con 39 pruebas y `npm run build` terminó correctamente.
- Las vistas ilustrativas se presentan únicamente con simulación explícita fuera de producción. Sin ella aparece estado vacío; carga y error tienen mensajes accesibles. Un estado marcado como real no muestra la fixture. La fuente real y el contrato de inventario siguen pendientes.

### Operación frontend: T022 y T026

- La prueba falló inicialmente al faltar el estado de consulta. Tras implementar los estados y corregir la búsqueda del `ng-template` en la prueba de diálogo, `npm test -- --watch=false` pasó con 42 pruebas y `npm run build` terminó correctamente. La prueba de diálogo lo abre mediante el método del componente y verifica foco y cierre.
- El componente principal muestra sus ejemplos solo en modo simulado explícito fuera de producción; carga, vacío y error tienen mensajes accesibles. Esto no valida una integración operativa real.

### Flujos contextuales de Operación

- Una prueba de acceso directo falló inicialmente porque el componente de flujos mostraba datos y formularios de ejemplo con simulación desactivada. Después de compartir el selector de modo con el componente principal, `npm test -- --watch=false` pasó con 44 pruebas y `npm run build` terminó correctamente. La integración real sigue pendiente.

### Declaraciones VO backend: avance de T008 y T012

- Las pruebas nuevas fallaron al faltar el inspector de bytecode. Después, la primera ejecución de integración falló porque una entidad ficticia de prueba fue descubierta por Hibernate sin identificador; se sustituyó por una entidad existente para probar el detector.
- La reejecución `gradlew.bat :bkp-root-core:test --tests '*ModuleBoundariesTest' --no-daemon` terminó con `BUILD SUCCESSFUL`, incluida la tarea de integración configurada por el build. El control inspecciona declaraciones VO; las limitaciones y controles pendientes se describen en `specs/001-modularizacion-backend-java/contracts/module-boundaries.md`.

### Buscador frontend: T039 y T044

- Las pruebas se escribieron primero y fallaron por ausencia de la configuración del buscador. Tras integrar el selector, `npm test -- --watch=false` pasó con 47 pruebas y `npm run build` terminó correctamente.
- La prueba verifica conservación de selección y criterios entre vistas, origen simulado y ausencia de solicitudes HTTP durante la consulta y selección. En modo real se informa que inventario no está conectado; no hay reserva ni disponibilidad real. Los filtros por ubicación y fechas se conservan en pantalla, pero su aplicación al inventario requiere el contrato y servicio reales.

### Retornos de controladores: avance de T008 y T012

- Las pruebas se escribieron primero y fallaron porque no existía el inspector. Tras implementarlo con el parser del JDK, `gradlew.bat :bkp-root-core:test --tests '*ModuleBoundariesTest' --no-daemon` terminó con `BUILD SUCCESSFUL`, incluida la tarea de integración del módulo.
- Se inspeccionaron 34 archivos bajo el directorio de controladores; los tipos de retorno públicos no declararon entidades del proyecto. Los ejemplos de prueba detectan retornos genéricos y nombres completos. La inspección estática no valida respuestas dinámicas ni accesos a persistencia ajena; T008 y T012 siguen abiertas.

### Reportes frontend: avance de T041 y T047

- Las pruebas fallaron inicialmente al faltar la configuración de la pantalla. Tras integrar la selección explícita de modo, `npm test -- --watch=false` pasó con 50 pruebas y `npm run build` terminó correctamente.
- En modo real la pantalla informa que el servicio no está conectado y no muestra cifras ficticias; la simulación se rechaza en producción. La interfaz recuerda que los estados comercial, operativo y financiero son independientes. T041 y T047 permanecen abiertas: todavía faltan pruebas funcionales de esa independencia con contratos y datos aplicables, sin inventar estados o fórmulas.

## Preparar el repositorio

```powershell
Set-Location 'D:\Mbrion\1\SDD 2\starterkit'
npm ci
```

Usar Node/npm compatibles con el lockfile y versión Angular del proyecto; documentar la matriz aprobada al validar CI. No guardar secretos en archivos de entorno versionados.

## Ciclo RED → GREEN → REFACTOR

1. Seleccionar criterio de aceptación y ruta/componente actual.
2. Agregar primero prueba Jasmine para el servicio/estado de componente/guard/interceptor correspondiente.
3. Ejecutar la prueba y confirmar fallo esperado (RED).
4. Hacer implementación mínima y pasarla (GREEN).
5. Refactorizar sin perder comportamiento; ejecutar pruebas de regresión del área.
6. Validar teclado, foco y lectura accesible de estados visibles.
7. Comprobar build y revisar diff/fixtures para impedir secretos, contratos inventados o modo demo productivo.

## Comandos

```powershell
npm test -- --watch=false
npm run build
```

`npm test` corre Angular CLI/Karma según scripts actuales. Si el navegador/headless no está disponible en CI, acordar configuración de runner; no cambiar framework de pruebas sin decisión.

## Escenarios prioritarios

- Keycloak: ruta protegida sin sesión, retorno, token vencido/renovación fallida, perfil y preferencias; mocks de negocio no sustituyen auth.
- Adaptadores: éxito, vacío, indisponibilidad, denegación y conflicto con fixture seleccionada explícitamente; mock rechazado en modo producción.
- Buscador/campaña: filtros/selección preservados entre vistas; selección y cotización no cambian inventario.
- Reserva/envío: el estado “confirmado/enviado” solo aparece tras respuesta válida; doble submit protegido conforme a contrato.
- UI transversal: carga/vacío/error/denegación/conflicto/reintento, teclado, foco de diálogo y errores asociados.
- Regresión de rutas existentes: Inicio, perfil, buscador, campañas, inventario, operación y reportes.

Para integración real, usar contratos y ambiente de prueba aprobados. Ningún test con fixture demuestra persistencia, autorización, concurrencia ni disponibilidad del proveedor.

## Backend y recorrido integrado

Prerrequisitos: JDK y Gradle compatibles según matriz aprobada, acceso a dependencias corporativas, PostgreSQL de pruebas y Keycloak configurados sin secretos en repositorio. Confirmar versión efectiva de Spring Boot y tarea de integración corporativa.

```powershell
Set-Location 'D:\Mbrion\1\SDD 2\bkp-root'
.\gradlew.bat test
.\gradlew.bat :bkp-root-core:test
.\gradlew.bat :bkp-root-services:test
```

1. Escribir prueba unitaria Java del caso de uso y prueba de contrato API; confirmar el fallo esperado. Implementar y refactorizar conservando la separación de dominios y DTO.
2. Escribir prueba de componente/servicio Angular para el mismo contrato y estados; implementar el consumo sobre la pantalla existente.
3. Con ambiente aprobado y ambos repositorios ejecutados según sus README, comprobar sesión real, respuesta API, persistencia y denegación por capacidad/alcance. Los comandos de arranque exactos dependen de la configuración de cada ambiente.
4. En DEV-10 ejecutar la suite de integración contra PostgreSQL real: dos confirmaciones concurrentes, límite de capacidad, idempotencia y conservación del estado anterior ante fallo. Confirmar previamente la tarea de integración efectiva, configurada parcialmente desde scripts remotos.
5. Registrar versiones, ambiente, resultados y limitaciones; no marcar completa una integración validada únicamente con mocks. Los servicios externos y objetivos de carga requieren aprobación y disponibilidad.

## Avance de campañas: modo de datos (2026-12-09)

La pantalla selecciona explícitamente el modo de datos: en modo real informa que el servicio de campañas no está conectado y no presenta los ejemplos; en modo simulado identifica los datos y conserva deshabilitadas la generación y confirmación reales. Las pruebas comprueban que la vista previa no realiza solicitudes HTTP, rechazan rangos temporales solapados y verifican el rechazo del modo simulado en producción. `npm test -- --watch=false`: 54 pruebas correctas; `npm run build`: compilación correcta.

El solapamiento local no sustituye la comprobación de disponibilidad ni el tratamiento de conflictos del backend. T040 y T045 siguen pendientes de pruebas de conflicto de servicio y confirmación autorizada según contrato.

## Adaptador local de operación (T042 y T046)

Los datos de ejemplo de planes, tareas, equipo y plantillas se consultan a través de `operacion-adaptador.ts`. La simulación puede reproducir un fallo inicial y un reintento de consulta; el adaptador no expone envíos ni persistencia. El modo real retorna vacío hasta integrar un servicio. Las pruebas cubren el fallo y reintento del adaptador, no un reintento del servicio real ni una acción en pantalla. `npm test -- --watch=false`: 56 pruebas correctas; `npm run build`: compilación correcta.

## Interceptor de sesión: caracterización T029

Las pruebas verifican el token renovado para GET/PUT de preferencias y POST de perfil; destinos externos, un origen similar, otra ruta y un método no permitido no reciben el token del interceptor. También verifican que no se envíe la petición protegida si falta sesión, falla la renovación o no hay token. `npm test -- --watch=false`: 60 pruebas correctas; `npm run build`: compilación correcta. Son pruebas con Keycloak simulado y no verifican redirecciones HTTP ni autorización real del backend. T034 sigue pendiente de la lista de API aprobada.

## Sesión y retorno local (T028 y T033)

Las pruebas caracterizan `check-sso`, PKCE S256, retorno a una ruta local con consulta y fragmento, rechazo de destinos externos, fallo de inicio y fallo de renovación. También comprueban que el guard redirige los errores y no vuelve a iniciar sesión ante un fallo de perfil. La implementación existente satisfizo estos casos, por lo que no requirió cambios. `npm test -- --watch=false`: 65 pruebas correctas; `npm run build`: compilación correcta. Keycloak y el servicio de perfil se simulan; la verificación con servicios reales permanece en T037.

## Perfil y preferencias: respuestas de acceso (T030 y T035)

La pantalla distingue 401 y 403 al cargar, guardar y recuperar preferencias antes de guardar. En ambos casos bloquea edición y reenvío, informa al usuario y conserva los cambios locales pendientes; los errores de conectividad mantienen el flujo de reintento previo. Las pruebas usan respuestas simuladas; no acreditan permisos ni sesión con servicios reales. `npm test -- --watch=false`: 70 pruebas correctas; `npm run build`: compilación correcta. La edición de datos personales continúa delegada a la cuenta de Keycloak.

## Capacidad y alcance por concesión (T031)

`CapacityScopeAuthorizationTest` ejercita el servicio y repositorio JPA con H2 aislado, dos empresas, tres filiales y roles de lectura y modificación combinados. Verifica concesiones positivas y denegaciones cuando capacidad y filial corresponden a roles distintos, cuando la empresa no coincide y para otro sujeto. `./gradlew.bat :bkp-root-core:test --tests '*CapacityScopeAuthorizationTest' --no-daemon`: prueba y tareas de integración asociadas correctas. Es una caracterización local del código existente; no verifica PostgreSQL, la matriz CF ni seguridad REST. T032 y T036 siguen pendientes.

## Autorización REST de campañas (T032)

`AuthorizationContractTest` verifica con MockMvc el filtro Keycloak local, el controlador, el servicio y la política: 401 sin token, 403 al denegar creación y 404 para una campaña visible por identificador cuando se deniega su alcance. El decodificador JWT, el repositorio y la decisión de capacidad se simulan; no demuestra la integración con Keycloak ni con una base real. La configuración de prueba usa un perfil exclusivo para no alterar otros contextos. `./gradlew.bat :bkp-root-services:test --tests '*AuthorizationContractTest' --no-daemon`: tres pruebas REST y doce pruebas de integración asociadas correctas. T036 sigue sujeta a la matriz y los claims aprobados.

## Navegación: submenú deshabilitado (avance T019/T023)

Una opción del menú vertical que se deshabilita cierra su submenú, expone `aria-expanded=false` y deja de renderizar destinos hijos; la prueba reproduce primero el estado abierto. `npm test -- --watch=false`: 71 pruebas correctas; `npm run build`: compilación correcta. Este control de interfaz no reemplaza autorización backend. T019 y T023 siguen abiertas para completar la navegación por teclado y la revisión de superficies activas.

## Reportes demo: estados separados (T041 y T047)

Los filtros de ejemplo mantienen controles independientes para estado comercial, estado operativo y facturación; limpiar restablece cada uno. El desglose heredado con estados mezclados queda identificado como clasificación pendiente. Las cifras son fijas y los filtros solo preparan una consulta: no se simula que modifiquen indicadores ni que facturación implique pago. `npm test -- --watch=false`: 72 pruebas correctas; `npm run build`: compilación correcta. Las fuentes, fórmulas, filtros efectivos y alcance reales corresponden a DEV-15 y permanecen pendientes.

## Servicio de catálogos: inyección por constructor

`CatalogService` recibe `ICatalogConnector` por constructor y conserva la consulta existente. La prueba de constructor falló antes del cambio y después pasó junto con la prueba de consulta, las pruebas de fronteras y las pruebas de integración asociadas: `./gradlew.bat :bkp-root-core:test --tests '*CatalogServiceTest' --tests '*ModuleBoundariesTest' --no-daemon`. Esto no valida el conector externo ni completa las reglas y permisos de DEV-03.


### Evidencia parcial de accesibilidad de reportes (T165)

- Los campos inicial y final del periodo de consulta y de cada periodo comparado tienen nombres accesibles diferenciados. La prueba de componente comprobó los seis atributos `aria-label`: primero falló y luego pasó tras el ajuste. `npm test -- --watch=false --include='**/reportes.component.spec.ts'`: 5 pruebas aprobadas; `npm run build`: correcto.
- Esta comprobación no sustituye la revisión completa de teclado, foco, errores ni una validación con lector de pantalla. T165 permanece pendiente.


### Evidencia local del conector de catálogos

- `CatalogConnectorTest` utiliza `MockRestServiceServer` y los convertidores HTTP de Spring para deserializar una respuesta JSON simulada como `List<CatalogVo>`. El cliente inyectable se limita al constructor de paquete; Spring conserva el constructor público predeterminado.
- `gradlew.bat :bkp-root-core:test --tests "*CatalogConnectorTest" --tests "*CatalogServiceTest" --no-daemon`: cuatro pruebas seleccionadas y 11 pruebas de integración aprobadas. No verifica el servicio externo ni su contrato real. Las tareas de integración y autorización asociadas siguen pendientes de sus dependencias.


### Evidencia parcial de accesibilidad del buscador (T165)

- Las acciones de añadir y quitar identifican el espacio afectado mediante nombres accesibles, tanto en los resultados como en la selección. La prueba falló antes del cambio y pasó después; `npm test -- --watch=false --include='**/buscador.component.spec.ts'`: 4 pruebas aprobadas. `npm run build`: correcto.
- Sigue pendiente la revisión completa de teclado, foco, errores y lector de pantalla.


### Evidencia parcial de navegación (T019 y T023)

- Al sustituir un elemento de menú abierto por otro sin ruta, el nuevo submenú se inicia cerrado y `aria-expanded` refleja ese estado. La prueba reprodujo el fallo y pasó tras la corrección. `npm test -- --watch=false --include='**/nav-item.component.spec.ts'`: 5 pruebas aprobadas; `npm run build`: correcto.
- T019 y T023 permanecen abiertas: queda por comprobar la navegación real por teclado y revisar las demás superficies de navegación.


### Evidencia parcial de rangos de campaña (T040 y T045)

- La vista previa rechaza fechas no válidas y conserva los rangos previamente preparados. La prueba reprodujo el reemplazo incorrecto y pasó tras el ajuste; verifica también que no hay solicitudes HTTP. `npm test -- --watch=false --include='**/campanas.component.spec.ts'`: 5 pruebas aprobadas; `npm run build`: correcto.
- T040 y T045 siguen abiertas: falta validar el conflicto y la confirmación contra los contratos y servicios reales aprobados. Esta comprobación solo cubre el borrador local.


### Evidencia parcial de fronteras de API (T008 y T012)

- `ControllerApiInspector` revisa también parámetros de métodos públicos: tipos importados, genéricos y nombres completos del paquete `entity`. La prueba nueva falló antes del cambio; los controladores inspeccionados no presentan estas referencias directas.
- `gradlew.bat :bkp-root-core:test --tests "*ModuleBoundariesTest" --no-daemon`: 13 pruebas de arquitectura y 11 de integración aprobadas. Los tipos indirectos, la serialización dinámica y otras rutas o paquetes no quedan cubiertos; T008 y T012 siguen abiertas.


### Evidencia parcial de fechas de cotización y programación

- Las vistas temporales distinguen fechas no válidas de fechas en orden incorrecto y presentan mensajes diferentes. La prueba cubre ambos cálculos sin solicitudes HTTP; la primera ejecución falló por faltar los estados nuevos. `npm test -- --watch=false --include='**/campanas.component.spec.ts'`: 6 pruebas aprobadas; `npm run build`: correcto.
- El flujo continúa en modo demostración y la validación frente a servicios reales permanece pendiente.


### Evidencia parcial de configuración y simulación (T166)

- La validación exige que `production` sea booleano; rechaza indicadores ausentes y valores de otro tipo antes de seleccionar el adaptador. La prueba reprodujo la aceptación previa de valores falsy y pasó tras la corrección. `npm test -- --watch=false`: 78 pruebas aprobadas; `npm run build`: correcto.
- La revisión posterior de T166 y sus pendientes están registrados más adelante. La validación confía en el valor de entorno suministrado y no demuestra por sí sola la configuración de despliegue.


### Evidencia parcial de integridad del grafo Gradle (T008 y T012)

- La lectura del grafo rechaza dependencias vacías o referencias a proyectos no incluidos; la prueba falló antes del ajuste. El grafo declarado del proyecto pasó la verificación. `gradlew.bat :bkp-root-core:test --tests "*ModuleBoundariesTest" --no-daemon`: 13 pruebas de arquitectura y 11 pruebas de integración aprobadas.
- La verificación se limita al grafo de proyectos proporcionado por Gradle y a las configuraciones registradas. T008 y T012 permanecen abiertas para los demás límites pendientes.


### Evidencia local del conector de empresas (DEV-03)

- `CompanyConnectorTest` usa `MockRestServiceServer` para comprobar método, URL, cabecera simulada, código de empresa en JSON y deserialización de la respuesta. Se conserva el constructor público para Spring y se permite suministrar un cliente en pruebas.
- `gradlew.bat :bkp-root-core:test --tests "*CompanyConnectorTest" --tests "*CompanyServiceTest" --no-daemon`: 3 pruebas seleccionadas y 11 pruebas de integración aprobadas. El servicio externo, sus permisos y contrato real siguen sin verificarse; DEV-03 permanece abierto.


### Revisión transversal de configuración y dependencias (T166)

- Se revisaron `src/environments/`, `docs/sdd-mocks/` y `BACK/build.gradle`. Una búsqueda local por nombres comunes de credenciales no halló coincidencias en esos archivos; este patrón limitado no sustituye un escáner de secretos.
- La configuración de producción declara modo real. El bloqueo de simulación y la exigencia de indicador booleano se cubren con las pruebas de configuración previamente registradas; falta verificar el entorno desplegado.
- Las fixtures están documentadas como ficticias; sus 13 escenarios se leen como JSON y sus 4 referencias apuntan a secciones existentes. Se eliminó un BOM y se repararon textos dañados. No se encontraron referencias a estos archivos en `src` ni en `angular.json`.
- `npm audit --omit=dev --json`: 0 vulnerabilidades reportadas para dependencias de producción en la fecha de revisión; excluye dependencias de desarrollo y depende de los datos del registro. En backend se observaron 9 referencias a scripts remotos o sus variables y un BOM `latest`: permanecen como riesgos de reproducibilidad. No se ejecutó un escaneo de vulnerabilidades del backend; queda pendiente acordar y ejecutar la herramienta de T018.


### Evidencia parcial de navegación con parámetros (T019 y T023)

- El menú identifica la sección activa cuando la URL incluye parámetros o fragmento; la prueba reprodujo el fallo anterior. `npm test -- --watch=false --include='**/nav-item.component.spec.ts'`: 6 pruebas aprobadas; `npm run build`: correcto. La verificación real por teclado sigue pendiente.


### Evidencia local de respuestas incompletas en conectores (DEV-03)

- Los conectores de empresa y catálogo emiten una excepción explícita cuando falta el cuerpo; catálogo también rechaza `data` nulo y acepta `data: []`. Las pruebas locales reprodujeron el fallo previo y verificaron estas diferencias con respuestas simuladas.
- `gradlew.bat :bkp-root-core:test --tests "*CompanyConnectorTest" --tests "*CatalogConnectorTest" --no-daemon`: 8 pruebas seleccionadas y 11 pruebas de integración aprobadas. La interpretación de cuerpo ausente como error es provisional y debe contrastarse con el contrato real de CF, incluido el caso 204; no se ha validado el mapeo HTTP final ni el servicio externo.


### Selección uniforme de adaptadores locales

- Inventario y Operación usan el mismo selector validado que las demás pantallas; sus proveedores rechazan el modo simulado en producción incluso al usarse fuera del arranque general. La prueba falló antes del ajuste. `npm test -- --watch=false`: 80 pruebas aprobadas; `npm run build`: correcto. La configuración del entorno real de despliegue sigue pendiente de verificación.


### Regresión general y calidad (T167, 10-12-2026)

- Frontend: `npm test -- --watch=false`, 80 pruebas aprobadas; `npm run build`, correcto.
- Backend: `gradlew.bat test --no-daemon`, correcto para las tareas de pruebas e integración configuradas (algunas sin fuentes o actualizadas). Esta ejecución precedió únicamente a retirar tres imports no usados; la compilación posterior de `bkp-root-client` fue correcta.
- `gradlew.bat build --no-daemon` falló en `:bkp-root-client:pmdMain` con 206 avisos; tras retirar tres imports no utilizados, `:bkp-root-client:pmdMain` sigue fallando con 203. El informe inicial agrupaba 177 en `CommentRequired`, 9 en `DataClass`, 8 en orden de campos, 6 en `ImplicitFunctionalInterface` y 3 en nombres booleanos. Debe revisarse cada regla y propiedad sin suprimir hallazgos indiscriminadamente.
- El `build` ejecutó la tarea `installGitHooks` configurada por scripts Gradle remotos. T167 continúa pendiente hasta lograr un build completo y actualizar la evidencia de integraciones reales.


### Avance de PMD en contratos de campaña (T167)

- Se movió la declaración abstracta de identificador de `CatalogAuditEntity` después de los campos y se documentaron los contratos de campaña, contactos y participantes. No se alteraron reglas PMD.
- `:bkp-root-client:pmdMain` pasó de 203 a 162 hallazgos, pero sigue fallando. `:bkp-root-core:test --tests "*ModuleBoundariesTest" --no-daemon`: 13 pruebas de arquitectura y 11 de integración aprobadas. T167 sigue abierta.


### Avance de calidad en módulos cliente y core (T167)

- `:bkp-root-client:pmdMain --no-daemon`: correcto tras documentar contratos, eliminar imports genéricos y revisar los hallazgos restantes. Se aplicaron 18 supresiones puntuales justificadas: nueve `DataClass` en entidades JPA o superclases mapeadas, seis `ImplicitFunctionalInterface` en contratos de inyección que pueden evolucionar y tres `BooleanGetMethodName` para conservar compatibilidad de propiedades JavaBean. Las reglas siguen activas para el resto del código.
- `gradlew.bat build --no-daemon`: el cliente compiló, pasó sus pruebas y su análisis; el build falló en `:bkp-root-core:pmdMain` con 182 hallazgos: 84 de documentación, 42 de llaves, 37 de tipos explícitos, 10 de visibilidad, 7 de parámetros no usados y 2 de otras reglas. Durante esta ejecución también pasaron las pruebas e integraciones ejecutadas del core.
- Gradle volvió a ejecutar `installGitHooks`. T167 sigue abierta por el análisis del core, los módulos posteriores y la validación de servicios reales.


### Avance de PMD en asignación de roles (T167)

- `UserRoleAssignmentService` ahora usa tipos explícitos, llaves en las condiciones y documentación de clase y constructor. `:bkp-root-core:pmdMain` continúa fallando, con 172 hallazgos frente a los 182 anteriores; no se cambiaron las reglas PMD.
- `:bkp-root-core:test --tests "*CapacityScopeAuthorizationTest" --no-daemon`: prueba de aislamiento por capacidad y alcance y 11 pruebas de integración aprobadas. Estas pruebas no cubren directamente todas las operaciones del servicio modificado. T167 permanece abierta.


### Avance de PMD y caracterización de unidades (T167)

- Se caracterizaron antes y después del ajuste dos casos de `UnitService`: búsqueda demasiado larga sin consultar repositorios y lectura sin alcance que devuelve 404 sin consultar unidades. Se añadieron tipos explícitos, llaves y documentación sin cambiar la lógica.
- `:bkp-root-core:test --tests "*UnitServiceTest" --no-daemon`: 2 pruebas unitarias y 11 de integración aprobadas. `:bkp-root-core:pmdMain` sigue fallando, con 165 hallazgos frente a los 172 anteriores; T167 permanece abierta. Las pruebas no cubren todas las operaciones del servicio.


### Documentación de declaraciones del núcleo (T167)

- Se documentaron 62 declaraciones de clases y constructores en 44 archivos del núcleo; se respetaron firmas y reglas PMD. La compilación del módulo pasó.
- `:bkp-root-core:pmdMain` sigue fallando con 103 hallazgos frente a 165 anteriores: 34 de llaves, 32 de tipos explícitos, 18 de documentación, 10 de visibilidad, 7 de parámetros y 2 de otras reglas. `:bkp-root-core:test --tests "*ModuleBoundariesTest" --no-daemon`: 13 pruebas de arquitectura y 11 de integración aprobadas. T167 permanece abierta.


### Avance de PMD en autorización (T167)

- Se documentaron métodos de `CampaignAccessPolicy` y se aclararon tipos y llaves en la política de campañas y servicios de empresas, filiales y capacidades. `:bkp-root-core:pmdMain` sigue fallando, con 92 hallazgos frente a 103 anteriores.
- `:bkp-root-services:test --tests "*AuthorizationContractTest" --no-daemon`: 3 pruebas REST de autorización y 12 pruebas de integración ejecutadas y aprobadas. Estas pruebas no cubren todas las operaciones de los cuatro componentes. T167 continúa abierta.

### Validación de paginación de campañas (T167)

- Se incorporaron llaves a las validaciones existentes de los repositorios de contactos y participantes, sin modificar las condiciones ni la excepción.
- `:bkp-root-core:test --tests "*CampaignPaginationValidationTest" --no-daemon` aprobó antes y después del cambio: 2 pruebas verifican cuatro formas de paginación inválida y ausencia de consultas; también se ejecutaron 11 pruebas de integración existentes. Las consultas válidas no se cubren con estas pruebas.
- `:bkp-root-core:pmdMain` continúa fallando con 90 hallazgos frente a 92 anteriores. T167 permanece abierta.

### Navegación con el router de Angular (T019)

- La prueba del menú comprueba con rutas de prueba y el router real que el enlace habilitado llega a `/starter` y que, después de deshabilitarlo, su activación no cambia la ruta.
- `npm test -- --watch=false --include="**/nav-item.component.spec.ts"`: 7 pruebas aprobadas en Chrome; `npm run build`: correcto. La activación se realizó mediante clic programático, no con teclado físico. T019 y T023 siguen abiertas para verificar navegación real por teclado y revisar las demás superficies.

### Consultas paginadas de campañas (T167)

- Se incorporaron tipos explícitos a las listas de contactos y participantes, conservando las consultas. Se amplió la caracterización con consultas JPA simuladas: comprueba el parámetro de campaña, límites, contenido y total para páginas válidas. No verifica el SQL ni aislamiento en una base real.
- `:bkp-root-core:test --tests "*CampaignPaginationValidationTest" --no-daemon`: 4 pruebas específicas y 11 de integración existentes aprobadas antes y después del cambio. `:bkp-root-core:pmdMain` falló con 88 hallazgos frente a 90 anteriores; T167 continúa abierta.

### Participantes elegibles y PMD (T167)

- Se agregaron tipos y llaves explícitos en `EligibleCampaignUserRepository`, conservando las consultas y condiciones existentes.
- `:bkp-root-core:test --tests "*EligibleCampaignUserRepositoryTest" --no-daemon`: 3 pruebas de parámetros y validación con JPA simulado y 11 pruebas de integración existentes aprobadas antes y después. Se comprobaron los parámetros de alcance y el escape de búsqueda; no se valida el aislamiento en base real ni la matriz aprobada.
- `:bkp-root-core:pmdMain` sigue fallando con 82 hallazgos frente a 88 anteriores. T167 permanece abierta.

### Página activa accesible en navegación (T019/T023)

- Los enlaces internos activos anuncian `aria-current="page"` mediante `RouterLinkActive`; al deshabilitar un enlace activo se retira el atributo. La prueba con el router de Angular falló inicialmente por la ausencia del atributo y pasó después del cambio.
- `npm test -- --watch=false --include="**/nav-item.component.spec.ts"`: 7 pruebas aprobadas en Chrome. `npm run build`: correcto. Quedan pendientes la interacción con teclado físico, la revisión de las demás superficies y la validación con lector de pantalla; T019, T023 y T165 siguen abiertas.

### Estado activo con parámetros de URL (T019/T023)

- El enlace interno conserva el estado activo y `aria-current="page"` cuando la ruta exacta incluye parámetros o fragmento; una ruta hija distinta no se marca como página actual. La prueba con el router falló antes del ajuste y pasó después.
- `npm test -- --watch=false --include="**/nav-item.component.spec.ts"`: 7 pruebas aprobadas; `npm run build`: correcto. T019, T023 y T165 siguen abiertas para la revisión completa de teclado, superficies y lector de pantalla.

### Repositorio de unidades (T167)

- Se usaron tipos y bloques explícitos en `UnitRepository`, conservando consultas y condiciones. Las pruebas con consultas simuladas cubren paginación inválida, parámetros de empresa, escape de búsqueda y exclusión de una unidad al comprobar códigos.
- `:bkp-root-core:test --tests "*UnitRepositoryTest" --no-daemon`: 3 pruebas específicas y 11 de integración existentes aprobadas antes y después. Las pruebas del repositorio no comprueban aislamiento ni consultas contra PostgreSQL.
- `:bkp-root-core:pmdMain` sigue fallando con 76 hallazgos frente a 82 anteriores. T167 permanece abierta.

### Protección de identidad (T167)

- Se aclararon tipos, bloques y documentación de `UserIdentityGuard`, sin cambiar las consultas ni la política de identidad. Tres pruebas con JPA simulado cubren rechazo sin transacción, conflicto por duplicados y exclusión opcional.
- `:bkp-root-core:test --tests "*UserIdentityGuardTest" --no-daemon`: 3 pruebas específicas y 11 de integración existentes aprobadas antes y después. No se verificaron el bloqueo real ni la concurrencia en PostgreSQL.
- `:bkp-root-core:pmdMain` continúa fallando con 72 hallazgos frente a 76 anteriores; T167 sigue abierta.

### Firmas de endpoints no públicos (T008/T012)

- El inspector de controladores revisa también firmas de métodos no públicos con anotaciones HTTP estándar de Spring. La prueba detecta entidades en parámetros y retornos; falló antes del ajuste y pasó después.
- `:bkp-root-core:test --tests "*ModuleBoundariesTest" --no-daemon`: 14 pruebas de arquitectura y 11 de integración existentes aprobadas; no se detectaron entidades declaradas en las firmas inspeccionadas. El análisis sintáctico no resuelve anotaciones compuestas, tipos indirectos o serialización dinámica. T008 y T012 siguen abiertas.

### Tipos con nombre completo en fronteras (T008/T012)

- El inspector reconoce referencias completamente calificadas con nombre de clase en minúscula en tipos declarados de campos, variables, parámetros, retornos y genéricos. La prueba falló antes del cambio y pasó después.
- `:bkp-root-core:test --tests "*ModuleBoundariesTest" --no-daemon`: 15 pruebas de arquitectura y 11 pruebas de integración existentes aprobadas; el inventario heredado no registra nuevas referencias en las fuentes analizadas. Las expresiones, reflexión, SQL y resolución indirecta siguen fuera del alcance de este ajuste; T008 y T012 permanecen abiertas.

### Referencias de tipo en expresiones (T008/T012)

- El inspector detecta nombres de tipo completamente calificados en minúscula en construcciones, conversiones, `instanceof` y literales de clase. La prueba de los cuatro casos falló antes del ajuste y pasó después.
- `:bkp-root-core:test --tests "*ModuleBoundariesTest" --no-daemon`: 16 pruebas de arquitectura y 11 pruebas de integración existentes aprobadas. No se detectaron referencias adicionales fuera del inventario para las fuentes analizadas. Persisten limitaciones en otras expresiones, reflexión, SQL y resolución indirecta; T008 y T012 siguen abiertas.

### Valores extremos en composición de ejemplo (T165)

- La vista demo de campaña no muestra importes infinitos cuando el cálculo de canje se desborda: presenta un aviso con `role="alert"`. La prueba del importe extremo falló antes del cambio y pasó después; también verifica una distribución ordinaria y ausencia de peticiones HTTP.
- `npm test -- --watch=false --include="**/campanas.component.spec.ts"`: 7 pruebas aprobadas; `npm run build`: correcto. No valida una política financiera ni cálculos reales; la revisión integral de accesibilidad T165 sigue abierta.

### Valores extremos en programación de ejemplo (T165)

- La vista demo evita mostrar totales o diferencias infinitos para importes extremos y presenta un aviso con `role="alert"`. La prueba falló antes del cambio y pasó después; comprueba importes ordinarios, extremos, el aviso y ausencia de peticiones HTTP.
- `npm test -- --watch=false --include="**/campanas.component.spec.ts"`: 8 pruebas aprobadas; `npm run build`: correcto. No valida reglas financieras reales ni precisión monetaria de producción; T165 sigue abierta.

### Repositorios de roles (T167)

- Se incorporaron tipos y bloques explícitos a los repositorios de capacidades y asignaciones sin cambiar sus consultas. Las pruebas JPA simuladas cubren rechazo de paginación abierta y parámetros de asignación con y sin filial.
- `:bkp-root-core:test --tests "*RoleRepositoriesTest" --no-daemon`: 3 pruebas específicas y 11 de integración existentes aprobadas antes y después. No se comprueban consultas ni aislamiento sobre base real o matriz de permisos aprobada.
- `:bkp-root-core:pmdMain` continúa fallando con 66 hallazgos frente a 72 anteriores. T167, T036 y T037 siguen abiertas.

### Consultas de alcance autorizado (T167)

- Se aclararon tipos y bloques en los repositorios de empresas y filiales autorizadas sin modificar sus consultas. Las pruebas con JPA simulado verifican los parámetros de identidad, capacidad y alcance y el rechazo de paginación abierta.
- `:bkp-root-core:test --tests "*AuthorizedScopeRepositoriesTest" --no-daemon`: 3 pruebas específicas y 11 de integración existentes aprobadas antes y después. No validan consultas o aislamiento en base real ni sustituyen la matriz aprobada.
- `:bkp-root-core:pmdMain` sigue fallando con 58 hallazgos frente a 66 anteriores; T167, T036 y T037 permanecen abiertas.

### Documentación de operaciones compartidas (T167)

- Se documentaron 12 declaraciones de auditoría, bloqueo transaccional y operaciones de catálogo; no se modificó el comportamiento. `:bkp-root-core:test --tests "*CatalogServiceTest" --no-daemon`: 2 pruebas de catálogo y 11 pruebas de integración existentes aprobadas. Estas pruebas no cubren todas las operaciones documentadas.
- `:bkp-root-core:pmdMain` continúa fallando con 46 hallazgos frente a 58 anteriores. T167 sigue abierta.

### Visibilidad de constructores (T167)

- Se documentó la visibilidad de paquete de 10 constructores utilizados para inyectar colaboradores en pruebas, sin modificar firmas ni comportamiento. `:bkp-root-core:test --tests "*CompanyConnectorTest" --tests "*CatalogConnectorTest" --tests "*UnitServiceTest" --no-daemon`: 10 pruebas seleccionadas y 11 de integración existentes aprobadas; no cubren todos los constructores.
- `:bkp-root-core:pmdMain` sigue fallando con 36 hallazgos frente a 46 anteriores. T167 permanece abierta.

### Bloques explícitos en el núcleo (T167)

- Se añadieron llaves a 15 condiciones existentes en servicios de campañas, identidad, filiales y dependencias, sin cambiar condiciones ni excepciones. `:bkp-root-core:test --no-daemon`: 109 pruebas del conjunto principal y 11 de integración aprobadas; las pruebas no cubren necesariamente todas las ramas modificadas ni sustituyen PostgreSQL y permisos reales.
- `:bkp-root-core:pmdMain` sigue fallando con 21 hallazgos frente a 36 anteriores. T167 permanece abierta.

### PMD del núcleo y build de servicios (T167)

- Se hicieron explícitos los tipos en consultas y servicios, se retiraron parámetros privados no utilizados y se agruparon los datos y referencias del establecimiento en tipos privados; se conserva el orden de las validaciones. `:bkp-root-core:test --no-daemon`: 109 pruebas principales y 11 de integración aprobadas. Estas no cubren necesariamente todas las ramas ni validan PostgreSQL o permisos reales.
- `:bkp-root-core:pmdMain --no-daemon`: aprobado, sin hallazgos frente a 21 anteriores. La configuración PMD sigue emitiendo advertencias por exclusiones sin coincidencia, regla duplicada y `LoosePackageCoupling` sin configuración.
- `gradlew.bat build --no-daemon`: falló en `:bkp-root-services:pmdMain` con 142 hallazgos; los módulos cliente y núcleo superaron sus etapas de build. Las pruebas de servicios ejecutadas durante el build registraron 32 pruebas principales y 12 de integración aprobadas; algunas tareas del build estaban actualizadas. Gradle ejecutó `installGitHooks`. T167 sigue abierta y no se valida un entorno real.

### Documentación del módulo de servicios (T167)

- Se documentaron 110 declaraciones en 21 controladores y 12 operaciones de acceso, errores, preferencias y configuración. No se cambiaron firmas ni lógica. `:bkp-root-services:test --no-daemon`: 32 pruebas principales y 12 de integración aprobadas; no cubren todas las declaraciones documentadas.
- `:bkp-root-services:pmdMain --no-daemon` sigue fallando con 20 hallazgos frente a 142 anteriores. Permanecen advertencias de configuración de reglas PMD y las validaciones de entorno real; T167 sigue abierta.

### Configuración de seguridad y perfil (T167)

- Se agregaron dos pruebas de caracterización para claims de roles ausentes o inválidos, que pasaron antes del ajuste. Se aclararon tipos, bloques, visibilidad de paquete y referencias a métodos sin cambiar las políticas configuradas.
- `:bkp-root-services:test --no-daemon`: 34 pruebas principales y 12 de integración aprobadas. `:bkp-root-services:pmdMain --no-daemon` sigue fallando con 8 hallazgos frente a 20 anteriores; incluyen complejidad de acceso, causas de error y configuración de seguridad/local. No se validó Keycloak real ni la matriz de permisos; T167 sigue abierta.

### Regresión de ambos repositorios (T167, 10-12-2026)

- Se conserva la causa original al informar un conflicto de preferencias y se caracteriza el acceso anónimo, la escritura sin rol administrador y el acceso local desde una IP no loopback. Se reorganizaron validaciones privadas de acceso sin alterar su orden. La prueba de causa falló antes de la corrección y pasó después.
- `:bkp-root-services:test --no-daemon`: 37 pruebas principales y 12 de integración aprobadas. `:bkp-root-core:test --no-daemon`: 109 pruebas principales y 11 de integración aprobadas.
- `gradlew.bat build --no-daemon`: aprobado; algunas tareas estaban actualizadas y Gradle ejecutó `installGitHooks`. Cliente, núcleo, servicios y VO superaron PMD bajo la configuración actual. Se justificaron supresiones locales para direcciones loopback, firmas exigidas por Spring Security y el contrato de datos `VersionedRequest`. Persisten advertencias de reglas PMD y de compatibilidad futura con Gradle 10.
- En `starterkit`, `npm test -- --watch=false`: 83 pruebas aprobadas; `npm run build`: aprobado. Angular advirtió que los builders actuales basados en Webpack están obsoletos.
- Esta regresión es local. Continúan pendientes las tareas dependientes de contratos y servicios CF, Keycloak y matriz de permisos, migración y despliegue aprobados, así como las verificaciones funcionales y de accesibilidad indicadas en `tasks.md`.

### Fronteras de herencia (avance T008/T012)

- Una prueba reprodujo la omisión de referencias a tipos en minúscula en herencia, interfaces y límites genéricos; pasó tras ampliar el inspector. También se incluyó `permits`, pendiente de un caso específico.
- `gradlew.bat :bkp-root-core:test --tests "*ModuleBoundariesTest" --no-daemon`: 17 pruebas de arquitectura y 11 de integración existentes aprobadas. Las tareas T008 y T012 permanecen abiertas; ver límites y excepciones en `specs/001-modularizacion-backend-java/contracts/module-boundaries.md`.

### Precisión de cantidades en borrador (avance T040/T045)

- La edición demo de condiciones comerciales rechaza cantidades fuera del rango de enteros exactos de JavaScript y conserva el borrador previo. La prueba falló antes del ajuste y pasó después; también comprueba una cantidad válida y ausencia de solicitudes HTTP.
- `npm test -- --watch=false --include="**/campanas.component.spec.ts"`: 9 pruebas aprobadas. `npm run build`: aprobado con la advertencia existente sobre el builder Webpack. T040 y T045 siguen pendientes del conflicto de servicio y confirmación autorizada con contrato real.

### Fronteras en arreglos y `permits` (avance T008/T012)

- La prueba nueva cubre `permits`, creación de arreglos con tipos de otro dominio y una referencia del propio dominio. Falló por la omisión del arreglo antes del ajuste y pasó después.
- `gradlew.bat :bkp-root-core:test --tests "*ModuleBoundariesTest" --no-daemon`: 18 pruebas de arquitectura y 11 de integración existentes aprobadas. T008 y T012 continúan abiertas por los límites del análisis y las excepciones pendientes.

### Entidades en límites genéricos de API (avance T008/T012)

- La comprobación de firmas de controladores cubre ahora entidades en límites genéricos de métodos; la prueba falló antes de la corrección y pasó después.
- `gradlew.bat :bkp-root-core:test --tests "*ModuleBoundariesTest" --no-daemon`: 19 pruebas de arquitectura y 11 de integración existentes aprobadas. T008 y T012 siguen abiertas; la detección es sintáctica y no valida serialización dinámica.

### Accesibilidad del error comercial (avance T165)

- El formulario del diálogo de condiciones comerciales tiene nombre accesible y referencia mediante `aria-describedby` al mensaje de error general mientras está presente. La prueba abre el diálogo, provoca un error de cantidad, comprueba la relación y aplica una corrección sin solicitudes HTTP; falló antes del ajuste y pasó después.
- `npm test -- --watch=false --include="**/campanas.component.spec.ts"`: 10 pruebas aprobadas. `npm run build`: aprobado con la advertencia existente del builder Webpack. Esta comprobación de atributos no sustituye la revisión completa con teclado ni lector de pantalla; T165 sigue abierta.

### Respuestas tardías de sesión (T028/T033)

- El servicio de sesión descarta resultados de inicialización, perfil y renovación pertenecientes a una sesión invalidada por cierre o reingreso. Se cubren respuesta exitosa de perfil tras cierre, fallo tardío tras cierre externo, inicialización tardía y fallo de renovación posterior al cierre. Las pruebas de respuesta tardía del perfil y fallo de renovación fallaron antes de sus correcciones.
- `npm test -- --watch=false`: 89 pruebas aprobadas; `npm run build`: aprobado, con la advertencia existente sobre el builder basado en Webpack. Las pruebas utilizan dobles de Keycloak; la comprobación real con dos roles de T037 continúa pendiente.

### Salida y reingreso concurrentes (T028/T033)

- El fallo de una salida anterior ya no limpia el token ni cambia el estado de un reingreso posterior. La prueba reprodujo el fallo antes del ajuste; otra comprueba que una salida vigente fallida sigue limpiando el token y mostrando el error.
- `npm test -- --watch=false --include="**/session.service.spec.ts"`: 15 pruebas aprobadas; `npm run build`: aprobado con la advertencia existente del builder Webpack. Se usaron dobles de Keycloak; T037 continúa pendiente de verificación real.

### Reingreso desplazado por cierre (T028/T033)

- Un reingreso pendiente ya no llama a inicio de sesión si se solicitó el cierre mientras se limpiaba el token. También se ignora un fallo tardío del inicio cuando la sesión ya cambió. La primera prueba reprodujo el fallo antes del ajuste.
- `npm test -- --watch=false --include="**/session.service.spec.ts"`: 17 pruebas aprobadas; `npm run build`: aprobado, con la advertencia existente del builder Webpack. Se utilizaron dobles de Keycloak; T037 sigue pendiente de validación real.

### Identidad durante renovación del interceptor (avance T034)

- Para las operaciones de perfil y preferencias existentes, el interceptor requiere `sub` en el token de acceso y comprueba que siga siendo el mismo tras la renovación. Una prueba cambió de usuario mientras estaba pendiente y demostró el envío con otro token antes del ajuste; después se rechaza sin solicitud HTTP. Otra prueba cubre la ausencia de `sub`.
- `npm test -- --watch=false`: 95 pruebas aprobadas; `npm run build`: aprobado, con la advertencia existente del builder Webpack. Las pruebas usan dobles de Keycloak y no validan cambios de sesión del mismo usuario; T034 y T037 siguen abiertas por aprobación de la lista API y verificación real.

### Correspondencia del perfil y token (T028/T033)

- Al resolver el perfil, el frontend exige que `identitySubject` coincida con el `sub` del token de acceso actual, de acuerdo con el controlador y servicio existentes. Rechaza sujeto ausente o perfil de otro usuario y no conserva perfil ni identidad; dos pruebas fallaron antes del cambio. Se cubre también una respuesta tardía después de cambiar el sujeto.
- `npm test -- --watch=false`: 98 pruebas aprobadas; `npm run build`: aprobado, con la advertencia existente del builder Webpack. Las pruebas usan dobles de Keycloak y HTTP; T037 sigue pendiente de verificación real y la autorización corresponde al backend.

### Correspondencia del perfil al renovar (T028/T033)

- Una renovación que devuelve un sujeto ausente o distinto al perfil se trata como fallo y limpia la sesión mediante el flujo existente; una renovación con el mismo sujeto conserva perfil e identidad. La prueba de discrepancia falló antes del ajuste y pasó después.
- `npm test -- --watch=false`: 100 pruebas aprobadas; `npm run build`: aprobado con la advertencia existente del builder Webpack. Los casos usan dobles de Keycloak; T037 sigue pendiente de verificación real.

### Clasificación de errores al crear preferencias (DEV-02)

- El servicio traduce `DuplicateKeyException` a conflicto 409 conservando la causa; otras excepciones de integridad se propagan para su tratamiento y diagnóstico, sin clasificarlas como duplicados. La prueba de error no duplicado falló antes del ajuste; la prueba existente conserva el caso de duplicado.
- `gradlew.bat :bkp-root-services:test :bkp-root-services:pmdMain --no-daemon`: 38 pruebas principales y 12 de integración aprobadas; PMD aprobado con las advertencias de configuración previamente documentadas. Los casos de preferencias usan JDBC simulado y no prueban el traductor de excepciones contra PostgreSQL real.

### Limpieza del perfil al perder autenticación (T028/T033)

- La transición a estado anónimo limpia la identidad, el perfil y el error de perfil. La prueba de una renovación que deja al usuario sin autenticación falló antes de la corrección y pasó después.
- `npm test -- --watch=false --include="**/session.service.spec.ts"`: 23 pruebas aprobadas; `npm run build`: aprobado con la advertencia existente del builder Webpack. Se usaron dobles de Keycloak; T037 sigue pendiente de verificación real.

### Rango de versión de preferencias (DEV-02)

- La validación de respuestas GET y PUT de preferencias acepta `null` o enteros entre 0 y 2.147.483.647, conforme a los DTO Java `PreferencesRequest` y `PreferencesResponse`. Las pruebas de valores mayores fallaron antes del ajuste; también cubren extremos válidos, negativos y decimales.
- `npm test -- --watch=false`: 109 pruebas aprobadas. `npm run build`: aprobado con la advertencia existente del builder Webpack. La verificación usa HTTP simulado; el comportamiento del backend al agotar el contador entero y el contrato con el ambiente real siguen pendientes de validación.

### Resultado indeterminado al guardar preferencias (DEV-02)

- Ante un fallo genérico de guardado, la interfaz conserva los cambios mostrados y no afirma si el servidor los guardó. Bloquea el reenvío y ofrece recargar, indicando que esa acción reemplaza los cambios mostrados. Se mantienen los estados específicos para 401, 403 y 409. La prueba falló antes del ajuste.
- `npm test -- --watch=false`: 110 pruebas aprobadas antes del último ajuste del texto; después, `npm test -- --watch=false --include="**/perfil.component.spec.ts"`: 13 pruebas aprobadas, y `npm run build`: aprobado. El caso de red usa un servicio simulado; no demuestra el resultado de una escritura real.

### Navegación desde la marca (avance T023)

- El enlace de marca del menú activo usa `RouterLink` hacia `/starter`, conserva nombre accesible y foco de teclado. La prueba inicial falló y al activar el enlace antiguo Chrome abandonó la página de Karma; después el router navegó correctamente. La activación de prueba fue mediante clic programático, no teclado físico.
- `npm test -- --watch=false`: 111 pruebas aprobadas; `npm run build`: aprobado con la advertencia existente del builder Webpack. T019 y T023 permanecen abiertas para verificar teclado real y las demás superficies.

### Estado accesible del menú principal (avance T019/T023)

- El botón del menú referencia el panel con `aria-controls` y expone su estado real mediante `aria-expanded`. Una prueba del shell móvil falló inicialmente por ausencia de ambos atributos y después comprobó apertura y cierre mediante clic programático.
- `npm test -- --watch=false`: 112 pruebas aprobadas; `npm run build`: aprobado con la advertencia existente del builder Webpack. Sigue pendiente comprobar teclado físico y lector de pantalla; T019, T023 y T165 permanecen abiertas.

### Cierre del menú al seleccionar la ruta actual (avance T019/T023)

- En vista móvil, seleccionar un enlace disponible cierra el panel también cuando la ruta ya está activa. Abrir un submenú, pulsar una opción deshabilitada o usar Ctrl no cierra el panel. La prueba reprodujo el fallo de la ruta actual antes del ajuste; utiliza clics y un evento con Ctrl sintéticos.
- `npm test -- --watch=false`: 112 pruebas aprobadas y `npm run build`: aprobado; después de ampliar el caso con Ctrl, la prueba focalizada del shell pasó. Quedan pendientes teclado físico y lector de pantalla; T019 y T023 permanecen abiertas.

### Cierre del menú desde la marca (avance T019/T023)

- El panel móvil también se cierra al seleccionar la marca cuando Inicio ya está activo. La prueba reprodujo el fallo anterior con clic programático y conserva la cobertura de submenú, opción deshabilitada y clic con Ctrl.
- `npm test -- --watch=false`: 112 pruebas aprobadas; `npm run build`: aprobado con la advertencia existente del builder Webpack. La revisión con teclado físico y lector de pantalla sigue pendiente; T019 y T023 permanecen abiertas.

### Recarga fallida tras guardado indeterminado (DEV-02)

- Si falla la recarga posterior a un guardado de resultado desconocido, la interfaz conserva el borrador y sigue bloqueando el reenvío. Para 401 y 403 informa el problema de acceso sin afirmar que el guardado no se realizó. Las pruebas de conexión y 401 fallaron antes del ajuste; también se cubre 403.
- `npm test -- --watch=false`: 115 pruebas aprobadas; `npm run build`: aprobado con la advertencia existente del builder Webpack. Los casos utilizan servicios simulados y no determinan si una escritura real se completó.

### Límites de tipo de controladores (avance T008/T012)

- El inspector detecta entidades en límites genéricos de la clase usados por firmas de métodos; la prueba cubre también parámetros no usados y nombres sobrescritos. La prueba falló antes del ajuste.
- `gradlew.bat :bkp-root-core:test --tests "*ModuleBoundariesTest" --no-daemon`: 20 pruebas de arquitectura y 11 de integración existentes aprobadas. El control sigue siendo sintáctico; ver limitaciones en `specs/001-modularizacion-backend-java/contracts/module-boundaries.md`. T008 y T012 permanecen abiertas.

### Concurrencia de preferencias (DEV-02)

- Se impiden recargas simultáneas y recargas mientras está en curso un guardado; la carga utilizada para recuperar el borrador comparte la misma protección. Ante un conflicto se advierte que recargar reemplazará los cambios mostrados. Las tres pruebas añadidas fallaron antes del ajuste.
- `npm test -- --watch=false`: 118 pruebas aprobadas; `npm run build`: aprobado con la advertencia existente del builder Webpack. Las pruebas utilizan servicios simulados; la integración con infraestructura real continúa pendiente.

### Límites genéricos transitivos (avance T008/T012)

- El inspector de controladores sigue límites genéricos encadenados de clases y clases anidadas, respetando el sombreado de parámetros. La prueba nueva falló antes del ajuste y pasó después.
- `gradlew.bat :bkp-root-core:test --tests "*ModuleBoundariesTest" --no-daemon`: 21 pruebas de arquitectura y 11 de integración existentes aprobadas. La inspección es sintáctica; las limitaciones y tareas pendientes se mantienen en `specs/001-modularizacion-backend-java/contracts/module-boundaries.md`.

### Protección del borrador de programación (campañas)

- Al reducir la programación de ejemplo, las cuotas con datos se conservan hasta confirmar su eliminación; una confirmación no se aplica si cambió la cantidad solicitada. Las cuotas vacías pueden retirarse directamente. La prueba inicial no compiló porque aún no existía la operación de confirmación.
- `npm test -- --watch=false`: 120 pruebas aprobadas; `npm run build`: aprobado con la advertencia existente del builder Webpack. Es un borrador local, sin persistencia ni emisión de facturas. T040 y T045 continúan pendientes de contratos y servicios reales.

### Entidad inicial de canal (DEV-04)

- Se creó el mapeo Hibernate de canal con UUIDv7, código, nombre y auditoría compartida, sin declarar unicidad comercial no acordada. La prueba inicial no compiló porque la entidad aún no existía. Se completó la ficha T174; la implementación funcional de DEV-04 continúa pendiente.
- `gradlew.bat :bkp-root-core:test --tests "*ChannelEntityMappingTest" --no-daemon`: prueba de metadatos aprobada y 11 pruebas de integración existentes aprobadas. En esa ejecución no se persistió un canal ni se validó la tabla en PostgreSQL.

### Persistencia local de canal (avance T061/T062)

- El filtro de Hibernate incluye `ssbkptcanal` para creación y actualización en el perfil local existente; el filtro de eliminación permanece cerrado. La prueba del filtro falló antes del cambio y pasó después.
- `gradlew.bat :bkp-root-services:test --tests "*SsbkptSchemaFilterProviderTest" :bkp-root-core:integrationTest --no-daemon`: filtro aprobado, 12 pruebas de integración de core aprobadas (incluida persistencia y actualización de canal con UUIDv7 y versión en H2) y pruebas de integración existentes de services aprobadas. No se ha conectado a PostgreSQL ni verificado allí el esquema; T061 y T062 continúan abiertas.

### Mapeo inicial de medio (avance T061/T062)

- Se añadió `MediaEntity` con UUIDv7, referencia a canal, campos descriptivos y auditoría. Su prueba inicial no compiló porque faltaba la entidad. La prueba H2 guarda y recupera el medio asociado; no valida reglas comerciales, autorización ni PostgreSQL.
- `gradlew.bat :bkp-root-core:integrationTest --no-daemon`: 13 pruebas aprobadas. El filtro local incluye `ssbkptmedio`: su prueba falló antes del ajuste y pasó después junto con la prueba de canal y las pruebas de integración existentes de services. T061 y T062 siguen abiertas.

### Etiquetas de canal (avance T061/T062)

- Se añadió `ChannelAttributeEntity` con UUIDv7, relación a canal, etiqueta y auditoría; se incluyó la tabla en el filtro de creación y actualización local. La prueba inicial no compiló porque faltaba la entidad.
- `gradlew.bat :bkp-root-services:test --tests "*SsbkptSchemaFilterProviderTest" :bkp-root-core:integrationTest --no-daemon`: tres pruebas del filtro y 14 pruebas de integración de core aprobadas, incluida la persistencia de la etiqueta en H2; aprobaron también las pruebas de integración existentes de services. Falta validar en PostgreSQL y completar reglas, permisos y contrato; T061 y T062 permanecen abiertas.

### Tipos de contexto por medio (avance T061/T062)

- Se añadió `MediaContextEntity` con UUIDv7, relación a medio, tipo de contexto y auditoría, y se incluyó la tabla en el filtro local. La prueba inicial no compiló porque faltaba la entidad.
- `gradlew.bat :bkp-root-services:test --tests "*SsbkptSchemaFilterProviderTest" :bkp-root-core:integrationTest --no-daemon`: cuatro pruebas de filtro y 15 pruebas de integración de core aprobadas; también aprobaron las pruebas de integración existentes de services. La persistencia nueva se verificó en H2, no en PostgreSQL. El servicio local PostgreSQL 18 estaba activo y el puerto 5432 respondía, sin comprobar el esquema ni modificar datos. T061 y T062 continúan abiertas.

### Índices y consulta del esquema local (avance T061/T062)

- Una consulta de metadatos en modo de solo lectura a `booking2` en localhost mostró que `ssbkptcanal`, `ssbkptcanalatributo`, `ssbkptmedio` y `ssbkptmediocontexto` no existían en el esquema `public` al momento de la consulta. No se modificó la base; este resultado no caracteriza otros esquemas ni confirma que la base completa esté vacía.
- Se declararon índices no únicos para las tres referencias UUID de etiquetas, medios y contextos. La prueba falló por ausencia de índices antes del ajuste. `gradlew.bat :bkp-root-core:test --tests "*ChannelEntityMappingTest" --no-daemon`: dos pruebas de mapeo y 15 de integración H2 aprobadas. La creación y las restricciones físicas en PostgreSQL aún no se han comprobado; T061/T062 siguen abiertas.

### Variante y dependencia de unidad (avance T060–T062)

- Se mapeó `VariantEntity` con UUIDv7, medio obligatorio, unidad opcional, dimensiones decimales e índices de referencias; su tabla está habilitada en el filtro local. La prueba inicial no compiló porque faltaba la entidad. La precisión y reglas definitivas de medidas siguen pendientes.
- La baja de unidad verifica variantes activas tras bloquear y validar la versión. Las pruebas unitarias del servicio y guard fallaron antes de agregar esta comprobación. Un futuro caso de uso de escritura de variante debe bloquear la unidad y validar que siga activa; la concurrencia aún no se probó.
- La prueba de filtro y 16 pruebas de integración H2 pasaron en la ejecución de services/core; después, 12 pruebas de servicio/guard y las 16 de integración H2 pasaron. En esa ejecución no se probó la referencia opcional a unidad ni PostgreSQL. **El nuevo control de baja necesita la tabla `ssbkptvariante` antes del despliegue**; no se ha aplicado ningún cambio a `booking2`. T060–T062 permanecen abiertas.

### Referencia variante–unidad y estabilidad de pruebas (avance T060/T061)

- Una prueba de integración H2 persiste país, empresa, unidad, canal, medio y variante; verifica el UUID de la unidad asociada y que el guard rechaza una variante activa y permite continuar cuando está inactiva. No prueba la operación HTTP de baja ni concurrencia en PostgreSQL.
- La primera regresión tuvo 16 pruebas aprobadas y una falla existente de parámetros: sus dos códigos aleatorios podían coincidir. Se fijaron códigos distintos en la preparación y se repitió `gradlew.bat :bkp-root-core:integrationTest --no-daemon`: 17 pruebas aprobadas. T060/T061 continúan abiertas.

### Protección de divisibilidad de unidades (avance T060)

- Al cambiar `indivisible`, el servicio comprueba dependencias activas después de bloquear la unidad y validar su versión; los cambios descriptivos que conservan divisibilidad no ejecutan esa consulta. La prueba del cambio con dependencia falló antes del ajuste.
- `gradlew.bat :bkp-root-core:test --tests "*UnitServiceTest" --tests "*CatalogDependencyGuardTest" --no-daemon`: 14 pruebas unitarias y 17 pruebas de integración H2 aprobadas. El control requiere que exista `ssbkptvariante`; la aplicación del esquema y las pruebas de concurrencia en PostgreSQL siguen pendientes. T060 permanece abierta.

### Esquema aislado de inventario en PostgreSQL (avance T061/T062)

- `InventoryPostgresIntegrationTest` usa Hibernate sobre PostgreSQL local: crea un esquema de nombre aleatorio, mapea entidades organizacionales y de inventario, guarda y recupera un medio y comprueba UUID, cinco claves foráneas y cinco índices de inventario. Elimina exclusivamente el esquema que creó, incluso al fallar; no modifica `public`.
- La prueba se habilita con `BOOKING_TEST_POSTGRES=true` y las variables `BOOKING_TEST_JDBC_URL`, `BOOKING_TEST_DB_USER` y `BOOKING_TEST_DB_PASSWORD`; exige la URL local `jdbc:postgresql://localhost:5432/booking2`. Se ejecutó `gradlew.bat :bkp-root-core:integrationTest --tests "*InventoryPostgresIntegrationTest" --no-daemon` con credenciales locales suministradas en el entorno: aprobada. Una consulta posterior encontró cero esquemas con el prefijo de prueba.
- La ejecución no valida permisos funcionales, concurrencia ni una migración o esquema compartido; no crea las tablas en `booking2.public`. T061 y T062 continúan abiertas.

### Asociación accesible de submenús (avance T019/T023)

- Los botones de submenú declaran `aria-controls` con un identificador único que apunta a su contenedor; este se mantiene oculto cuando el submenú está cerrado. Una prueba de dos instancias comprueba identificadores distintos y la apertura y cierre; falló antes del ajuste.
- `npm test -- --watch=false`: 121 pruebas aprobadas; `npm run build`: aprobado con la advertencia existente del builder Webpack. La prueba usa clics programáticos y no sustituye la revisión con teclado físico ni lector de pantalla; T019 y T023 permanecen abiertas.

### Respuestas recibidas tras cambio de usuario (avance T034)

- El interceptor de preferencias y perfil comprueba la identidad activa al recibir eventos y errores, y rechaza los que llegan cuando ya no coincide con la identidad que inició la petición. Las pruebas reprodujeron primero la exposición de respuestas y errores anteriores al ajuste.
- `npm test -- --watch=false`: 123 pruebas aprobadas; `npm run build`: aprobado con la advertencia existente del builder Webpack. Las pruebas simulan Keycloak; no sustituyen una integración real. La comparación comprueba la identidad en el momento de cada evento y no detecta cambios intermedios que hayan vuelto a la identidad original.
- Descartar la respuesta de un PUT no revierte una escritura que el servidor ya haya realizado: su resultado puede ser incierto. T034 continúa abierta mientras no exista la lista aprobada de destinos y contratos.

### Confirmación vigente de reducción de cuotas (avance T040/T045)

- La reducción del borrador compara las cuotas que se pretendían eliminar con las que existen al confirmar. Si cambiaron los datos, los controles o la cantidad solicitada, conserva las cuotas y pide preparar de nuevo la reducción. El aviso se presenta como alerta accesible. La prueba inicial no compiló porque faltaba el nuevo estado de error; después del ajuste comprobó conservación y nueva confirmación.
- `npm test -- --watch=false`: 124 pruebas aprobadas; `npm run build`: aprobado con la advertencia existente del builder Webpack. La programación sigue siendo local y simulada; T040 y T045 continúan abiertas por el conflicto y la confirmación del servicio real.

### Coherencia de sujetos de sesión (DEV-02)

- Al resolver el perfil y renovar la sesión, el frontend comprueba que el sujeto del token de identidad, si está presente, coincida con el del token de acceso y con el perfil interno. El identificador mostrado procede del token de acceso. Las dos pruebas nuevas fallaron antes del ajuste y cubren discrepancias al iniciar y renovar.
- `npm test -- --watch=false`: 126 pruebas aprobadas; `npm run build`: aprobado con la advertencia existente del builder Webpack. Las pruebas usan Keycloak simulado y no verifican firmas ni sustituyen la integración real de T037.

### Borrador de preferencias vinculado a la identidad (DEV-02)

- El perfil vincula el borrador a la identidad activa al abrirse. Si detecta un cambio, limpia los valores, bloquea las operaciones y descarta respuestas tardías. Si había un guardado en curso o una recarga para comprobar un resultado incierto, advierte que el resultado no pudo confirmarse. Las pruebas de cambio antes de guardar y durante la carga fallaron antes del ajuste.
- `npm test -- --watch=false`: 130 pruebas aprobadas; `npm run build`: aprobado con la advertencia existente del builder Webpack. La prueba simula el cambio de identidad y no cubre la integración con Keycloak real. La comparación observa la identidad actual y no detecta cambios intermedios que vuelvan al mismo sujeto antes de observarse.

### Escape y foco en submenús (avance T019/T023)

- Escape cierra el submenú abierto más cercano y devuelve el foco a su botón; en menús anidados se conserva abierto el nivel superior. La prueba simula eventos de teclado en Chrome y falló antes del cambio.
- `npm test -- --watch=false`: 131 pruebas aprobadas; `npm run build`: aprobado con la advertencia existente del builder Webpack. Falta la revisión manual con teclado y lector de pantalla; T019 y T023 permanecen abiertas.

### Validación del perfil de sesión (DEV-02)

- Al resolver el perfil, el frontend exige que el identificador sea texto no vacío y que el estado de auditoría sea el booleano `true`. Las pruebas de identificador no textual y estado textual fallaron antes del cambio y pasaron después. Se mantienen las comprobaciones de sujeto existentes; no se valida aquí el esquema completo de la respuesta.
- `npm test -- --watch=false`: 133 pruebas aprobadas; `npm run build`: aprobado con la advertencia existente del builder Webpack. Las pruebas simulan la respuesta del servicio y no sustituyen la integración real de T037.

### Límite de versión de preferencias (DEV-02)

- El servicio rechaza con conflicto una solicitud cuya versión ya está en el máximo de `Integer`, antes de intentar el incremento SQL; la versión anterior aún puede incrementarse hasta ese máximo. La prueba de límite falló antes del ajuste y comprueba que no se consulta JDBC en ese caso. La pantalla conserva el borrador y sugiere recargar y contactar a soporte si persiste el conflicto; su prueba también falló antes del ajuste.
- Frontend: `npm test -- --watch=false`, 134 pruebas aprobadas, y `npm run build`, correcto con la advertencia existente del builder Webpack. Backend: `gradlew.bat :bkp-root-services:test :bkp-root-services:pmdMain --no-daemon`, 45 pruebas principales y 12 de integración aprobadas, PMD correcto con advertencias de configuración existentes. La prueba específica del límite usa JDBC simulado; no demuestra el comportamiento de PostgreSQL ni una ampliación de la columna de versión.

### Persistencia concurrente de preferencias en H2 (DEV-02)

- `PreferencesPersistenceIntegrationTest` crea una base H2 independiente para cada prueba con una tabla de prueba equivalente al DDL documentado de preferencias. Ejercita las sentencias JDBC reales: aislamiento por empresa, rechazo de creación duplicada, última versión representable y rechazo de versión agotada. Dos escrituras simultáneas con la misma versión obtienen un éxito y un conflicto, y solo se incrementa una vez la versión.
- `gradlew.bat :bkp-root-services:integrationTest --tests "*PreferencesPersistenceIntegrationTest" --no-daemon`: tres pruebas aprobadas. El servicio se instancia directamente y cada sentencia usa autocommit; esta prueba no comprueba el proxy transaccional de Spring, permisos, migración compartida ni el comportamiento de concurrencia de PostgreSQL. El perfil de PostgreSQL local no estaba configurado en el entorno de esta ejecución.

### Preferencias concurrentes en PostgreSQL local (DEV-02)

- `PreferencesPostgresIntegrationTest` crea una tabla de prueba en un esquema temporal de nombre aleatorio en `localhost:5432/booking2`. Con conexiones independientes verifica que dos escrituras simultáneas con la misma versión producen un éxito y un conflicto, que el límite de versión no altera el registro y que se conservan separados los datos de dos empresas. Elimina el esquema creado y comprueba que ya no existe.
- Con las variables `BOOKING_TEST_POSTGRES`, `BOOKING_TEST_JDBC_URL`, `BOOKING_TEST_DB_USER` y `BOOKING_TEST_DB_PASSWORD` configuradas para la base local, `gradlew.bat :bkp-root-services:integrationTest --tests "*PreferencesPostgresIntegrationTest" --no-daemon` aprobó una prueba. Se añadió el driver PostgreSQL al runtime de integración de services. La prueba instancia el servicio directamente con autocommit y usa DDL de prueba: no verifica el proxy transaccional de Spring, autenticación, la migración ni el esquema compartido. No crea ni modifica tablas en `public`.

### Rollback de preferencias con Spring y PostgreSQL (DEV-02)

- La prueba PostgreSQL crea además un contexto Spring aislado con `DataSourceTransactionManager`, obtiene `PreferencesService` como proxy y lo invoca dentro de una transacción exterior. Tras marcar rollback, consulta la fila y confirma que conserva sus valores y versión anteriores. La verificación concurrente anterior sigue usando el servicio directo con autocommit.
- `gradlew.bat :bkp-root-services:integrationTest --tests "*PreferencesPostgresIntegrationTest" --no-daemon`: una prueba aprobada con PostgreSQL local; el esquema temporal se eliminó y se verificó su ausencia. Es un contexto configurado para la prueba: no demuestra que la configuración de producción, la autenticación o una migración compartida estén operativas.

### Selección de componentes de paquete de ejemplo (DEV-05)

- El borrador de inventario conserva una sola selección por código al repetir la activación y permite retirarla. La prueba comprueba el número mostrado en el resumen; falló antes del ajuste.
- `npm test -- --watch=false`: 135 pruebas aprobadas; `npm run build`: aprobado con la advertencia existente del builder Webpack. La selección es simulada y no representa cantidades, disponibilidad ni reservas reales; T067–T074 permanecen abiertas.

### Base local configurada: booking3 (13-12-2026)

- El perfil `CONSOLA` apunta a `jdbc:postgresql://localhost:5432/booking3`; las pruebas optativas de PostgreSQL también exigen esa URL. Los resultados anteriores que mencionan `booking2` corresponden a ejecuciones históricas en esa base.
- Una consulta de solo lectura confirmó la conexión a `booking3` y encontró cero tablas de base en su esquema `public` para el usuario configurado. No se crearon tablas ni se migraron datos. La conexión no acredita que la aplicación arranque o que su esquema esté preparado. En `CONSOLA`, el arranque puede ejecutar actualización automática de tablas si no se desactiva `BKP_CATALOG_SCHEMA_AUTO_UPDATE`; preparar y verificar el esquema antes de utilizar funciones persistentes.
