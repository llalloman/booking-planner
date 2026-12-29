# Cronograma propuesto: CF Media Booking Planner

**Trazabilidad WM, 27 de diciembre:** T210–T214 complementan las actividades existentes de inventario, disponibilidad y reserva; ver [análisis](analisis-transcripcion-wm.md). No se alteran los hitos ni se asignan fechas o responsables aún no confirmados.

**Actualizado:** 16 de diciembre de 2026. **Horizonte:** 16 de diciembre de 2026 al 1 de marzo de 2027.

**Replanificación operativa, 22 de diciembre de 2026:** se prioriza un caso transversal común para la demostración. El desglose ejecutable T189–T199 está en [tasks.md](tasks.md); los plazos originales de ambos hitos se conservan. Las fechas por entrega siguen siendo ventanas propuestas y no representan porcentaje completado. La asignación nominal y la capacidad efectiva del equipo siguen pendientes.

**Dependencias CF, 27 de diciembre de 2026:** la [matriz de servicios](dependencias-servicios-cf.md) y T200–T209 agregan seguimiento para identidad, clientes, clasificación, catálogos, comunicaciones, archivos e IA. El PDF analizado es una solicitud propuesta; no confirma entrega, contratos ni responsables. Se prioriza el caso transversal con mocks identificados mientras se gestionan los servicios reales. La reserva real y la aceptación de integraciones conservan sus criterios propios.

Las diez filas adicionales para preparar en Jira están en [jira-dependencias-cf-2027.csv](jira-dependencias-cf-2027.csv), separado del cronograma anterior. Sus fechas son objetivos internos propuestos, no compromisos de CF. Antes de importar, revisar incidencias existentes para evitar duplicados; los vínculos entre tareas y bloqueos deben configurarse en Jira. El borrador de la comunicación está en [borrador-solicitud-servicios-cf.md](borrador-solicitud-servicios-cf.md) y no se ha enviado.

| Ventana | Resultado prioritario |
|---|---|
| 22–30 diciembre | Línea base, entorno local y datos del caso. |
| 4–8 enero | Catálogo e inventario para el caso, con persistencia o mock identificado. |
| 11–15 enero | Campaña, ítems, selección y cotización simulada del mismo caso. |
| 18–22 enero | Recorrido integrado, correcciones, guion y ensayo. |
| 25 enero | Presentación del primer entregable. |
| 26 enero–12 febrero | Capacidad, tarifas, cotización y reserva reales. |
| 15–26 febrero | Operación, integraciones, reportes y aceptación según alcance acordado. |
| 1 marzo | Entrega total contra criterios aprobados. |

## Hitos y supuestos

- **25 de enero de 2027:** presentación al cliente de un recorrido completo de demostración, desde el acceso y el catálogo hasta el reporte. Cada paso debe indicar si usa persistencia real o datos simulados; no se presentan confirmaciones simuladas como reservas reales.
- **1 de marzo de 2027:** entrega total del proyecto.
- Las fechas son una propuesta de planificación, no una estimación validada. El plazo reducido requiere trabajo en paralelo y validar capacidad y dedicación del equipo, feriados aplicables, responsables y tiempos de respuesta de terceros. Las barras indican ventanas de trabajo, no esfuerzo ni avance.
- El primer entregable es un corte transversal para demostrar todos los flujos; las barras que continúan después de enero representan su implementación y validación completas. El trabajo puede comenzar sobre lo ya construido, pero una barra no implica que esté terminado.

## Diagrama de Gantt

```mermaid
gantt
    title Booking: demostración y entrega integral
    dateFormat YYYY-MM-DD
    axisFormat %d/%m
    excludes weekends
    section Preparación
    DEV-01 Entornos, CI y esquema            :d01, 2026-12-16, 2027-01-15
    DEV-02 Identidad y permisos              :d02, 2026-12-16, 2027-01-22
    Contratos y decisiones prioritarias      :gate, 2026-12-16, 2027-01-08
    section Corte demostrable
    DEV-03 Organización y catálogos          :d03, 2026-12-21, 2027-01-22
    DEV-04 Medios, variantes y activos       :d04, 2026-12-21, 2027-02-05
    DEV-05 Capacidad y paquetes              :d05, 2027-01-04, 2027-02-12
    DEV-06 Tarifas y reglas                  :d06, 2027-01-04, 2027-02-12
    DEV-07 Campañas e integración CF          :d07, 2026-12-21, 2027-02-12
    DEV-08 Explorador y selección            :d08, 2027-01-04, 2027-02-19
    Recorrido integral de demostración        :demo, 2027-01-04, 2027-01-22
    Presentación primer entregable            :milestone, m1, 2027-01-25, 0d
    section Integración y entrega final
    DEV-09 Cotización y envío                :d09, 2027-01-11, 2027-02-19
    DEV-10 Reserva y concurrencia            :d10, 2027-01-25, 2027-02-19
    DEV-11 Planes y tareas                   :d11, 2027-02-01, 2027-02-22
    DEV-12 Ejecución y evidencia             :d12, 2027-02-01, 2027-02-24
    DEV-13 Notificaciones                   :d13, 2027-02-01, 2027-02-24
    DEV-14 Referencias financieras           :d14, 2027-02-01, 2027-02-24
    DEV-15 Reportes y exportación            :d15, 2027-02-08, 2027-02-25
    DEV-16 Asistente y consultas             :d16, 2027-02-08, 2027-02-25
    DEV-17 Aceptación y salida               :d17, 2027-02-15, 2027-02-26
    Entrega total                            :milestone, m2, 2027-03-01, 0d
```

Las ventanas se solapan para permitir preparación de contratos, interfaz y pruebas en paralelo. **Los pasos funcionales que consumen otra entrega deben usar una versión disponible de esa dependencia**; por ejemplo, la confirmación de reserva requiere capacidad, tarifas, campañas y cotización, y el plan automático requiere una reserva confirmada. No se interpretan los comienzos de barras como autorización para saltar esas dependencias.

## Recorrido para el 25 de enero

1. Ingresar con un usuario de demostración y seleccionar una empresa.
2. Mostrar catálogo con un activo, una capacidad y un paquete; distinguir datos reales y simulados.
3. Seleccionar un cliente, crear una campaña y añadir ítems.
4. Recorrer selección, cotización y confirmación; identificar claramente cualquier acción simulada y sus resultados.
5. Mostrar plan, tarea y evidencia, condición financiera y reporte o exportación del mismo caso, indicando la fuente de cada dato.
6. Registrar en una ficha las funciones conectadas, las simuladas y los pendientes; preparar datos y guion reproducible para la presentación.

El objetivo de enero es presentar el recorrido completo. No acredita que reserva concurrente, integraciones externas, autorización definitiva o salida productiva estén terminadas. Los criterios finales y las pruebas de aceptación siguen el documento maestro, sección 14.

## Entregas y dependencias

| Entrega | Resultado previsto | Dependencias principales |
|---|---|---|
| DEV-01–02 | Entornos, sesión y autorización | Infraestructura, Keycloak y matriz de permisos |
| DEV-03–04 | Organización e inventario base | DEV-02, datos y contratos de catálogo |
| DEV-05–06 | Capacidad, paquetes y tarifas | DEV-04, reglas de capacidad y políticas comerciales |
| DEV-07–09 | Campaña, exploración y cotización | DEV-02–06, WS CF, archivos y correo |
| DEV-10 | Reserva, conflicto y cancelación | DEV-05–07/09, reglas de concurrencia e idempotencia |
| DEV-11–14 | Operación, notificaciones y referencias financieras | DEV-10, plantillas y contratos de evidencia/notificación |
| DEV-15–16 | Reportes y asistente | DEV-08/10/12/14, fórmulas y contrato de IA |
| DEV-17 | Aceptación, recuperación y entrega | Entregas incluidas, ambiente y criterios aprobados |

## Carga a Jira

El archivo [jira-cronograma-2027.csv](jira-cronograma-2027.csv) contiene una fila por entrega, el corte de demostración y ambos hitos. En el importador CSV de Jira, seleccionar el proyecto y mapear `Summary`, `Issue Type`, `Description`, `Start date`, `Due date` y `Labels` a los campos disponibles. Si el proyecto no tiene campo de inicio o el tipo `Task`, adaptar el mapeo antes de importar. Las dependencias se incluyen en la descripción; deben convertirse en enlaces de bloqueo de Jira y comprobarse en el cronograma tras la importación. Las filas son propuestas y no asignan responsables ni porcentajes de avance.

Fuente: [documento maestro, secciones 13 y 14](../../Recursos/CF_MEDIA_ESPECIFICACIONES_INICIO_DESARROLLO_2026-11-05.md), [plan integrado](plan.md) y [tareas](tasks.md).
