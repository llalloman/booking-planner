# Modelo integrado: dominios, capacidades y estado de pantalla

Este modelo complementa los conceptos de UI con responsabilidades de backend; no aprueba DDL ni duplica el ERD propuesto. Los contratos REST y las entidades persistentes se definen por capacidad después de validar las decisiones pendientes.

## Elementos

| Elemento | Responsabilidad | Invariante |
|---|---|---|
| Capacidad de UI | Área funcional con rutas/vistas existentes | Trazada a requisito, DEV y contrato; no se infiere integración por tener pantalla |
| Estado de pantalla | Carga, vacío, error, denegado, validación, conflicto, éxito | Expresa estado real del servicio; demo se identifica explícitamente |
| Perfil/sesión | Estado de identidad obtenido mediante flujo Keycloak/perfil | No deriva privilegios del menú ni crea usuario alterno desde correo |
| DTO API | Contrato de lectura/escritura validado | No contiene entidades Hibernate ni estructuras internas Java |
| Adapter | Traduce contrato API o fixture al modelo de vista | Selección real/mock explícita, tipada y dependiente de ambiente |
| Fixture | Datos sintéticos de prueba/demo | Sin autoridad transaccional; nunca habilita confirmación real |
| Selección de campaña | Estado de selección UI | No reserva capacidad ni garantiza disponibilidad |
| Resultado de operación | Respuesta real de quote/reserva/envío/etc. | “Confirmado” solo tras respuesta contractual; no inferir de submit o mock |
| Autorización de vista | Oculta/explica navegación según permisos disponibles | Backend siempre vuelve a validar capacidad y alcance |

## Mapa de capacidades con superficies actuales

| Capacidad | Superficie existente | Dependencias/DEV | Límite frontend |
|---|---|---|---|
| Sesión/perfil | core/auth, `/perfil` | DEV-01/02 | Preservar Keycloak; API perfil y permisos reales |
| Inicio/navegación | shell, `/starter` | DEV-02/03 y reporting posterior | Indicadores con fuente, corte y alcance; no demo como real |
| Buscador/explorador | `/buscador` | DEV-05..08 | Filtros/lista/cronograma/mapa; sin reserva al seleccionar |
| Inventario | `/inventario/*` | DEV-03..06 | Canales, medios, activos, periodos, paquetes por API |
| Campañas/cotización | `/campanas` | DEV-07..10 | Cliente CF por WS; borrador/versiones; cotizar no reserva |
| Operación | `/operacion/*` | DEV-11..13 | Plan/tareas/evidencia/notificación según contrato |
| Reportes/finanzas | `/reportes` y futuros módulos | DEV-14/15 | Estados independientes, filtros por alcance y fórmulas aprobadas |
| IA/integraciones | menú/funciones futuras | DEV-16/17 | Solo aprobación y proveedor; ruta manual disponible |

Los datos de formulario/filtro que viven en el cliente pueden modelarse como estado UI y no reemplazan una escritura persistida. Los rangos de fechas, tarifas, disponibilidad, estados y permisos se validan según contrato backend.

## Responsabilidades de datos en backend

| Dominio candidato | Responsabilidad en Java | Relación y reglas de datos | Entrega |
|---|---|---|---|
| Identidad y organización | Autorización por capacidad y alcance, contextos y catálogos | Asociar cada capacidad al alcance de su concesión; UUID no implica permiso | DEV-02/03 |
| Inventario | Canales, medios, activos, periodos, capacidad y paquetes | Validar vigencia y demanda por componente; el modelo físico se verifica | DEV-04/05 |
| Comercial | Tarifas, cliente CF, campañas, ítems y cotizaciones | Decimal y moneda explícita; cliente maestro CF; versiones inmutables; sin reserva en cotización | DEV-06..09 |
| Reserva | Confirmación, asignación, cambio y cancelación | Agregar demanda y validar concurrentemente en transacción; preservar historia | DEV-10 |
| Operación y finanzas | Plan, tareas, evidencias, notificaciones y referencias financieras | Estados separados; fallos posteriores al commit no revierten reserva | DEV-11..14 |
| Reporting e IA | Datos autorizados, agregados y consultas | Filtrar alcance antes de paginar/agregar; fórmulas y proveedor pendientes de aprobación | DEV-15..17 |

Cada entidad nueva aplicable usa UUID nativo conforme a la constitución; las entidades heredadas no se migran automáticamente. La persistencia pertenece al dominio responsable; cambios de esquema requieren revisar base real, compatibilidad y estrategia aprobada para entornos compartidos. Ver [límites backend](../001-modularizacion-backend-java/data-model.md).

El usuario indicó que `Recursos/modelo-base-datos-cf-media-uuid.md` es el modelo de referencia para implementar entidades con Hibernate. Se desarrollará de forma incremental, reconciliando entidades ya existentes y decisiones funcionales pendientes. Esta indicación identifica la fuente del modelo; el archivo no constituye por sí mismo un volcado de PostgreSQL ni acredita el estado de un esquema o entorno compartido.

## Revisión preliminar de persistencia (T015 en curso)

- El código local mapea `CampaignEntity` a `ssbkptcampania` con identificador `campaign_uuid`; `UnitEntity`, aún en archivos sin seguimiento, mapea `ssbkptunidad` y `unit_uuid`. Estas anotaciones describen la intención del código, no confirman que las tablas existan en un ambiente compartido.
- Las configuraciones de backend incluyen dialectos PostgreSQL y DB2 según perfil. La elección real de motor y versión por ambiente no se ha validado aquí; los ensayos locales con H2 no demuestran compatibilidad de migración con dichos motores.
- Falta inspeccionar el esquema real autorizado y contrastar tablas, tipos, claves, restricciones y datos con el ERD propuesto. Herramienta, orden de aplicación, respaldo, recuperación y responsables de aprobación de migraciones compartidas permanecen pendientes; no se ha generado ni aplicado DDL. T015 sigue abierta.
- El inventario `Recursos/modelo-base-datos-cf-media-uuid.md` describe para estas dos entidades los mismos nombres de tabla y PK observados en el código. Sus secciones sobre inventario y variantes todavía incluyen decisiones de cardinalidad sin cerrar; esta coincidencia parcial no equivale a contrastar el ERD con una base real ni confirma índices o restricciones desplegados. La documentación local de unidades y borradores describe flujos provisionales de `CONSOLA`, no una aprobación de esquema compartido.
