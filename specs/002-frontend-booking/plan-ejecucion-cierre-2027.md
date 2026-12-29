# Plan de ejecución para avanzar y cerrar Booking Planner

**Aclaración de reunión WM:** [análisis con marcas de tiempo](analisis-transcripcion-wm.md) y T210–T214 complementan los tramos de inventario y reserva. Se puede seguir con inventario y búsqueda usando los modelos existentes mientras producto decide variantes sin presentación, estructura/caras y capacidad compartida; no se incluyen integraciones de planometría como bloqueo del recorrido.

**Fecha de referencia:** 27 de diciembre de 2026. **Alcance:** demostración el 25 de enero de 2027 y entrega total objetivo el 1 de marzo de 2027. Las fechas son objetivos de planificación: la capacidad del equipo, las ausencias, las aprobaciones y las fechas de los servicios CF no están confirmadas. Este plan no acredita una fecha de entrega viable ni cambia la especificación.

## 1. Punto de partida y criterio de avance

El [documento maestro](../../Recursos/CF_MEDIA_ESPECIFICACIONES_INICIO_DESARROLLO_2026-11-05.md) organiza el alcance en DEV-01–DEV-17 y define criterios AC-01–AC-26. La [lista vigente](tasks.md), al preparar este plan, contiene 209 casillas: 58 cerradas y 151 abiertas; no son unidades de esfuerzo comparables y no representan porcentaje de producto completado. T200–T209 son tareas de seguimiento adicionales y se relacionan con tareas anteriores, por lo que no deben sumarse como funcionalidades independientes.

Evidencia documentada: empresa, canal, medio, variante, activo y asignación al contexto del caso local; `PERIODO-DEMO` en borrador. La lectura de capacidad vacía se observó; existen creación y edición de capacidad en código, pero el recorrido autenticado con variante y unidad del mismo medio no está documentado como completo. `PAQ-DEMO`, campaña, propuesta, operación y reporte de demostración son simulados y su recorrido completo sigue pendiente. La compilación no acredita integración ni funcionamiento final.

**Modo de trabajo:** usar las tareas existentes; resolver primero el siguiente impedimento del recorrido y evitar ampliar características que no sean necesarias para la entrega en curso. Registrar cada resultado con fecha, entorno, fuente del dato, evidencia e incidencia. Una parte simulada puede satisfacer la demostración si está identificada y cumple la tarea correspondiente; no acredita persistencia, reserva ni integración real. No cerrar las tareas matrices DEV por cerrar el caso de demostración.

## 2. Cómo pasar de T194 a las siguientes tareas

| Orden | Tarea | Acción concreta | Evidencia para cierre o avance | Si aparece un bloqueo |
|---:|---|---|---|---|
| 1 | T194 | En la base aislada del caso, consultar `PERIODO-DEMO` y sus relaciones. Preparar capacidad para el medio compatible y un paquete del caso usando una fuente persistida o mock identificado, como permite la tarea. Para capacidad persistida se necesitan variante y unidad compatibles del mismo medio; consultar antes de crear para evitar duplicados. | Registrar período, capacidad y paquete, su procedencia y relación con el caso; si se usa la ruta real de capacidad, registrar creación/consulta y estado en el entorno. La publicación real no se declara completada por preparar el paquete simulado. | Registrar el fallo específico y continuar T195–T198 con los ejemplos disponibles; mantener abierto únicamente el criterio que no esté demostrado. No añadir mejoras de recuperación que no resuelvan el impedimento. |
| 2 | T195 | Abrir la campaña de demostración, cargar `PAQ-DEMO` y un cliente simulado e incorporar los ítems del caso. | Identificar cliente, paquete e ítems como simulados y documentar el resultado del flujo. La integración CF y la campaña real permanecen en T083–T090. | Corregir el fallo que impida preparar la propuesta; no esperar al contrato de CF para usar el mock autorizado. |
| 3 | T196 | Preparar la propuesta y la cotización simulada del mismo caso y pasar a operación. | Registrar caso, elementos, cantidades y rangos; confirmar que el recorrido no registra reserva ni envía documentos reales. | Conservar la simulación claramente rotulada y registrar lo pendiente del contrato real. |
| 4 | T197 | Mostrar operación, revisión de ejemplo, condición financiera y reporte del mismo caso. | Registrar que el mismo caso llega al reporte y distinguir datos temporales de los persistidos; no presentar la revisión como evidencia aprobada ni la condición como pago. | Registrar el componente o transición fallida; corregir lo necesario para completar el caso. |
| 5 | T198 y T200 | Ensayar los pasos del [guion](guion-demostracion-25-enero-2027.md), registrar incidentes, responsables y resultados. | Evidencia del recorrido y su origen, responsable asignado y resultado de cada paso; anotar fallos abiertos. T200 solo cierra cuando se cumpla su criterio transversal. | Documentar y priorizar defectos que impidan demostrar el flujo. |

**Reglas prácticas:** consultar antes de reintentar una creación con resultado incierto; usar la base de demostración aislada y mantener la sesión durante la parte simulada, ya que su estado es temporal. Si el esquema local no tiene una protección requerida, documentar la diferencia y resolverla en ese entorno conforme al modelo Hibernate y las restricciones específicas necesarias; no trasladar cambios a entornos compartidos por inferencia.

## 3. Plan por resultados

| Ventana propuesta | Resultado | Tareas existentes | Dependencias y salida |
|---|---|---|---|
| 28–30 diciembre | Recuperar entorno, datos y permisos del caso; comenzar por el primer fallo real de T194 y preparar fuentes para la demostración. | T189–T194, T200 | Entorno local aislado, Keycloak de prueba y datos documentados; registrar qué se pudo demostrar. |
| 4–8 enero | Completar capacidad o alternativa permitida, paquete y preparación de campaña de demostración; gestionar solicitud a CF. | T194–T195, T201–T205, T209 | Las solicitudes son borradores hasta que se envíen; CF debe confirmar responsable, contrato, ambiente y fecha. |
| 11–15 enero | Conectar y recorrer campaña, ítems, selección y propuesta simulada del mismo caso. | T195–T196, T207 | Cliente y clasificación simulados identificados; el modo real se integra solo con contrato y acceso aprobados. |
| 18–22 enero | Completar operación y reporte de demostración; ensayo y corrección de fallos que bloqueen la presentación. | T197–T198, T200 | Guion con resultado y evidencia por paso; no se acredita reserva real. |
| 25 enero | Presentar el caso transversal y anotar observaciones. | T198, T200 | Identificar persistencia y simulación en cada paso. |
| 26 enero–12 febrero | Completar capacidad y paquetes, tarifas, campañas e ítems reales y el flujo de cotización según dependencias. | T067–T090, T099–T106, T207–T208 | Reglas comerciales y contratos necesarios aprobados; cotizar no reserva (AC-03). |
| 1–19 febrero | Completar reserva, cambios y cancelación en el ámbito acordado. | T107–T115, T199, T208 | ADR-07 y reglas aplicables; PostgreSQL, conflictos, idempotencia y ausencia de sobreventa, incluidos AC-01–AC-06 y AC-19. |
| 1–24 febrero | Conectar planes, tareas, ejecución, evidencia y notificaciones a los hechos reales correspondientes. | T116–T139, T205 | Reserva confirmada para plan real; políticas de evidencia y contratos externos. El fallo de notificación no revierte la reserva (AC-26). |
| 8–26 febrero | Finanzas, reportes, exportación e IA conforme al alcance y decisiones aprobadas. | T140–T163, T206 | Estado financiero independiente (AC-18), alcance y reconciliación (AC-20–AC-24); alternativa manual si IA no está aprobada o falla (AC-25). |
| 15–26 febrero | Aceptación, seguridad, recuperación, despliegue de prueba y correcciones. | T015–T017, T164–T165, T168 | Entornos y responsables confirmados; evidencia de criterios críticos, estrategia compartida y recuperación; los resultados históricos no acreditan la versión actual. |
| 1 marzo | Entrega total contra criterios acordados. | DEV-17 | Aceptación y registro explícito de cualquier pendiente por producto y responsables. |

Las ventanas se solapan como objetivos para distintos perfiles y no autorizan omitir dependencias. La fecha de CF es desconocida. Producto y el equipo deben estimar esfuerzo, asignación y capacidad antes de comprometer la fecha final.

### Responsables por asignar

| Frente | Perfil propuesto | Responsabilidad inmediata |
|---|---|---|
| Caso y aceptación | Producto y líder técnico | Definir responsable del ensayo, priorizar fallos y aceptar o rechazar cada resultado documentado. |
| Backend y datos | Desarrollo Java y responsable de base local | Preparar el caso compatible y completar servicios y reglas de negocio sin afectar ambientes compartidos. |
| Frontend | Desarrollo Angular | Completar el recorrido, identificar simulaciones y corregir los impedimentos de interfaz. |
| Integraciones | Responsable de integración y contacto CF | Gestionar la solicitud, contratos, ambientes y fechas, y actualizar T201–T209. |
| Calidad y salida | Responsable de calidad y operaciones | Organizar evidencia, permisos, criterios de aceptación y recuperación. |

Un mismo integrante puede asumir varios perfiles; mientras no se conozcan nombres y dedicación, la simultaneidad de las ventanas no está garantizada.

## 4. Ruta crítica y dependencias

**Ruta de demostración:** entorno y datos → T194 período/capacidad/paquete del caso → T195 campaña e ítems simulados → T196 propuesta → T197 operación y reporte → T198/T200 evidencia. Las tareas posteriores pueden prepararse cuando no dependan de que T194 esté cerrada; los datos simulados no sustituyen la integración real.

**Ruta de producto:** inventario y capacidad con reglas → tarifas y campañas → cotización versionada → reserva transaccional → plan y ejecución → finanzas y reportes → aceptación. Integraciones CF, identidad, almacenamiento y comunicaciones se gestionan desde el inicio mediante [dependencias-servicios-cf.md](dependencias-servicios-cf.md), sin esperar para trabajar en capacidades independientes.

Bloqueos a seguir con responsable propuesto, fecha solicitada y estado: cliente y proveedor CF, clasificación y sectores, identidad y accesos; reglas de tarifas, vigencias y reserva; archivos y comunicaciones; datos y fórmulas de reportes; entornos compartidos y recuperación. El [borrador de solicitud](borrador-solicitud-servicios-cf.md) aún no acredita envío ni respuesta. No afirmar que un contrato está aprobado por existir una propuesta.

## 5. Tablero diario y definición de terminado

Usar los identificadores existentes como referencia para Jira; [jira-dependencias-cf-2027.csv](jira-dependencias-cf-2027.csv) contiene propuestas para T200–T209 y no acredita importación. Cada tarea activa debe mostrar: resultado observable, persona asignada, siguiente acción, dependencia, estado (pendiente, en curso, bloqueada, lista para verificar o terminada), fecha y evidencia. Si queda bloqueada, registrar causa y dueño y continuar otra tarea independiente.

Cerrar una tarea solo cuando se cumpla su texto y exista evidencia apropiada. La demostración debe diferenciar persistencia local, dato simulado y servicio externo real. El cierre definitivo requiere además los contratos, permisos, reglas y criterios de aceptación que correspondan; un build o un mock aislado no bastan. Las comprobaciones y pruebas necesarias para aceptación se planifican en las tareas originales; su ejecución y resultados deben registrarse cuando se realicen, sin asumir que ya ocurrieron.

## 6. Próxima ejecución concreta

1. Revisar el estado actual de los procesos y de la base aislada; no duplicar datos existentes ni modificar bases compartidas.
2. Abrir `MEDIO-CAP-DEMO` y `PERIODO-DEMO`; consultar si existen variante, unidad y capacidad compatibles. Preparar únicamente lo que falte en el entorno de demostración y registrar el resultado o el primer error concreto.
3. Continuar al paquete y campaña de demostración y ejecutar el guion hasta reporte con la misma sesión; registrar cada paso y corregir fallos que detengan el recorrido.
4. Actualizar T194–T198 y T200 según la evidencia obtenida; conservar abiertas las integraciones reales y las demás condiciones que no estén demostradas.
