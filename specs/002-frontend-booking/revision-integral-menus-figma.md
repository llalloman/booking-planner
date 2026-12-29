# Revisión integral de menús, Figma y flujo del proyecto

**Corte:** 27 de diciembre de 2026. **Propósito:** ordenar el desarrollo y hacer visible dónde termina la evidencia existente. Se inspeccionaron visualmente las 139 imágenes de `D:/Mbrion/1/Figma`, incluidas tres contenidas en archivos ZIP, mediante láminas de contacto; algunas pantallas se revisaron también a tamaño mayor. La [matriz](matriz-imagenes-figma.md) identifica cada imagen y su alcance funcional. El texto pequeño de capturas extensas y las interacciones del prototipo requieren contraste posterior en el Figma original. No consta que esta exportación sea la última versión aprobada.

Se contrastaron el documento maestro, especificación, tareas, plan, guía de ejecución y una selección de rutas, plantillas y adaptadores de Angular y del backend documentado. Esta revisión es estática: no se arrancaron servicios ni se verificaron todos los botones, respuestas o permisos. El hecho de que exista una pantalla o un endpoint no demuestra que el flujo funcione. Se conservan los estados previos de las tareas.

## Respuesta: ¿debemos empezar por inventario?

**Sí, como dependencia de datos, después de identidad y organización.** Hay que disponer de oferta configurada antes de seleccionarla y reservarla. El usuario comercial puede iniciar su trabajo creando una campaña o buscando oferta; no tiene que volver a crear el inventario para cada campaña. El inventario, las tarifas y la disponibilidad deben ser fuentes compartidas por esos puntos de entrada.

```mermaid
flowchart LR
  A[Acceso y empresa] --> B[Canal y medio]
  B --> C[Variante y unidad]
  C --> D[Activo y contexto]
  C --> E[Período y capacidad]
  D --> F[Oferta o paquete opcional]
  E --> F
  F --> G[Búsqueda o campaña]
  G --> H[Fechas y tarifas]
  H --> I[Cotización versionada]
  I --> J[Reserva con revalidación]
  J --> K[Plan operativo y evidencias]
  K --> L[Finanzas y reportes]
```

La rama de capacidad y la de activos representan modelos diferentes; un medio híbrido puede necesitar ambas. Un paquete agrupa referencias y no crea capacidad ni realiza una reserva por sí mismo. Las pantallas y datos de Figma ilustran la propuesta, no definen automáticamente las reglas ni los datos productivos.

## Diagnóstico general

1. **Hay una ruptura entre las fuentes de datos.** El caso local documenta empresa, canal, medio, variante, activo, contexto y período en borrador; el paquete y el recorrido comercial de demostración usan ejemplos independientes. Ver [quickstart](quickstart.md) y [plan vigente](plan-ejecucion-cierre-2027.md). Por eso mostrar todas las pantallas de ejemplo no demuestra que una referencia creada en inventario llegue a una reserva.
2. **La navegación real de inventario no coincide con el mapa visual.** `inventario.routes.ts` declara rutas separadas para canales, medios, activos y períodos, pero las vistas reales revisadas reutilizan una navegación anidada centrada en canales. En Figma cada sección tiene listado, filtros, detalle y acciones propias. Los recorridos reales existentes deben conservarse al redistribuir las vistas.
3. **Demostración y producto tienen distintos alcances.** Las rutas de campaña, operación y reporte de demostración están identificadas en `app.routes.ts`; operación declara que sus cambios de ejemplo no se guardan. El plan permite simulaciones identificadas para enero. La guía histórica pide una reserva persistida: ese requisito no queda satisfecho por la demostración y debe aclararse para el hito, manteniendo la reserva real como objetivo de producto.
4. **No es solo un cambio de CSS.** La selección por tipo de medio, fechas, capacidad, precios, reserva y operación exige datos y transiciones consistentes. Aplicar el diseño sobre datos ficticios sin unirlos al dominio dejaría intacta la ruptura funcional.
5. **T194 no debe bloquear administrativamente todo el proyecto.** Su capacidad persistida necesita completar su propio recorrido; paquete, navegación, selección y pantallas independientes pueden avanzar por separado. T194–T200 no sustituyen los criterios de cierre de los grupos de tareas reales.

## Revisión menú por menú

| Menú y referencias | Flujo que muestran las imágenes | Situación y ajuste prioritario |
|---|---|---|
| Sistema de diseño DS-01–05 | Colores, tipografía, botones, formularios, tablas y estados; navegación oscura y acentos ciruela/rojo. | Construir componentes y tokens compartidos para vistas reales. La captura indica Plus Jakarta Sans y el documento maestro menciona Inter; registrar la diferencia y confirmar la fuente vigente. No reemplazar comportamientos reales por maquetas. |
| Inicio y cuenta ACCOUNT, GLOBAL, HOME | Perfil y permisos, búsqueda general, panel de pendientes y navegación expandida o compacta. | `app.routes.ts` expone perfil y dirige inicio a `starter`. Alinear la entrada, enlaces y estados con Figma y datos autorizados; no atribuir a indicadores ilustrativos una fuente real. |
| Buscador BUS-00–04 y EXPORT | Filtros, resultados en lista, cronograma o mapa, selección, alternativa de IA y exportación. | Hay ruta `/buscador`; contrastar sus adaptadores y unir resultados y filtros a oferta autorizada. La búsqueda no reserva. Mantener selección y filtros consistentes entre vistas; IA opcional con alternativa manual y exportación según permisos. |
| Campañas CAM-01–11, EXPORT, REV | Listado y filtros; datos generales; selección de activos, paquetes y variantes; fechas y unidades específicas por medio; precios, cotización, confirmación, documentos, facturación, canje y convenio. | `/campanas` separa componente real de demostración; las referencias de ejemplo no prueban conexión al inventario real. Integrar por etapas, con identificadores y unidades compartidos. Cotizar no reserva; confirmar requiere revalidación. `REV-13NOV` presenta decisiones pendientes: facturación, canje y fechas requieren validación funcional. |
| Reportes ejecutivos DASH, MON y lightboxes | Indicadores, filtros, períodos comparados, desgloses por canal, cliente, medio, región y otros, exportación y análisis opcional. | Hay vista con adaptador real o simulado y aviso de demostración. Acordar fuentes, fórmulas, cortes, autorizaciones y reconciliación antes de mostrar cifras como definitivas. Mantener filtros al abrir y cerrar desgloses. |
| Reportes por local LOC y lightboxes | Misma navegación analítica acotada a ubicación, con desgloses propios. | El alcance local debe aplicarse desde la consulta, no solo ocultando elementos en pantalla; documentar datos, permisos y métricas antes de declarar la vista real. |
| Inventario CAN2, MED2, AST2, PER2, PAQ2, INV2, UX2 | Resumen; canales; medios y variantes; activos; períodos y capacidades; paquetes. Cada vista tiene navegación y acciones propias. | Prioridad inicial: transformar los listados reales sin perder sus API y permisos; compartir empresa y contexto. Distinguir activo identificable de capacidad por período; implementar paquete sobre referencias existentes y disponibilidad derivada, en vez de enlazar el paquete de ejemplo con datos independientes. |
| Operación OPE2 y OPE3 | Centro y trabajo individual, calendario, plan por campaña, responsables, asignación individual o masiva, tareas, evidencias, incidencias, retiro, notificaciones y reconciliación de cambios. | Las plantillas de demostración señalan que cambios no se guardan y el adaptador real revisado devuelve estado vacío. Vincular el plan a una reserva confirmada; preservar asignaciones existentes y revisar conflictos en operaciones masivas. La aprobación y cierre requieren permisos y estados reales. |

La [matriz de imágenes](matriz-imagenes-figma.md) detalla las 139 referencias individuales, incluidas las variantes de cada menú. La columna de estado no supone una validación individual del código o del navegador.

## Orden de trabajo propuesto sobre las tareas existentes

| Orden | Resultado concreto | Tareas relacionadas | Dependencia o límite |
|---|---|---|---|
| 1 | Unificar el shell visual y navegación de inventario; listados de canal, medio, activo y período conectados a sus fuentes existentes. | T058–T074; T192–T194 | Mantener selección de empresa, autorización, carga, vacío, error y guardado. No borrar los recorridos existentes. |
| 2 | Completar un caso persistido: empresa → medio → variante y unidad → activo/contexto y/o período/capacidad del mismo medio. Identificar borrador y publicación. | T062–T074, T194 | Las capacidades creadas no son disponibilidad calculada. Hibernate sigue generando el esquema local desde entidades; el entorno compartido tiene su propia estrategia pendiente en T015/T190. |
| 3 | Construir paquete real con referencias y cantidades de la oferta y enlazar la misma oferta al buscador y a la campaña. | T070–T074, T083–T098, T194–T195, T208 | Respetar modelo de capacidad, contexto y vigencia. El paquete simulado solo sirve como ejemplo identificado. |
| 4 | Aplicar tarifas y construir cotización con desglose y versión; conservar selección y referencias. | T075–T082, T099–T106, T196 | Resolver reglas comerciales, descuentos y distribución; consulta o cotización no compromete inventario. |
| 5 | Confirmar reserva persistida con revalidación y manejo de conflicto; habilitar solo cuando exista el servicio real. | T107–T115, T199, T208 | Reglas de concurrencia, idempotencia y transacción del documento maestro. No presentar una reserva simulada como confirmación real. |
| 6 | Derivar plan operativo de la reserva, asignar responsables y gestionar tareas, evidencias e incidencias. | T116–T139, T197 | Permisos, archivos y notificaciones dependen de contratos y accesos; mantener alternativa identificada cuando corresponda. |
| 7 | Finanzas y reportes con fuentes y alcance trazables; conexión externa según disponibilidad CF. | T140–T163, T201–T209 | Facturación y pago son estados separados; fórmulas, servicios y decisiones deben confirmarse. |

T195–T198 pueden avanzar con el caso simulado mientras se trabaja en los pasos reales, sin declarar continuidad de datos que no exista. Los objetivos de **25 de enero y 1 de marzo de 2027** se mantienen; la revisión no acredita su viabilidad, que depende de capacidad del equipo y respuestas externas. El orden aquí precisa el trabajo existente y no cambia casillas ni criterios de aceptación.

## Siguiente entrega técnica

Partir de `/inventario/resumen` y `/inventario/canales`, conservar consulta y guardado reales, aplicar shell, tabla y estados de Figma; continuar con `/inventario/medios`, `/inventario/activos` y `/inventario/periodos` usando la misma empresa y enlaces contextuales. Registrar qué endpoint y qué identificador alimenta cada transición. Luego conectar una variante y unidad del medio correcto a su período y capacidad, antes de incorporar ese recurso a un paquete y campaña reales. Evitar seguir agregando funciones de recuperación que no resuelvan el primer obstáculo observable.

## Decisiones y evidencias pendientes

- Confirmar versión autorizada del Figma y tipografía; las capturas muestran propuestas, no certifican comportamientos ni accesibilidad.
- Acordar el alcance exacto del hito de enero: ejemplo con simulación identificada o reserva persistida. El documento maestro sigue exigiendo el flujo real para el producto.
- Concretar reglas de publicación de capacidad, disponibilidad, tarifas, descuentos, paquetes, vigencias y reserva; no deducirlas de los números mostrados.
- Gestionar contratos, cuentas y responsables CF según [dependencias-servicios-cf](dependencias-servicios-cf.md); el borrador no demuestra envío o aceptación.
- Obtener fuentes y definiciones de indicadores, facturación y canje; no inferir las fórmulas de una pantalla.
- Confirmar el proyecto servido: las tareas indican frontend `D:/Mbrion/1/SDD 2/starterkit` y backend `D:/Mbrion/1/SDD 2/bkp-root`; también existe `booking/starterkit`. Verificar directorio y configuración antes de cambiar o arrancar una copia.

**Evidencia:** [tareas](tasks.md), [plan](plan.md), [plan de cierre](plan-ejecucion-cierre-2027.md), [modelo](data-model.md), [contrato](contracts/frontend-integration.md), [diagnóstico previo de inventario](revision-flujo-inventario-figma.md) y documento maestro `Recursos/CF_MEDIA_ESPECIFICACIONES_INICIO_DESARROLLO_2026-11-05.md`. Las copias del documento maestro facilitadas anteriormente coinciden en SHA-256. No se modificó código de aplicación ni se ejecutaron pruebas en esta revisión.
