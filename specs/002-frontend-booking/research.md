# Investigación para Booking integrado

**27-12-2026 — reunión WM:** se contrastó la transcripción disponible con especificación, tareas y Figma. Ver [análisis y marcas de tiempo](analisis-transcripcion-wm.md). Confirma inventario previo a la oferta, los tres contextos y la distinción entre cotización y reserva; identifica dudas sobre variantes no visibles, caras relacionadas y capacidad compartida. Se mencionan Gemini/Vertex y planometría como contexto, sin acreditar contratos, acceso ni aprobación de integración.

> **Actualización de alcance:** este análisis se complementa con el backend `D:\Mbrion\1\SDD 2\bkp-root` y el plan integrado. Los hallazgos frontend se conservan como evidencia de partida.

**Fecha:** 2026-12-09 | **Base de implementación:** `../starterkit`

## Decisiones, razones y alternativas

### F1. Continuar en starterkit
**Decisión:** La implementación y pruebas continúan en `D:\Mbrion\1\SDD 2\starterkit`; las pantallas/rutas existentes son la base.
**Razón:** Solicitud explícita y análisis frontend identifica código Angular activo para sesión, inicio, perfil, buscador, campañas, inventario, operación y reportes.
**Alternativa:** Crear SPA nueva o rehacer vistas. Se descarta porque desperdicia estructura existente y rompe continuidad.

### F2. Preservar sesión Keycloak
**Decisión:** Conservar check-sso, PKCE S256, renovación, guard y resolución de perfil existente; caracterizar con tests antes de cambiar.
**Razón:** El usuario informa que login local funciona y el documento lo confirma en código; integración real completa no fue certificada en el análisis.
**Alternativa:** Login simulado. Se rechaza porque falsea identidad y no valida sesión/autorización.

### F3. Separar providers reales y mock
**Decisión:** Crear interfaces/adapters de frontend gradualmente; mocks consumen fixtures explícitos y escenario seleccionado. Build productivo debe impedir el mock.
**Razón:** Los archivos JSON actuales son datos de diseño sin endpoints ni conexión. Hay datos locales en componentes.
**Alternativa:** Usar fixtures como fuente productiva o dejar mocks en componentes. Se rechaza por riesgo de presentar confirmación/persistencia inexistente.

### F4. Integrar según dependencia DEV
**Decisión:** Alinear el orden frontend con DEV-01..17: sesión/organización/catálogos/inventario, campañas/explorador, cotización/reserva, operación, finanzas/reportes, IA.
**Razón:** El análisis frontend tiene su propio orden recomendado; se armoniza con la dependencia backend sin reordenar backlog. Las pantallas pueden refinarse antes, pero no ejecutar operaciones reales.
**Alternativa:** Tratar todas las vistas actuales como integradas. Se rechaza: varias solo manejan estado local.

### F5. TDD con herramientas presentes
**Decisión:** Jasmine/Karma (`ng test`) para pruebas unitarias/de componentes y build Angular para validación de compilación; añadir E2E/contratos solo si la infraestructura se aprueba.
**Razón:** `package.json` contiene Jasmine/Karma y existen ocho archivos `*.spec.ts` en shell, sesión, guard, interceptor, perfil y servicios.
**Alternativa:** Introducir otro runner inmediatamente. No se justifica hasta evaluar la configuración actual.

## Repositorio y estado observado

- Angular 22.2.x, TypeScript 6.0.x, Angular Material, RxJS, Keycloak Angular 22 / Keycloak JS 26.2.5; revisar lockfile para versiones resueltas.
- `src/app/pages` contiene starter, perfil, buscador, campañas, inventario, operación, reportes y autenticación; `layouts` contiene shell.
- `environment.development.ts` apunta a API local `http://localhost:8080/bkpServices` y Keycloak local. `environment.ts` productivo tiene valores vacíos.
- `angular.json` usa configuración development para `ng serve` y production como configuración de build por defecto.
- `docs/sdd-mocks/escenario-base.json`/`escenarios.json` no son endpoints ni están conectados a Angular.
- Documentación dice que CF no entregó contratos de WS CF, inventario, tarifas, operación, archivos, correo/Flux, IA/mapas. Diseñar adapter sin asumir URLs o payloads.
- Hay ejemplos locales dispersos en componentes y archivos de datos; extraer por capacidad evitando una migración masiva.
- Figma inventariado (136 PNG y 3 ZIP); inspección visual completa y aprobación de versión pendientes.

## Pendientes resueltos como límites del plan

No se dejan `NEEDS CLARIFICATION` que impidan planificar. Los datos desconocidos son decisiones/contratos pendientes y bloquean la habilitación de las acciones que dependen de ellos: API/Keycloak productivos, roles/alcances, perfil editable, WS CF, inventario/precio, documentos/correo, fórmula de reportes, IA, fechas/zona, accesibilidad objetivo y diseño Figma vigente.

## Fuentes

Constitución; `spec.md`; `Recursos/analisis-frontend-sdd.md`; `Recursos/CF_MEDIA_ESPECIFICACIONES_INICIO_DESARROLLO_2026-11-05.md`; `Recursos/modelo-base-datos-cf-media-uuid.md`; código/configuración de starterkit. Fixtures, prototipos y diseños se citan con el estatus que declara el análisis, no como decisiones aprobadas.

## Decisiones para el desarrollo integrado

### F6. Dos repositorios, una entrega por capacidad

**Decisión:** desarrollar Angular en `starterkit` y Java en `bkp-root`, coordinados mediante DTO y contratos API versionados; aplicar TDD en ambos. **Razón:** el usuario solicita avanzar el producto completo y ambos repositorios existen. **Alternativa:** planear solo el consumidor frontend o reubicar físicamente repositorios: se mantiene una planificación integrada sin requerir traslado físico.

### F7. Modularización Java incremental

**Decisión:** conservar inicialmente `services`, `core`, `client` y `vo` y su despliegue único; definir propiedad por dominio en DEV-01 y aplicar límites por capacidad. **Razón:** constitución y especificación backend. **Alternativas:** migración masiva, JPMS o microservicios quedan sujetos a justificación y decisión posterior.

### F8. Persistencia e integraciones con evidencia real

**Decisión:** definir pruebas de reglas y API antes del código; usar PostgreSQL real para concurrencia de reservas y contrastar contratos externos reales cuando se entreguen. La base limpia local puede seguir la configuración autorizada de Hibernate; los entornos compartidos requieren estrategia de evolución reproducible aprobada. **Razón:** integridad y trazabilidad. **Alternativas:** mocks o H2 como única evidencia de concurrencia no verifican la semántica del motor.

**Riesgos pendientes:** Spring Boot efectivo en scripts corporativos y dependencias remotas, ADR-01..09, esquema real, políticas comerciales y contratos CF. Se registran como bloqueos de las entregas afectadas y no se consideran aprobados por este documento. Consultar [investigación backend](../001-modularizacion-backend-java/research.md).
