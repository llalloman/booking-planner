# Plan de implementación integrado: Booking frontend y backend

**Rama**: `002-frontend-booking` | **Fecha**: 2026-12-09 | **Especificación**: [spec.md](spec.md)

**Entrada**: [spec.md](spec.md), constitución y [análisis frontend](../../Recursos/analisis-frontend-sdd.md).

## Resumen

Continuar el frontend CF Media Booking Planner en el repositorio Angular existente `D:\Mbrion\1\SDD 2\starterkit`, aprovechando su shell, rutas, componentes, estilos, pantallas y sesión Keycloak. Completar capacidades de forma incremental; no reconstruir pantallas ya disponibles. Extraer datos demo dispersos hacia adapters explícitos, conectando integraciones reales solo cuando existan contratos aprobados. Fixtures y mocks se identifican como simulación y quedan excluidos de producción.

En paralelo, desarrollar las capacidades correspondientes en el backend existente `D:\Mbrion\1\SDD 2\bkp-root`. Este documento coordina ambos repositorios y el backlog DEV; el [plan de modularización Java](../001-modularizacion-backend-java/plan.md) sigue siendo la referencia para límites del backend. El directorio de esta funcionalidad conserva su nombre histórico `002-frontend-booking`, aunque su alcance ahora es integrado.

Se aplica TDD a servicios, componentes, guards, estados de UI y contratos: escribir prueba primero (RED), implementar lo mínimo (GREEN) y refactorizar manteniendo las pruebas verdes. La secuencia frontend sigue las dependencias del backlog backend DEV-01..17; las vistas pueden refinarse con anterioridad, pero las acciones reales se habilitan solo con autorización y contratos disponibles.

## Contexto técnico

**Lenguaje/versión**: TypeScript 6.0.3; Angular 22.2.x declarado en `package.json`; confirmar versiones efectivamente instaladas desde lockfile antes de cambios de plataforma.  
**Dependencias principales**: Angular Material, RxJS, Keycloak Angular 22, Keycloak JS 26.2.5, ngx-translate.  
**Almacenamiento**: APIs backend REST como fuente autoritativa; no persistir reglas de negocio en navegador. Estado temporal de UI según necesidad.  
**Pruebas**: Jasmine 5 y Karma 6 mediante `ng test`; existen al menos ocho archivos `*.spec.ts`, incluidos sesión, guard, interceptor, shell, navegación, perfil y servicio core.  
**Plataforma**: SPA Angular en `D:\Mbrion\1\SDD 2\starterkit`; configuración de desarrollo apunta a API local y Keycloak; producción revisada tiene valores vacíos.  
**Tipo de proyecto**: aplicación web frontend de Booking.  
**Rendimiento**: objetivos cuantitativos y presupuestos definitivos por acordar; conservar presupuestos actuales de build y fijar metas con el equipo.  
**Restricciones**: continuar sobre pantallas existentes; conservar Keycloak, check-sso, PKCE S256, renovación y guard; ninguna autorización se delega al frontend; no secretos en bundle; no activar mocks en producción; no asumir disponibilidad de servicios CF.  
**Backend**: Java/Spring; `bkp-root` documenta JDK 25 y Gradle Wrapper 9.2.1, con Spring Boot resuelto desde scripts corporativos remotos. Confirmar la matriz efectiva y reproducibilidad. JUnit 5, Mockito y Spring Boot Test están presentes; el nombre y ejecución de la tarea de integración requieren confirmación. PostgreSQL es el destino del producto; H2 no demuestra los bloqueos de PostgreSQL.  
**Alcance**: desarrollo coordinado Angular, Java, persistencia, contratos y pruebas por capacidad. Cada repositorio se modifica en su ubicación respectiva; no se traslada físicamente por este plan.

## Investigación aplicada

- El análisis enumera etapas existentes: sesión; shell/inicio; buscador; inventario; campañas; operación; tarifas/partners/administración; reportes/integraciones. Las pantallas son punto de partida, no prueba de persistencia.
- El repositorio actual tiene Angular 22, Material, RxJS y Keycloak. `environment.development.ts` contiene endpoints locales; `environment.ts` de producción tiene API/Keycloak vacíos. Validar configuración productiva antes de habilitar despliegue.
- Los ocho archivos de pruebas existentes ofrecen base para extender tests Jasmine/Karma. `package.json` define `npm test` y `npm run build`; no se ejecutaron en este plan.
- `docs/sdd-mocks/escenario-base.json` y `escenarios.json` contienen fixtures sin endpoints y aún no están conectados como providers de Angular. Componentes también tienen datos locales dispersos.
- No hay contratos CF entregados según el análisis. Diseñar puertos/adapters temporales y fallos tipados, sin inferir endpoints orientativos como APIs reales.
- La [revisión integral de Figma](revision-integral-menus-figma.md) inspeccionó 139 imágenes, incluidas las de tres ZIP, principalmente mediante láminas de contacto. La versión aprobada y la comparación individual de interacción con la aplicación permanecen pendientes; el plan no presume fidelidad visual aprobada.

**Actualización de reunión:** [análisis de transcripción WM](analisis-transcripcion-wm.md). Avanzar con una cadena de datos de inventario, búsqueda, cotización y reserva; distinguir las variantes comerciales visibles de su representación técnica, y conservar las reglas no acordadas en estado pendiente. La planometría no bloquea el primer recorrido. Los cambios se trazan a T210–T214.

## Puertas de constitución

### Antes de investigación
- **Base existente: PASS.** Continuar en starterkit y reutilizar rutas, pantallas, estilos y autenticación actuales.
- **Seguridad: PASS.** Guards y ocultación de menú mejoran navegación, pero el backend autoriza por capacidad/alcance; no guardar secretos en Angular.
- **Integridad: PASS.** Exploración, selección y cotización no reservan; UI no declara reserva/envío/cobro completados por un mock.
- **Calidad: PASS.** TDD y pruebas de componentes/servicios/accesibilidad según riesgo.
- **Estado de fuentes: PASS.** Propuestas del análisis, fixtures, ERD y diseños no se interpretan como contratos aprobados.
- **Pendientes: CONTROLADOS.** API/Keycloak de producción, roles/alcances, contratos CF y reglas comerciales no se inventan; acciones dependientes permanecen bloqueadas o simuladas de forma explícita.

### Después del diseño
- **Sin violaciones identificadas en el diseño.** Cada entrega verificará contratos, permisos, pruebas y decisiones pendientes antes de considerarse terminada.
- **Complejidad:** no aplica; se preserva la SPA y se introducen adapters solo para aislar integraciones.
- **Pendientes**: configuración por ambiente, accesibilidad objetivo WCAG, diseño Figma vigente y contratos de servicios requieren confirmación con CF.
- **Backend y datos: PASS de diseño.** Cuatro proyectos Gradle iniciales, DTO separados de entidades, autorización backend y transacciones por dominio. Los cambios de esquema por capacidad requieren decisión y migración aprobada para entornos compartidos; la base local limpia conserva la opción autorizada en la constitución.

## Estructura

### Artefactos SDD

```text
specs/002-frontend-booking/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── contracts/frontend-integration.md
└── quickstart.md
```

### Código objetivo existente

```text
../starterkit/
├── src/app/core/auth/             # sesión, Keycloak, guard, interceptor
├── src/app/layouts/               # shell y navegación
├── src/app/pages/
│   ├── starter/ perfil/ buscador/
│   ├── campanas/ inventario/ operacion/ reportes/
├── src/environments/              # configuración por ambiente
├── docs/sdd-mocks/                # fixtures sintéticos, no conectados
└── package.json / package-lock.json
```

```text
../bkp-root/
├── bkp-root-services/     # arranque y entrada REST
├── bkp-root-core/         # casos de uso, reglas y transacciones
├── bkp-root-client/       # interfaces y componentes heredados por revisar
├── bkp-root-vo/           # DTO y VO
├── settings.gradle
└── gradlew.bat
```

El grafo declarado es `services → core → client → vo`, con `core → vo`. Inventariar entidades y repositorios en `client` antes de definir propiedad; preservar compatibilidad y no mover clases masivamente. Frontend y backend comparten contratos API, no clases Java internas.

**Decisión de estructura**: seguir convenciones existentes en ambos repositorios; extraer adaptadores y modelos de API coherentes con cada proyecto después de inspeccionar los archivos concretos. Mantener los cuatro módulos Gradle iniciales y las pantallas existentes.

## Secuencia de ejecución con TDD

Cada slice sigue: requisito aprobado y traza → prueba roja → implementación mínima → prueba verde → refactor → revisión de regresión/accesibilidad. Los mocks se configuran por proveedor/ambiente de desarrollo y el build productivo debe rechazarlos.

1. **Base, sesión y navegación**: caracterizar rutas y shell; probar retorno de ruta Keycloak, renovación, expiración, perfil, interceptor y denegación. Conservar check-sso/PKCE y limpiar enlaces de plantilla solo con criterio de navegación confirmado. Relacionado con DEV-01/02.
2. **Organización, catálogos y contratos**: documentar DTOs/errores disponibles; UX de carga/vacío/denegación. Aislar mocks de WS CF; no crear cliente maestro local. DEV-02/03/07.
3. **Buscador e inventario**: preservar filtros/vistas actuales, integrar contratos aprobados de canales/medios/activos/periodos/paquetes; selección temporal jamás reserva. DEV-04/05/08.
4. **Campañas, tarifas y cotización**: conservar asistente y vistas, separar adapter de fixtures, versionar borradores según API; no calcular reglas comerciales no aprobadas ni reservar al cotizar. DEV-06/07/09.
5. **Reserva**: tras contrato y reglas de concurrencia aprobadas, UI para resultado confirmado/conflicto/idempotencia; la transacción y autorización viven en backend. DEV-10.
6. **Operación y notificaciones**: extender rutas contextualizadas existentes para planes, tareas, evidencia, estados y reintentos confirmados. DEV-11/12/13.
7. **Finanzas, reportes y exportación**: fuentes/cortes/fórmulas aprobados; filtrar por alcance en backend. Estados comerciales/operativos/financieros separados. DEV-14/15.
8. **IA e integraciones posteriores**: implementar solo con proveedor, privacidad y contratos aprobados; ofrecer flujo manual si está indisponible. DEV-16/17.

Esta secuencia frontend traduce la guía del análisis a las dependencias del backlog DEV; no altera dicho backlog. Se puede pulir visualmente antes una pantalla existente, pero su acción se mantiene claramente en modo demo hasta tener servicio real.

## Entregas coordinadas frontend y backend

Cada fila representa la misma entrega DEV en ambos repositorios. En cada capacidad: acordar criterios y contrato; escribir pruebas que fallen en Java y Angular; implementar reglas y API con autorización en Java; conectar la pantalla existente; comprobar contrato, persistencia y UX con datos de prueba; refactorizar y registrar evidencia. El trabajo visual puede adelantarse con fixtures señalados. La integración solo se cierra con el servicio y permisos reales verificados.

| DEV | Backend `bkp-root` | Frontend `starterkit` | Evidencia y dependencia |
|---|---|---|---|
| 01 | Inventario modular, build, CI, esquema/migración compartida según ADR; límites base | Inventario de rutas, build, entornos y datos demo | Builds y pruebas base; estrategia de migración y configuración aprobadas |
| 02 | Integrar Keycloak y autorización por capacidad y alcance | Conservar sesión/guard, perfil y estados de denegación | Dos organizaciones, roles combinados y denegaciones reales |
| 03 | Organización, contexto y catálogos con alcance | Pantallas y filtros de catálogos existentes | Datos válidos, API y permisos trazables |
| 04 | Canales, medios, variantes y activos | Evolucionar inventario existente | Tres modelos, compatibilidad y vigencias |
| 05 | Periodos, capacidad, bloqueos y paquetes | Vistas de periodos, capacidad y paquetes | Disponibilidad por componente y tipos de medio |
| 06 | Tarifas, reglas y distribución con precisión decimal | Presentar tarifa y explicación aprobadas | Sumas y cero contractual; políticas CF pendientes |
| 07 | Adaptador WS CF, campañas e ítems | Campañas y cliente procedente de CF | Contrato WS y ambiente reales; sin maestro alternativo |
| 08 | Consultas del explorador y selección persistente | Lista, cronograma, mapa y filtros existentes | Filtros coherentes y ninguna reserva al seleccionar |
| 09 | Cotización, versiones, documentos y envío | Cotización, estados y envío verificado | Versiones inmutables; cotización/envío no reserva |
| 10 | Confirmación atómica, concurrencia, idempotencia, cambios y cancelación | Confirmación o conflicto según respuesta real | PostgreSQL real para simultaneidad y capacidad; ADR-07 |
| 11 | Plan operativo único por confirmación | Planes, frentes y tareas | Reintento no duplica plan |
| 12 | Ejecución, evidencia, incidentes, cierre y reconciliación | Vistas y diálogos de operación | Transiciones, permisos y evidencia preservada |
| 13 | Notificaciones y reintentos deduplicados | Preferencias y estado de entrega | Fallo externo trazable sin revertir reserva |
| 14 | Referencias financieras con alcance | Vistas financieras y documentos | Factura no implica pago; estados separados |
| 15 | Consultas, métricas y exportación con filtro de alcance | Reportes, filtros, fuente y corte | Fórmulas aprobadas y resultados reconciliados |
| 16 | Integración IA si se aprueba, con controles de acceso | Filtros revisables y alternativa manual | Proveedor/datos aprobados y degradación manual |
| 17 | Aceptación, carga, recuperación y operación | Recorrido integrado y accesibilidad | Evidencia de ambos repositorios y servicios reales |

El recorrido vertical de §13 es una propuesta para validar colaboración, no una aprobación adicional de alcance o fechas. Las tareas integradas se mantienen en [tasks.md](tasks.md), con trazabilidad por DEV y condiciones de entrada.

## Controles obligatorios por entrega

Para cada capacidad, antes de implementarla identificar su requisito y AC en la matriz de [spec.md](spec.md), propietario de dominio, contrato y datos. Escribir primero pruebas de dominio, autorización, auditoría/revisión y dependencias activas cuando corresponda; comprobar UUID y claves foráneas para entidades nuevas. Verificar ciclos y fronteras acordadas del monolito; registrar excepciones heredadas. Cada cambio de API documenta DTO, errores, versiones, consumidores y compatibilidad; cada cambio de esquema compartido documenta migración, recuperación y resultados de ejecución. La entrega DEV-01 incluye desplegar en prueba y aplicar una migración reproducible una vez aprobados entorno y estrategia. En la base local limpia se mantiene la alternativa Hibernate autorizada por la constitución.

Desglosar la implementación de cada DEV en pruebas de dominio/autorización, datos y migración, caso de uso, DTO/REST y contrato, interfaz y prueba integrada. Las pruebas se escriben antes de sus cambios; una capacidad queda pendiente si faltan contratos o decisiones necesarios. No se convierten los AC o el ERD propuesto en una aprobación de reglas abiertas.

La preparación local y el refinamiento visual pueden continuar mientras se gestionan la infraestructura compartida y la aprobación de migraciones; estas siguen siendo condiciones de cierre de DEV-01 y de las integraciones que las necesiten. Antes de cada DEV, la ficha de implementación identifica archivos y operaciones reales, decisiones y controles aplicables, distinguiendo pruebas de dominio de pruebas de contrato. Ver [trazabilidad AC y dependencias](tasks.md).

## Riesgos y decisiones pendientes

- **Ejecución hasta cierre — 27-12-2026:** [plan-ejecucion-cierre-2027.md](plan-ejecucion-cierre-2027.md) concreta la salida de T194, los entregables T195–T200, la ruta crítica del producto y las ventanas hacia ambos hitos. Las fechas requieren estimación y capacidad confirmadas; no modifican los criterios de aceptación ni cierran tareas por adelantado.
- **Servicios CF y ejecución transversal — 27-12-2026:** usar [dependencias-servicios-cf.md](dependencias-servicios-cf.md) como registro de las once necesidades propuestas en el PDF y de las adiciones de consulta de clientes anunciantes y sectores no endémicos. Los contratos, responsables, accesos y fechas están por confirmar. T200–T209 hacen trazable la gestión y el trabajo independiente. Priorizar el recorrido T194–T198 con mocks identificados cuando no haya servicio real; no confundir la demostración con la entrega final ni exigir la integración CF para avanzar trabajo local autorizado.
- **Propiedad y relación de catálogos:** CF conserva el maestro de clientes/proveedores; Booking administra habilitación, permisos, empresas y formatos propios. Confirmar la equivalencia entre formato local y referencia oficial, las coordenadas de locales y la jerarquía comercial. El PDF no constituye un contrato aprobado ni acredita disponibilidad de los datos.
- **Ambientes**: URL productivas de API/Keycloak, CORS, TLS, origen permitido y proceso de configuración; revisar que build productivo no permita configuración mock.
- **Keycloak/perfil**: roles de prueba y claims; perfil local, edición/correo y discrepancias con identidad requieren endpoint y decisión.
- **API**: OpenAPI, errores, revisión/ETag, paginación, búsqueda, autorización y contratos aún por confirmar.
- **Integraciones**: WS CF, inventario, tarifas, operación, documentos/antivirus, correo/Flux, reportes, mapas e IA pendientes de responsables y ambientes.
- **Reglas**: límites de fechas/zona, cantidades, tarifas/redondeo, paquetes, reserva, estados y fórmulas de reportes no deben codificarse antes de aprobar.
- **Figma/accesibilidad**: inspección visual y versión aprobada pendientes; WCAG 2.2 AA permanece objetivo por acordar.
- **Producción**: variables vacías deben impedir despliegue funcional en vez de permitir fallback silencioso a demo.
- **Backend**: validar Spring Boot efectivo y scripts `HEAD`/`latest`; ADR-01..09, propiedad de entidades, estrategia de migración y semántica de concurrencia siguen pendientes donde aplique.

## Criterios de validación

- TDD visible en los cambios relevantes y suite objetivo/regresión en verde.
- La sesión Keycloak existente sigue probada; tests de UI no se presentan como autorización backend.
- Cada pantalla conserva estados de carga, vacío, error, denegación, validación, conflicto y éxito aplicables.
- Fixtures están aisladas, etiquetadas, sin llamadas reales ni datos sensibles y no pueden activarse en build productivo.
- Acciones críticas muestran únicamente resultado confirmado por API real.
- Trazabilidad entre historia, ruta existente, diseño, contrato, prueba y requisito DEV.
- Sin secretos ni reglas de negocio duplicadas en Angular.

## Complejidad

No se justifican nuevas aplicaciones, microfrontends ni reemplazo del starterkit. Los adapters solo se añaden para aislar dependencias externas y permitir pruebas/datos demo explícitos.
