# Contraste de la reunión WM con la planificación

**Fecha de revisión:** 27-12-2026. **Solicitud:** incorporar al plan los hallazgos de la transcripción y revisar las tareas. **Fuente:** `D:/Mbrion/1/Recursos/Análisis WM/08_transcripcion_con_marcas_de_tiempo.srt`. Las marcas de tiempo corresponden al SRT facilitado. La transcripción termina durante la explicación del buscador, en torno a `00:42:59`, y contiene pasajes ininteligibles; no incluye las imágenes mostradas. Sus propuestas y ejemplos no acreditan por sí solos aprobación del cliente.

**Fuentes contrastadas:** [especificación](spec.md), [plan](plan.md), [modelo](data-model.md), [tareas](tasks.md), [contrato](contracts/frontend-integration.md), [plan de cierre](plan-ejecucion-cierre-2027.md), [revisión de Figma](revision-integral-menus-figma.md) y `Recursos/CF_MEDIA_ESPECIFICACIONES_INICIO_DESARROLLO_2026-11-05.md`. Esta revisión documental se apoya en las inspecciones anteriores de código; no verifica ejecución actual, permisos, contratos externos ni datos persistidos nuevos.

## Hallazgos y cobertura

| Tiempo | Hallazgo | Contraste y trabajo relacionado | Estado |
|---|---|---|---|
| 00:00–01:22 | La gestión en archivos dificulta conocer disponibilidad y ventas. | Objetivo de spec y DEV-04 a DEV-10. | Alineado; la automatización completa no está acreditada. |
| 08:02–09:15 | Levantar catálogos e inventario y consultar oferta por filtros. | DEV-03–05 y DEV-08, T052–T074, T091–T098 y T214. | Alineado; priorizar referencias persistidas. |
| 09:15–10:11 | Se menciona Gemini y Vertex para asistencia. | DEV-16 y T206. | La mención no acredita aprobación de datos, acceso o contrato. |
| 10:19–10:57 | Búsqueda, preselección y cotización preceden a la confirmación que compromete el espacio. | AC-03 y DEV-08–10; T091–T115, T199 y T214. | Alineado; no se acredita una reserva real por un mock. |
| 12:03–14:35 | La oferta puede estar en un local, emplazamiento o plataforma. | Modelo de contextos, DEV-03/04 y T052–T066. | Alineado; no exigir local al emplazamiento o plataforma. |
| 15:09–16:42 | País, empresa, filial, formato y local se relacionan jerárquicamente. | DEV-03 y T204. | Confirmar jerarquías e identificadores de CF; no sustituir sus maestros. |
| 18:06–23:13 | Los canales agrupan medios; los ejemplos no constituyen catálogo cerrado. | DEV-04 y T058–T066. | Alineado; permitir evolución según reglas y permisos. |
| 23:13–27:40 | Variantes describen caras, posiciones web o formatos editoriales. | DEV-04/05, T058–T074. | Alineado; no extrapolar reglas de capacidad. |
| 28:11–28:34 | Se cita una percha sin variantes comerciales visibles. | El documento maestro describe activo con variante. T210. | Representación interna pendiente; puede avanzarse con variantes explícitas. |
| 29:49–31:30 | Las caras de una góndola pueden comercializarse por separado. | DEV-04 y DEV-10; T211. | Definir estructura compartida y conflictos de reserva, no inferidos de la reunión. |
| 32:38–35:45 | Se busca evitar crear manualmente un activo por cada cupo de revista. | Período y capacidad por variante/unidad, DEV-05 y T212. | Alineación conceptual; falta decidir fondos compartidos y equivalencias. |
| 36:55–40:25 | Se discute posible duplicidad; integración de planometría se plantea para etapa posterior y se sugiere una alerta. | T213 y T204. | Sugerencia por acordar; no imponer bloqueo automático ni añadir integración al primer recorrido. |
| 42:30–42:59 | La búsqueda manual contempla canal, ubicación y fechas. | DEV-08, T091–T098 y T214. | Alineado; transcripción interrumpida. |

## Acciones concretas y decisiones

1. **Medio sin variantes visibles:** comparar variante interna predeterminada con relación opcional y registrar impacto en entidad, datos, API, interfaz y compatibilidad. Producto decide; T210. No alterar nulabilidad solo a partir del SRT.
2. **Estructura y caras:** identificar cada unidad vendible y acordar si la estructura completa se vende y qué conflictos genera con sus caras. Registrar ejemplos antes de implementar la combinación; T211. El caso de una variante explícita puede avanzar independientemente.
3. **Ediciones y capacidad:** mantener período, contexto, variante y unidad; confirmar si los formatos comparten cupo y las equivalencias entre ellos; T212. Una cantidad registrada en borrador no representa disponibilidad publicada.
4. **Duplicados:** acordar alcance y normalización del código; evaluar alerta de coincidencias físicas sin convertirla automáticamente en prohibición; T213. La relación con planometría queda fuera del primer recorrido mientras no exista otra decisión.
5. **Cadena de datos:** documentar el mismo identificador y unidad de inventario en selección, cotización y reserva; T214. Aplicar autorización por empresa y alcance en backend. Identificar explícitamente los datos simulados.

## Estado de las tareas y consecuencias para el calendario

Antes de esta actualización se contaron 209 tareas con identificadores únicos: 58 completadas y 151 pendientes. Se añaden cinco tareas de trazabilidad y decisiones (T210–T214), todas pendientes; el total pasa a **214**, con **58 completadas y 156 pendientes**. La cuenta es de casillas, no un porcentaje de producto, ya que hay tareas integradoras y subtareas relacionadas. No se cambiaron los estados anteriores ni se verificó nuevamente cada cierre en ejecución.

T194 sigue abierta según su evidencia, pero no impide avanzar en tareas independientes ni en el recorrido explícitamente simulado T195–T198. T199 y DEV-10 conservan las condiciones para reserva real. La secuencia sigue inventario → búsqueda/campaña → cotización → reserva → operación/reportes; la demostración del 25-01-2027 y la entrega objetivo del 01-03-2027 conservan sus fechas sin garantía de viabilidad. Se mantiene la diferencia entre el guion histórico que menciona reserva persistida y el plan vigente que admite simulación identificada para enero; debe confirmarse el alcance de la demostración con producto.

## Cambios documentales y límites

Esta incorporación afecta documentación y planificación: spec, plan, investigación, modelo, contrato, tareas, quickstart, cronograma, dependencias y plan de cierre. **Solicitante:** usuario del proyecto. **Validador de negocio y técnico:** pendientes de asignación. **Impacto potencial posterior:** datos, UX, API, disponibilidad, permisos y calendario según las decisiones anteriores; no se modifica el esquema ni la implementación en esta revisión. La base local limpia conserva la generación de tablas con Hibernate desde entidades, según la autorización vigente; la evolución de entornos compartidos se decide aparte.

No se ejecutaron pruebas, compilaciones ni flujos de aplicación. La revisión no modifica la constitución, el documento maestro de origen, los CSV de Jira ni registra cambios en Jira; esos artefactos no deben presentarse como sincronizados automáticamente.
