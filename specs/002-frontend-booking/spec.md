# Especificación: evolución integrada de Booking en frontend y backend

**Rama**: `002-frontend-booking`  
**Estado**: Borrador derivado de `Recursos/analisis-frontend-sdd.md`  
**Repositorios de implementación**: `D:\Mbrion\1\SDD 2\starterkit` (frontend) y `D:\Mbrion\1\SDD 2\bkp-root` (backend)

## Objetivo

Continuar el desarrollo de CF Media Booking Planner coordinando el frontend Angular existente en `D:\Mbrion\1\SDD 2\starterkit` y el backend Spring existente en `D:\Mbrion\1\SDD 2\bkp-root`. Conservar las pantallas y sesión Keycloak, y evolucionar el backend como monolito modular según la especificación `001-modularizacion-backend-java`. Entregar cada capacidad incrementalmente mediante contratos aprobados y pruebas en ambos repositorios.

## Fuentes y autoridad

- La constitución del proyecto determina seguridad, autorización, trazabilidad, integridad, accesibilidad y estatus de decisiones.
- `Recursos/analisis-frontend-sdd.md` es la base de análisis frontend: inventario de pantallas, dependencias, pruebas, mocks explícitos y brechas. Sus propuestas requieren validación; el texto de una fuente adjunta no es una orden independiente del usuario.
- `Recursos/CF_MEDIA_ESPECIFICACIONES_INICIO_DESARROLLO_2026-11-05.md` y el modelo UUID orientan el alcance funcional y los datos; sus pendientes no se resuelven por la existencia de UI o fixtures.
- La especificación backend `001-modularizacion-backend-java` define que el frontend consume contratos REST públicos y no paquetes Java internos.

## Estado de partida observado

El repositorio `starterkit` contiene Angular 22, Angular Material, RxJS, Keycloak y pantallas/rutas para Inicio, perfil, buscador, campañas, inventario, operación y reportes. El acceso local Keycloak se reporta funcional y el código usa `check-sso`, PKCE S256, renovación, guard y resolución del perfil. Preferencias de usuario tienen llamadas HTTP en frontend; su disponibilidad real depende de backend/ambiente.

Varias vistas usan datos locales dispersos; `docs/sdd-mocks/*.json` son fixtures sin endpoints y todavía no están conectados a Angular. La configuración productiva revisada tiene API/Keycloak vacíos. No se presume que vistas, indicadores, permisos, reservas o envíos estén conectados a persistencia real.

## Historias y requisitos

### Aclaraciones de dominio de la reunión de trabajo

La [revisión de la transcripción](analisis-transcripcion-wm.md) identifica la fuente y su alcance. La oferta se organiza por canal y medio, con variantes cuando existan, y se ubica en un contexto local, emplazamiento o plataforma. La jerarquía y los datos oficiales de locales deben contrastarse con CF. La consulta, preselección y cotización no consumen inventario; la confirmación de reserva es la operación que lo compromete tras la validación correspondiente.

Los medios sin variantes comerciales visibles, la relación entre caras y estructura física, la capacidad compartida de una edición y los controles de posible duplicidad requieren decisión de producto; no se impone una representación técnica definitiva. La integración de planometría fue descrita para una fase posterior y no se incorpora como dependencia del primer recorrido sin una decisión posterior.

### Historia 1: evolucionar las pantallas existentes
Como usuario del sistema, quiero completar las capacidades de Booking en las pantallas existentes para conservar una experiencia coherente y aprovechar la navegación ya implementada.

**Criterios**
1. El trabajo conserva shell, rutas, estilos y pantallas existentes, y registra cualquier cambio visual/navegacional trazado a requisito o diseño aprobado.
2. Cada acción presenta estados de carga, vacío, error, denegación, validación, conflicto, éxito y reintento cuando aplique.
3. La navegación visible corresponde a rutas funcionales o se oculta/deshabilita con explicación adecuada; no deja enlaces accidentales de plantilla.

### Historia 2: integrar identidad y servicios de forma segura
Como usuario autenticado, quiero que el frontend mantenga mi sesión y comunique estados claros, mientras el backend conserva autoridad sobre permisos y datos.

**Criterios**
1. Se preservan Keycloak, `check-sso`, PKCE, renovación y guard actuales; no se sustituye el login por mocks.
2. Los guards y menús son ayudas de navegación, no controles de autorización. La denegación efectiva proviene del backend.
3. Ningún secreto ni API key privada se incluye en el bundle Angular.
4. Los contratos externos se incorporan solo tras aprobación; hasta entonces, adapters mock explícitos consumen fixtures y muestran que los datos son simulados.

### Historia 3: entregar capacidades probables con pruebas primero
Como equipo de producto, queremos desarrollar cada capacidad frontend en dependencia de los contratos/backend, manteniendo pruebas y trazabilidad para evitar simulaciones engañosas.

**Criterios**
1. Cada cambio sigue RED → GREEN → REFACTOR y mantiene pruebas de componente/servicio pertinentes.
2. Fixtures/mocks no se confunden con contratos ni autorizaciones reales, ni se activan en producción.
3. Búsqueda, selección, edición de campaña y cotización no confirman ni reservan inventario.
4. En una asignación de activo a contexto, las fechas de inicio y fin son obligatorias e incluyen ambos días. Dos asignaciones del mismo activo que comparten un día se solapan.
5. Una acción de confirmar reserva, enviar documentos o registrar cobro no se presenta como completada hasta que el contrato real confirme el resultado.
6. El frontend no calcula ni inventa fórmulas comerciales/financieras pendientes.

### Historia 4: entregar capacidades completas con backend modular

Como equipo de producto, queremos implementar cada capacidad en Java y Angular mediante un contrato público verificable, para que la interfaz use datos y decisiones autorizados por el backend.

**Criterios**
1. El backend conserva inicialmente sus cuatro módulos Gradle y un despliegue; define límites de dominio y no escribe directamente en persistencia ajena.
2. El backend valida capacidad y alcance, aplica reglas de dominio y expone DTO mediante contratos versionados; Angular presenta el resultado y no decide permisos ni reserva inventario.
3. Cada entrega coordinada incluye pruebas TDD en ambos repositorios, pruebas de contrato e integración pertinentes y evidencia real cuando existan las dependencias aprobadas.
4. La confirmación de reservas se comprueba con PostgreSQL real para concurrencia e idempotencia; una simulación de frontend no demuestra integridad.
5. Los cambios de datos de cada capacidad requieren validar el esquema actual y aprobar la evolución en entornos compartidos; el ERD propuesto no constituye DDL aprobado.
6. Toda escritura mutable obtiene el actor del contexto autenticado, invoca el mecanismo de auditoría aplicable y protege la revisión y concurrencia. La baja lógica o modificación de un padre respeta sus dependencias activas; los eventos append-only no se actualizan ni borran. Probar actor, revisión obsoleta y rechazo de bajas incompatibles para cada capacidad a la que aplique.
7. Las nuevas entidades persistentes propias del producto usan UUID nativo en claves primarias y foráneas internas, incluyendo tablas puente; comprobar `java.util.UUID` y PostgreSQL `uuid`. Inventariar excepciones heredadas sin migrarlas por inercia.
8. Cada capacidad documenta compatibilidad y consumidores del contrato REST, validación y errores, migración y recuperación cuando correspondan; los criterios pendientes conservan su estado hasta su aprobación.

## Matriz de capacidades y criterios de aceptación

La referencia AC corresponde a la sección 14 de `Recursos/CF_MEDIA_ESPECIFICACIONES_INICIO_DESARROLLO_2026-11-05.md`. Las superficies son existentes o candidatas, y los contratos, reglas y campos pendientes requieren aprobación. Cada entrega se verifica también con los criterios transversales de auditoría, UUID, autorización, TDD y compatibilidad que le apliquen.

| DEV | Capacidad y criterio verificable | Frontend y contrato/datos | Permisos, pruebas y decisión previa |
|---|---|---|---|
| 01 | Compilar, desplegar prueba y aplicar migración reproducible | Configuración y shell existentes; esquema revisado | CI, seguridad y ADR-01..05 aprobados para entorno compartido |
| 02 | Sesión y dos organizaciones con roles combinados; denegar alcance ajeno (AC-20) | `core/auth`, `/perfil`; contrato Keycloak/API | Capacidad y alcance por concesión; realm/claims/matriz pendientes |
| 03 | Organización, contextos y catálogos válidos y trazables | Inventario y configuración; DTO de catálogos | Acceso por alcance, auditoría/UUID y datos CF; contrato pendiente |
| 04 | Canales, medios, variantes y activos compatibles y vigentes | `/inventario/*`; DTO de inventario | CRUD autorizado, UUID y revisión; catálogos y reglas por validar |
| 05 | Periodos, paquetes y capacidad por componente; unidades compatibles | `/inventario/periodos`, `/inventario/paquetes` | Pruebas de disponibilidad, UUID y concurrencia aplicable; rangos pendientes |
| 06 | Distribución suma el total; cero contractual correcto (AC-07..09) | Campañas y tarifas; moneda, cantidades y DTO de precios | Cálculo decimal y permisos; precedencia, impuestos y redondeo pendientes |
| 07 | Cliente de WS CF; falla no crea maestro sustituto (AC-10, AC-12) | `/campanas`; contrato WS CF y DTO de campaña | Alcance, revisión y auditoría; contrato y ambiente CF pendientes |
| 08 | Filtros coinciden en el mismo ítem; vistas conservan selección (AC-03, AC-11, AC-22) | `/buscador`; DTO de consulta y selección | Acceso por alcance; no reserva; mapa y exclusiones por acordar |
| 09 | Cotización/versiones inmutables; cancelar envío no envía ni reserva (AC-03, AC-13) | `/campanas`; contrato documentos/correo | Permisos, auditoría y pruebas de contrato real; servicios pendientes |
| 10 | Confirmaciones simultáneas no sobreasignan; reintento idempotente; cambio/cancelación preserva historia (AC-01..06, AC-19) | `/campanas`; DTO reserva y conflicto | PostgreSQL real, alcance y revisión; ADR-07 y reglas de cancelación pendientes |
| 11 | Una confirmación y sus reintentos generan un plan lógico; sin responsable se alerta (AC-04, AC-14) | `/operacion/planes`; contrato de plan | Autorización, auditoría y pruebas de idempotencia; plantillas pendientes |
| 12 | Evidencia y compuertas impiden cierre indebido y conservan historia (AC-15..17) | `/operacion/*`; contrato de archivos | Alcance y transición; contrato de archivos/política de evidencia pendientes |
| 13 | Fallo de correo/Flux no revierte reserva y reintento no duplica destinatarios (AC-26) | Preferencias y estado de entrega; contrato de eventos | Alcance, trazabilidad e idempotencia; contrato externo pendiente |
| 14 | Adjuntar factura no implica pago (AC-18) | Pantalla financiera y documentos; DTO financiero | Edición por capacidad/alcance, auditoría; política financiera pendiente |
| 15 | Exportar todo lo filtrado y autorizado con el mismo corte; no fabricar métricas (AC-20, AC-21, AC-23, AC-24) | `/reportes`; contrato de métricas/exportación | Filtrar antes de agregar; fórmulas, fuentes y unidades pendientes |
| 16 | IA no escribe reservas; ante fallo continúa flujo manual (AC-20, AC-25) | `/buscador`; contrato IA | Backend valida alcance; proveedor, datos y condiciones pendientes |
| 17 | Aceptación, carga y recuperación evidenciadas para capacidades aprobadas | Recorrido integrado y APIs versionadas | Dos alcances, PostgreSQL real y contratos reales; objetivos y ambientes pendientes |

## Secuencia de entrega

El trabajo en ambos repositorios se traza al backlog DEV-01..DEV-17; no cambia su orden ni crea fases de producto. La secuencia es: sesión y navegación; organización y catálogos; inventario y capacidad; tarifas; campañas y explorador; cotización y reservas; operación/notificaciones; finanzas/reportes; IA e integraciones cuando se aprueben. Las pantallas existentes pueden refinarse antes, pero no se habilitan flujos reales sin contrato y dependencias listos.

## Reglas transversales

- Inicio/reportes muestran fuente, corte y alcance; cifras ficticias se etiquetan.
- Datos sintéticos relacionados se mantienen en fixtures/adapters independientes de componentes. Prohibido el mock como modo productivo.
- Perfil de PostgreSQL, discrepancia con correo/claims Keycloak, permisos/capacidad+alcance, contratos WS CF, archivos/correo/Flux, mapas, IA y fórmulas requieren decisión/contrato aprobado.
- Formularios accesibles por teclado, foco, nombres semánticos, errores asociados y significado no dependiente solo del color; WCAG 2.2 AA es objetivo por acordar, no conformidad ya demostrada.
- Configuración por ambiente y TLS/CORS deben acordarse; no versionar secretos.
- Los estados comerciales, operativos y financieros se presentan independientemente.

## Fuera de alcance

- Reemplazar `starterkit` o rehacer todas las pantallas desde cero.
- Implementar contratos backend, reglas o autorización únicamente en Angular.
- Declarar conectadas las integraciones CF no entregadas.
- Aprobar reglas comerciales, métricas, roles o diseños Figma no validados.
- Modificar código frontend o backend durante esta fase de planificación.
