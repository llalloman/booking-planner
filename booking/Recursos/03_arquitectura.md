# CF Media Booking Planner — arquitectura objetivo v0.2

**Estado:** propuesta técnica para revisión; no constituye aprobación de CF ni decisión de despliegue.  
**Alcance:** arquitectura lógica del frontend Angular, backend Java/Spring, seguridad, datos, calidad e integración.  
**Actualización:** revisión de `03_arquitectura.md` y los lineamientos corporativos de arquitectura frontend y backend Spring incluidos en `Recursos`.

## 1. Decisiones, evidencia y vigencia

Esta arquitectura distingue políticas corporativas, estado verificado de los repositorios, requisitos del producto y recomendaciones pendientes de aprobación. Los documentos de arquitectura corporativa revisados tienen fecha de 2023. Se conservan sus controles de seguridad y calidad que siguen siendo aplicables; sus versiones de lenguaje, framework y herramientas no se toman como versiones actuales.

| Fuente | Evidencia | Uso en esta arquitectura |
|---|---|---|
| `APR-Arquitectura de Proyectos BackEnd Spring-051126-151916.pdf` | Requiere inicio de sesión corporativo, OWASP, gestión de secretos, estándares de calidad, README, pruebas y cuatro módulos Gradle/Java (`client`, `core`, `services`, `vo`). También cita Java 8, Gradle 4.10.3, Spring Boot 2.2.6 y Hibernate 5.4.9. | Se mantienen seguridad, documentación, pruebas y separación por módulos. Las versiones 2023 requieren reemplazo por la línea aprobada actualmente por CF. Las reglas Apex no se aplican directamente a Java; confirmar el conjunto PMD Java vigente. |
| `APR-Arquitectura proyecto frontend-051126-152022.pdf` | Requiere Keycloak, OWASP, configuración por ambiente, cabeceras exigidas por el Gestor de APIs, estándares internos de UI y CI. Cita Angular 13 y Node 14.15.0. | Se mantienen identidad, seguridad, configuración, UI y CI. Angular 13/Node 14 son referencias históricas. Las claves privadas nunca se colocan en el bundle del navegador. |
| `03_arquitectura.md` anterior | Proponía Angular 22, Java 21, Spring Boot 4.1.2, PostgreSQL 18 y Keycloak 26.6.0. | Son referencias/candidatos anteriores; la versión del backend debe reconciliarse con el repositorio y el estándar CF antes de congelarse. |
| `bkp-root` actual | `settings.gradle` incluye `bkp-root-client`, `bkp-root-core`, `bkp-root-services` y `bkp-root-vo`. Su README declara JDK 25 y Gradle 9.2.1. La versión Spring Boot se obtiene de configuración Gradle remota del repositorio y no quedó fijada por los documentos de `Recursos`. | Estado comprobado del starter backend. No demuestra por sí solo que CF haya aprobado ese stack para el producto. |
| `starterkit` actual | `package.json` contiene Angular 22.2.x, Angular Material/CDK, Keycloak, RxJS y TypeScript 6.0.x; el código separa `core/auth`, `layouts` y `pages`. | Base verificada para continuar el frontend. Fijar Node en la política/repositorio frontend tras confirmar CI y compatibilidad. |
| Especificaciones, estado de campañas y modelo de datos en `Recursos` | Java/PostgreSQL como fuente de verdad; campañas existentes limitadas a borradores; los demás procesos comerciales e inventario siguen pendientes. | Rige el comportamiento del dominio. Las propuestas de arquitectura no elevan esos pendientes a requisitos aprobados. |

### 1.1 Resolución de versiones

- Los PDF de 2023 registran Java 8, Spring Boot 2.2.6, Gradle 4.10.3, Hibernate 5.4.9, Angular 13 y Node 14.15.0. No se deben usar como matriz de versiones para un desarrollo nuevo sin una confirmación expresa de CF.
- El repositorio `bkp-root` declara JDK 25 y Gradle 9.2.1. El proyecto debe decidir formalmente si esa es la base de runtime y compilación de CF Media. La propuesta anterior de Java 21/Spring Boot 4.1.2 no coincide con ese JDK; no se deben combinar ambas matrices implícitamente.
- El `springBootVersion` se carga desde el script corporativo Gradle; confirmar y registrar el valor resuelto, compatibilidad con JDK elegido, dependencias y runtime objetivo antes de cerrar el ADR de stack.
- `starterkit` está en Angular 22.2.x/TypeScript 6.0.x. Fijar Node/npm mediante `.nvmrc`/`.node-version` y `engines` o mecanismo equivalente cuando el equipo confirme la versión compatible con CI. Mantener el lockfile como fuente reproducible.
- PostgreSQL 18 y Keycloak 26.6.0 son versiones de entorno informadas en las fuentes del proyecto, no contratos de infraestructura verificados en vivo. CF debe confirmar patch, disponibilidad, soporte y configuración por ambiente.
- La configuración privada de CI, los servicios corporativos, el Gestor de APIs y sus reglas se deben confirmar con sus responsables; los PDF no determinan sus endpoints ni contratos actuales.

## 2. Arquitectura lógica objetivo

Se recomienda una aplicación web Angular y una API Java desplegable como monolito modular, con PostgreSQL como fuente transaccional. Los módulos de dominio son límites lógicos y de propiedad de datos; no son microservicios separados. Keycloak, WS CF, correo/Flux, almacenamiento privado e IA son sistemas externos conectados mediante adaptadores con contratos por aprobar.

```mermaid
flowchart LR
    U[Usuario interno] -->|HTTPS| WEB[Angular 22<br/>Spike Admin + Material/CDK]
    WEB -. OIDC Authorization Code + PKCE .-> KC[Keycloak CF]
    WEB -->|REST/JSON + access token| API[API Spring<br/>monolito modular]
    API -. valida issuer/JWKS .-> KC
    API -->|transacciones| DB[(PostgreSQL)]
    API -. consulta .-> CF[WS maestros CF]
    API -. entrega asíncrona .-> EXT[Correo / Flux]
    API -. binarios privados .-> OBJ[Almacenamiento de objetos]
    API -. funciones permitidas .-> AI[Asistencia Python opcional]
    AI -. proveedor sujeto a aprobación .-> LLM[Vertex / Gemini]
```

Las líneas discontinuas representan contratos o servicios externos cuya configuración sigue pendiente. Keycloak autentica; Java autoriza y ejecuta reglas de negocio. Python/IA no recibe credenciales de base de datos ni ejecuta transacciones comerciales. Node.js es herramienta de compilación del frontend, no un servicio productivo de la arquitectura.

## 3. Frontend — Angular

### 3.1 Estructura y límites

Continuar sobre `starterkit`, preservando el shell Spike Admin, los patrones visuales aprobados y las rutas ya iniciadas. Organizar por responsabilidad y funcionalidad:

```text
src/app/
  core/                 servicios singleton, autenticación, configuración y API común
  layouts/              shell autenticado, navegación y layout público
  shared/               componentes visuales y utilidades realmente reutilizables
  pages/                funcionalidades y rutas lazy por dominio
    buscador/
    campanas/
    inventario/
    tarifas/
    operacion/
    reportes/
```

`core` no debe convertirse en un depósito de lógica de dominio. Cada funcionalidad debe mantener sus modelos de presentación, formularios, adaptadores HTTP y estado local dentro de su límite. Compartir un servicio o componente solo cuando exista un contrato reutilizable claro; no crear un almacén global antes de necesitar sincronización entre rutas. Cargar funcionalidades pesadas bajo demanda y mantener una navegación derivada de capacidades informativas del backend.

El frontend maneja experiencia, validación de entrada y estado de presentación. No determina precios, permisos efectivos, alcance, disponibilidad, transiciones autorizadas ni confirmación de reserva. Las validaciones visuales mejoran la interacción, pero el backend vuelve a validar todas las reglas.

### 3.2 API, autenticación y configuración

- Usar `keycloak-js`/la integración ya incluida en `starterkit` con Authorization Code + PKCE para cliente público. No incluir `client_secret`, contraseñas, claves de proveedor ni credenciales privadas en Angular, archivos `environment` compilados, mapas de fuentes o almacenamiento del navegador.
- Adjuntar el access token Bearer solo a solicitudes dirigidas a orígenes API permitidos. No reenviar tokens a recursos arbitrarios ni registrar tokens, cookies, datos personales o respuestas sensibles en logs.
- Si el Gestor de APIs exige `apikey`, tratarlo según el contrato oficial. Una clave incluida en un bundle descargado por el navegador es pública y no autentica de forma segura a un usuario. Las credenciales privadas deben residir en el gateway o en un componente servidor autorizado; no introducir una clave de navegador sin decisión de seguridad explícita.
- Mantener configuración pública por ambiente para URL de API, issuer y client ID. CORS y URI de retorno se configuran explícitamente en Java, gateway y Keycloak para cada ambiente.
- El guard Angular puede controlar navegación y experiencia, nunca sustituir la autorización backend. Al fallar o expirar la sesión, limpiar estado sensible y dirigir al flujo de reautenticación.

### 3.3 Calidad de experiencia

Las páginas deben cubrir estados de carga, vacío, error, permiso insuficiente, datos desactualizados y conflicto de concurrencia. Los filtros y selecciones se preservan al cambiar entre vistas equivalentes; las exclusiones de resultados se explican. Formularios y tablas deben ser navegables con teclado, etiquetar controles, comunicar errores al lector de pantalla y mantener contraste legible. No anunciar una reserva como confirmada hasta recibir la respuesta autoritativa del backend.

Aplicar los estilos corporativos para aplicaciones internas y el sistema visual Spike indicado por las fuentes. Cualquier cambio sustancial de maqueta debe obtener validación funcional; la aprobación final depende del proceso de diseño de CF. Usar Material/CDK y dependencias externas solo donde aporten una función concreta. Mantener traducciones y formatos de moneda, fechas y unidades en servicios de presentación, sin alterar reglas de dominio.

## 4. Backend — Java/Spring

### 4.1 Módulos Gradle existentes

Mantener inicialmente los cuatro módulos ya presentes en `bkp-root`, con responsabilidades explícitas. Los paquetes de dominio se organizan por funcionalidad dentro de los módulos; no se crea un módulo Gradle por cada entidad ni por cada dominio sin justificación de despliegue o ciclo de vida.

| Módulo | Responsabilidad objetivo |
|---|---|
| `bkp-root-client` | Contratos internos compartidos necesarios entre módulos: interfaces de servicio/repositorio, entidades JPA compartidas cuando el diseño existente lo requiera, excepciones y puertos hacia sistemas externos. Mantener dependencias mínimas; no colocar controladores REST aquí. |
| `bkp-root-core` | Casos de uso, reglas de dominio, transacciones, implementaciones de repositorios y conectores, seguridad funcional y configuración de infraestructura del núcleo. Las escrituras se coordinan aquí dentro de transacciones explícitas. |
| `bkp-root-services` | Aplicación ejecutable Spring Boot, controladores REST, autenticación de solicitudes, composición de dependencias y configuración HTTP. Los controladores traducen HTTP a casos de uso; no contienen reglas de negocio ni acceso directo a entidades/repositories. |
| `bkp-root-vo` | DTO/VO de entrada y salida, validación de contrato y estructuras de respuesta compartidas con la API. No devolver entidades Hibernate ni exponer relaciones lazy como contrato público. |

Dependencias permitidas: `services` depende de `core`, `client` y `vo`; `core` depende de `client` y `vo`; `client` y `vo` no dependen de `core` ni del arranque web. Evitar ciclos. Los conectores externos implementan puertos definidos por el lado que los consume. Aislar configuraciones particulares de CF y del sistema base; no modificar automáticamente `PersonEntity` ni `ParametersEntity`.

Dentro de cada módulo usar paquetes por dominio (por ejemplo `access`, `organization`, `campaign`, `inventory`, `pricing`, `reservation`, `operation`, `finance`, `document`, `reporting` e `integration`) y separar API/application/domain/infrastructure cuando aporte un límite real. Nombres de código en inglés y singular, coherentes con los lineamientos corporativos. Mantener interfaces pequeñas; un repository debe corresponder a una entidad/agregado o necesidad de consulta real, no existir solo para cumplir una regla mecánica.

### 4.2 Responsabilidades técnicas

- Los controladores validan formato/protocolo y delegan. Los casos de uso aplican capacidades, alcance, invariantes y límites de transacción. Los repositorios encapsulan persistencia; los conectores encapsulan WS CF, correo, Flux y archivos.
- Las consultas se ejecutan en transacciones de solo lectura cuando aplique. Las operaciones de escritura definen límites transaccionales, control de revisión, idempotencia y manejo explícito de conflictos.
- No usar repositorios o entidades de otro módulo para escribir directamente sus tablas. Comunicar cambios mediante operaciones/fachadas de aplicación dentro del monolito; usar eventos/outbox solo cuando el desacoplamiento y la entrega asíncrona lo justifiquen.
- Usar DTO explícitos y validación de límites. No confiar en `company_code` legado, UUID, filtros recibidos ni campos de actor del cliente como prueba de autorización.
- Documentar API REST versionada con OpenAPI, paginación y límites, semántica de errores, concurrencia optimista e idempotencia. No cerrar contratos de rutas/códigos de error sin reconciliarlos con los consumidores existentes y el Gestor de APIs.
- No pasar tokens, secretos ni payloads completos con datos personales a logs. Configurar correlación de solicitud y registros estructurados con datos mínimos.

### 4.3 Identidad, autorización y aislamiento

Keycloak autentica y emite el token. Spring Security Resource Server valida firma, issuer y expiración con metadatos/JWKS del issuer acordado. Java resuelve el `sub` opaco al perfil interno y decide cada acción con capacidad y alcance por empresa/filial. `ADMIN` de Keycloak no concede por sí mismo todas las capacidades de Booking Planner.

El alcance debe acompañar a cada asignación de rol; no cruzar capacidades de una organización con el alcance de otra asignación. Aplicar aislamiento en backend antes de devolver listas, páginas, conteos, búsquedas, documentos, exports o resultados usados por IA. La UI puede ocultar acciones, pero toda solicitud se vuelve a autorizar en Java. Probar accesos directos por UUID, cambios de filial, participantes, revocaciones y canales de descarga.

## 5. Datos y consistencia transaccional

- PostgreSQL es la fuente de verdad transaccional. Las tablas nuevas propias usan PK `uuid`/`UUID`; claves externas y códigos mantienen el tipo de su contrato. No cambiar entidades corporativas heredadas sin identificar propietario, consumidores y plan de compatibilidad.
- Entidades mutables llevan auditoría corporativa y `@Version` donde corresponda. `CorporateAudit` obtiene actor del contexto validado. Bajas lógicas revisan dependencias activas y preservan registros contractuales.
- La auditoría de columnas no es historial. Eventos, actividad colaborativa, versiones económicas, documentos y evidencias mantienen semánticas y retención distintas. Los eventos históricos requeridos son append-only.
- El WS CF es maestro de clientes/proveedores. La aplicación guarda únicamente referencias externas y datos/fotografías contractuales permitidos; no crea un maestro editable sustituto.
- Buscar, preseleccionar y cotizar no consume inventario. Al confirmar, PostgreSQL vuelve a validar capacidad, demanda agregada, vigencia, revisión y concurrencia. No confirmar paquetes indivisibles parcialmente ni contabilizar dos veces un recurso compartido por paquete y línea individual.
- Estados comercial, operativo y financiero son independientes. Adjuntar factura no significa que esté pagada; cerrar operación no cambia automáticamente la condición financiera.
- Fechas de servicio usan inicialmente `America/Guayaquil`; límites, franjas y normalización interna siguen pendientes. Instantes técnicos se almacenan en UTC. Dinero usa aritmética decimal y moneda explícita; precisión, impuestos y redondeo siguen sujetos a decisión de negocio.
- El perfil local autorizado puede usar Hibernate para crear/actualizar una base limpia según la instrucción del equipo. `hbm2ddl.auto=update` no resuelve con seguridad renombres, cambios de tipo, restricciones, índices ni transformaciones. La evolución reproducible de ambientes compartidos o con datos debe acordarse antes de desplegar allí.

### 5.1 Confirmación y efectos externos

La confirmación valida identidad, capacidad, alcance, revisión esperada, clave de idempotencia, versión económica aceptada y disponibilidad en una transacción PostgreSQL. Debe confirmar todos los elementos coherentes o devolver un conflicto sin reserva parcial. La técnica concreta de bloqueo/aislamiento se decide en un ADR y se valida con pruebas paralelas en PostgreSQL.

Correo, Flux, exportaciones y notificaciones no deben formar una transacción distribuida con PostgreSQL. Si se adopta outbox, registrar el evento en la misma transacción de negocio y procesarlo después del commit con reintentos e idempotencia. Un fallo externo no revierte una reserva confirmada; debe quedar visible y recuperable.

## 6. Sistemas externos e IA

Los adaptadores aíslan los contratos y credenciales de Keycloak, WS CF, Gestor de APIs, correo/Flux, almacenamiento de objetos y proveedor IA. Cada integración tiene dueño, ambiente de prueba, timeout, política de reintento, límites, observabilidad y conducta de degradación documentados. Los mocks y fixtures se etiquetan como tales y no se presentan como integración terminada.

El almacenamiento de archivos debe ser privado. Java comprueba autorización para carga/descarga y valida tipo, tamaño, referencia y estado de análisis según política que defina CF. PostgreSQL conserva metadatos, no blobs en consultas de listados.

La asistencia Python es opcional y aislada: interpreta solicitudes y explica resultados usando funciones acotadas autorizadas por Java. No tiene SQL libre, acceso directo a PostgreSQL, autoridad para cambiar precios, confirmar reservas o asignar personal. Java filtra por alcance, valida de nuevo los filtros interpretados y ejecuta cualquier operación. Si IA falla, los flujos manuales y reportes deterministas siguen disponibles. No enviar datos productivos hasta aprobar modelo, región, datos, retención, costo y contrato con CF.

## 7. Seguridad y calidad de entrega

Aplicar OWASP Top 10 para aplicaciones web y API, mínimo privilegio, validación de entradas, protección de sesión, CORS explícito y gestión de secretos por ambiente. Una variable Angular compilada es visible al usuario; solo puede contener configuración pública. Claves del Gestor de APIs deben residir en gateway/servidor si son secretas. No asumir que añadir una cabecera `apikey` desde Angular protege el API.

La pipeline debe usar Gradle Wrapper y lockfiles/dependency verification según las capacidades del repositorio, `npm ci` con lockfile y versiones fijadas, análisis de dependencias, análisis estático Java con reglas PMD Java vigentes (no reglas específicas de Apex), escaneo de secretos, build reproducible y publicación de artefactos trazables. El estándar corporativo TOP 10/OWASP y reglas de calidad requieren confirmación de la versión vigente con CF; los PDF no identifican una configuración actual de pipeline.

Cobertura de pruebas por riesgo:

- Unitarias para reglas de dominio, cálculo y autorización.
- Integración de repositorios, migraciones y transacciones con PostgreSQL para las rutas críticas; usar base en memoria solo para lógica que no dependa de semántica PostgreSQL.
- Pruebas de contrato para WS CF, Gateway, Keycloak y servicios externos, separadas de pruebas con mocks.
- Pruebas de concurrencia e idempotencia sobre PostgreSQL real para reservas, capacidad, revocación y dependencias.
- Frontend para rutas, formularios, estados, interceptores, expiración de sesión y navegación según permisos; E2E para recorridos críticos y denegación de accesos.
- Revisiones de accesibilidad, seguridad y rendimiento según los criterios no funcionales que CF acuerde.

Cada repositorio debe mantener README con prerrequisitos, instalación, configuración segura, compilación, ejecución, pruebas y notas de versión. No registrar secretos en el repositorio ni en artefactos frontend.

## 8. Despliegue y operación

Los PDF describen Kubernetes on-premise e integración continua corporativa, pero el ambiente objetivo vigente no está confirmado por las fuentes revisadas. No fijar proveedor, topología, número de réplicas ni SLA hasta recibir decisión de infraestructura CF. Preparar configuración separada por ambiente, health/readiness checks, logs correlacionados, métricas, trazas, alertas, rotación de secretos, backup y recuperación antes de producción.

El contenedor de API debe ser stateless; sesiones de usuario se administran mediante OIDC/token y datos de negocio en PostgreSQL. Definir timeouts y límites para API y conectores. La degradación de correo/Flux/IA no debe impedir operaciones de negocio ya confirmadas si no son requisito transaccional. Acordar RPO/RTO, retención, volumen, latencia y manejo de datos personales con responsables de CF.

## 9. Decisiones y ADR pendientes

1. **ADR-01 — Stack backend:** confirmar JDK 25 frente a Java 21, fijar versión efectiva de Spring Boot cargada por Gradle corporativo y compatibilidad de dependencias/runtime.
2. **ADR-02 — Estándares CF vigentes:** sustituir la matriz histórica de 2023 y acordar pipeline, PMD Java, OWASP, gestor de secretos y política de artefactos.
3. **ADR-03 — CI/CD y despliegue:** confirmar Kubernetes on-premise u objetivo actual, ambientes, aprobación, observabilidad, RPO/RTO y responsables.
4. **ADR-04 — Frontend y Gateway:** confirmar Node/npm, dominios permitidos, CORS, emisión de `apikey` si aplica y contrato de API Gateway sin exponer secretos en Angular.
5. **ADR-05 — Persistencia:** conservar uso local de Hibernate en base limpia y decidir migraciones reproducibles para entornos compartidos.
6. **ADR-06 — Seguridad Keycloak:** realm, client ID, issuer, claims, audiencias, URI, logout, roles informativos y matriz interna de capacidad/alcance.
7. **ADR-07 — Reserva:** límites de fecha, zona, exclusividad, demanda agregada, aislamiento/bloqueos, idempotencia y comportamiento de conflicto.
8. **ADR-08 — Contratos externos:** WS CF, correo/Flux, archivos y degradación, con propietario y ambiente de prueba.
9. **ADR-09 — IA:** confirmar inclusión en primera entrega, proveedor, región, presupuesto, datos permitidos y retención.

## 10. Criterio de cierre de decisiones

Una decisión de arquitectura debe registrar contexto, opciones, decisión, consecuencias, propietario y fecha. Una propuesta no aprobada se mantiene identificada como tal en diagramas y contratos. Antes de considerar terminada una funcionalidad integrada, la trazabilidad debe enlazar requisito con UI, API, permisos, datos, pruebas y evidencia; los mocks no sustituyen la validación de contratos externos ni de concurrencia PostgreSQL.
