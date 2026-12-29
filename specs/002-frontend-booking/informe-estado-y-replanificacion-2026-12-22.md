# Informe de estado y propuesta de replanificación

**Fecha de corte:** 22 de diciembre de 2026.  
**Hitos vigentes:** demostración integral el 25 de enero de 2027 y entrega total el 1 de marzo de 2027.

## 1. Diagnóstico ejecutivo

El proyecto tiene una base de código considerable, pero el backlog no permite reconocer bien los avances parciales. Hay pantallas de demostración, entidades Java y servicios locales de catálogo e inventario, además de una API inicial de campañas. Una parte importante está detrás de opciones desactivadas y no cuenta todavía con evidencia reciente del recorrido completo.

La planificación también agrupa en una sola casilla desarrollo, pruebas, contratos y aprobación; por eso una tarea puede permanecer abierta aun cuando parte del código ya existe. Al mismo tiempo, existen funcionalidades del documento maestro que no se pueden dar por construidas solo porque existan entidades, pantallas o una compilación correcta. En particular, la reserva transaccional, la cotización versionada y la operación completa todavía requieren trabajo.

**Recomendación:** conservar las fechas como objetivos, separar el primer entregable demostrable del cierre funcional y del despliegue, y organizar el trabajo alrededor de un solo caso que atraviese el sistema. La viabilidad de terminar todo el alcance el 1 de marzo depende de la capacidad real del equipo, las integraciones y las decisiones que se tomen; el repositorio no permite garantizarla hoy.

## 2. Qué se revisó

- `tasks.md`, `plan.md`, `data-model.md`, `quickstart.md`, el cronograma y las fichas de integración.
- El alcance y la secuencia del documento maestro CF Media.
- La configuración Angular de desarrollo y producción, controladores Java de inventario y campañas y documentación local del backend.
- El estado de cambios en los tres repositorios. No se ejecutaron pruebas, servicios ni consultas a PostgreSQL durante esta revisión; las observaciones de ejecución mencionadas abajo provienen de evidencia histórica documentada.

## 3. Estado del backlog

El archivo contiene **188 casillas: 54 marcadas y 134 abiertas**. Las casillas son de tamaño y alcance desiguales; estos valores **no representan el porcentaje de funcionalidad terminada ni el esfuerzo restante**. Los grupos incluyen fichas documentales ya cerradas y tareas amplias todavía abiertas.

| Grupo del plan | Casillas cerradas / total | Lectura del estado |
|---|---:|---|
| DEV-03 organización y catálogos | 1 / 11 | Ficha completada; desarrollo y validación integral permanecen abiertos. |
| DEV-04/05 inventario y capacidad | 2 / 19 | Fichas completadas y varias capacidades parciales; no hay cierre integrado. |
| DEV-06/07/08 tarifas, campañas y explorador | 3 / 27 | Fichas completadas; campañas e interfaces parciales, reglas e integración pendientes. |
| DEV-09/10 cotización y reserva | 2 / 20 | Fichas completadas; cierre comercial y reserva real pendientes. |
| DEV-11/12/13 operación y notificaciones | 3 / 27 | Fichas completadas; operación integral y contratos de notificación pendientes. |
| DEV-14/15/16 finanzas, reportes e IA | 3 / 27 | Fichas completadas; funcionalidades definitivas y fuentes pendientes. |
| DEV-17 aceptación | 3 / 5 | Documentación adelantada; aceptación integrada y controles finales abiertos. |

Estas filas no incluyen las fases generales anteriores; por eso no deben sumarse como total del proyecto.

## 4. Estado funcional observado

| Área | Evidencia de avance | Qué falta para considerarla lista |
|---|---|---|
| Acceso y organización | Existen sesión Keycloak, controles de capacidad y alcance, catálogos y un mecanismo local de permisos provisionales. | Demostrar acceso y denegación con dos usuarios y empresas; decidir y configurar permisos definitivos. |
| Canales, medios, variantes y activos | Hay entidades y endpoints de consulta y creación; existen operaciones adicionales provisionales de edición, contextos, ubicación y plataforma. | Levantar el esquema local compatible, habilitar el recorrido seleccionado y comprobar persistencia, alcance y errores. Algunas operaciones están protegidas por opciones desactivadas. |
| Períodos, capacidad y paquetes | Hay entidades y consultas/escrituras parciales; en frontend existen borradores de demostración. | Completar capacidad y composición con datos persistidos, demanda por componente y disponibilidad. Las consultas de períodos y capacidad son opcionales. |
| Campañas e ítems | La API inicial contempla borradores, contactos y participantes; existen endpoints opcionales para ítems y clasificación. El frontend tiene flujos de demostración y componentes reales. | Conectar y comprobar un caso completo con la empresa, el cliente y los ítems; completar relaciones comerciales y contrato definitivo. |
| Exploración y cotización | Hay selección y vista previa simulada que identifica componentes compartidos. | Disponibilidad y tarifas reales; versión comercial inmutable y documento. La vista previa no genera ni envía cotización real. |
| Reserva y cambios | Existe diseño y entidades relacionadas en el modelo. | Implementar y demostrar confirmación transaccional, conflictos, idempotencia, cambios y cancelación con PostgreSQL. |
| Operación, finanzas y reportes | Hay pantallas y datos de demostración; el maestro describe el alcance esperado. | Persistencia y servicios para el plan operativo, tareas, evidencias, notificaciones, referencias financieras y reportes con fuentes verificadas. |
| IA e integraciones | El documento identifica las interfaces previstas. | Definir proveedor, datos y permisos, y conectar los servicios incluidos en el alcance final. Para el primer recorrido se pueden usar respuestas simuladas identificadas. |

El documento `BACK/docs/estado-implementacion-campanas.md` contiene afirmaciones históricas que ya no reflejan toda la evolución de ítems e inventario. Conviene actualizarlo desde el código y fechar cada observación, para evitar interpretaciones contradictorias.

## 5. Por qué no se cierran algunas tareas

1. **Casillas demasiado grandes.** Por ejemplo, T062–T065 abarcan modelo, autorización, API, UI y comprobaciones para todo DEV-04. La existencia de una parte no cumple la tarea completa. T045 también depende de T040 y de demostrar los estados de campaña.
2. **Implementación parcial y configuración apagada.** `environment.development.ts` está en `modoDatos: 'simulado'` y mantiene varias opciones de inventario y campañas en `false`. Producción tiene `modoDatos: 'real'`, pero URL de API y Keycloak vacías. Esto explica por qué tener código no significa que el recorrido real esté disponible con la configuración actual.
3. **Compilación no equivale a recorrido funcionando.** En turnos recientes compilaron Angular y Java. La guía registra pruebas históricas aprobadas, pero no acredita que la versión actual completa funcione con PostgreSQL, Keycloak y la UI; se necesita nueva evidencia del corte elegido.
4. **Decisiones que ya se tomaron no están separadas de las pendientes.** El usuario autorizó mocks provisionales; los canales pertenecen a empresa y país, con una empresa por país; las asignaciones activo-contexto requieren inicio y fin e incluyen ambos días; Hibernate genera el esquema local a partir de entidades. Ninguna de estas decisiones debería volver a pedirse para avanzar en el entorno local y la demostración.
5. **Persistencia local y despliegue compartido tienen alcances distintos.** Hibernate está configurado para `update` local en `CONSOLA`. Debe verificarse en una base local apropiada; el hecho de definir entidades no demuestra que existan tablas o que una base previa haya adquirido todas las restricciones. T015 además pide comparar y definir recuperación para ambientes compartidos. Se puede cerrar una subtarea local sin dar por cerrada esa parte compartida.
6. **Contratos definitivos e integraciones externas.** Los datos de clientes, correo, archivos y otros servicios externos aún necesitan sus contratos o adaptadores reales. La autorización previa para mocks permite avanzar el recorrido de enero; no acredita la integración definitiva.
7. **Trabajo distribuido en cambios sin registrar.** En esta revisión `booking` tenía 3 archivos modificados; `starterkit`, 75 cambios, 31 sin seguimiento; y `bkp-root`, 203 cambios, 51 sin seguimiento. Estas cifras no indican defectos, pero dificultan identificar una versión reproducible del entregable. Es necesario revisar, agrupar y registrar los cambios antes de preparar un corte estable.

## 6. Ajustes concretos al plan

### 6.1 Separar estados y criterios

Dividir las tareas amplias por capacidad y registrar para cada una: **pendiente de desarrollo**, **implementada**, **integrada localmente**, **verificada**, **aceptada**, o **bloqueada**, incluyendo responsable, evidencia y causa. En Jira pueden ser subtareas o estados adicionales. Mantener los identificadores actuales y enlazar las nuevas subtareas para no perder trazabilidad.

Ejemplo para T062–T065: canal por empresa/país; medio y contextos; variante; activo; asignación activo-contexto; cada elemento con frontend, servicio, esquema Hibernate local y validación propia. Dejar una tarea integradora DEV-04 para el recorrido completo. T015 debe separar esquema local, diagnóstico de esquema existente y procedimiento compartido; no marcar como resuelta la recuperación compartida solo por tener entidades.

### 6.2 Primer entregable: un caso transversal

Preparar una empresa de un país, un canal, un medio, una variante y un activo o paquete; una campaña de un cliente simulado; selección, cotización simulada y recorrido posterior hasta operación y reporte del **mismo caso**. Para cada paso registrar si se persiste, si usa mock y si el resultado tiene efecto real. Las acciones de confirmación, envío y pago simulados deben identificarse claramente.

El caso de demostración debe tener datos reproducibles, guion, responsables y criterios de aceptación. El objetivo es un recorrido coherente; los mocks ya autorizados evitan esperar contratos externos para presentar los pasos de enero.

### 6.3 Ruta crítica hacia la entrega total

1. Entorno reproducible, usuario/empresa y generación de tablas locales mediante Hibernate.
2. Inventario y capacidad suficientes para un caso persistido; tarifas y composición de paquete.
3. Campaña e ítems conectados; cotización versionada.
4. Reserva transaccional y manejo de conflictos y reintentos.
5. Plan, tarea y evidencia vinculados a la reserva; notificaciones y referencias financieras.
6. Reportes sobre los datos del caso; integraciones reales incluidas en alcance; aceptación, seguridad, recuperación y despliegue.

Las interfaces, adaptadores simulados y documentación pueden avanzar en paralelo con cada dependencia. La confirmación real de reserva debe esperar la disponibilidad y las reglas necesarias, y la operación real debe vincularse con una confirmación persistida.

### 6.4 Priorización propuesta

| Ventana | Resultado verificable | Responsable propuesto |
|---|---|---|
| 22–30 diciembre | Inventario por funcionalidad, línea base de código, entorno local y selección del caso; registrar dependencias y responsables. | Líder técnico; frontend y backend. |
| 4–8 enero | Flujo local de catálogo e inventario para el caso, con datos y permisos provisionales; evidencia de persistencia. | Backend y frontend. |
| 11–15 enero | Campaña, selección e ítems enlazados; primer recorrido de cotización simulada y estados posteriores. | Equipo comercial y frontend/backend. |
| 18–22 enero | Integración del caso de punta a punta, corrección de fallos, guion y ensayo; identificar cada mock. | Equipo completo y responsable funcional. |
| 25 enero | Presentación del recorrido y registro de observaciones. | Responsable de producto y equipo. |
| 26 enero–12 febrero | Completar capacidad/tarifas, cotización persistida y reserva; preparar integración de dependencias externas. | Backend, frontend y responsables de integración. |
| 15–26 febrero | Operación, evidencias, notificaciones, finanzas, reportes y validación integral según alcance confirmado. | Equipos por dominio y calidad. |
| 1 marzo | Entrega contra criterios acordados y registro de pendientes aceptados. | Responsable de producto y entrega. |

Son ventanas propuestas, no estimaciones de esfuerzo. Al 22 de diciembre quedan 24 días entre semana hasta el 25 de enero y 49 hasta el 1 de marzo, sin descontar feriados ni vacaciones. La planificación debe incorporar personas, dedicación, ausencias, esfuerzo por tarea y capacidad de respuesta externa antes de comprometer que todo el alcance cabe en esas fechas.

## 7. Decisiones y accesos necesarios

| Necesidad | Para qué | Cómo seguir mientras tanto |
|---|---|---|
| Responsable de producto, líder técnico y personas asignadas | Priorizar el caso transversal, decidir alcance y medir capacidad. | Usar el caso mínimo propuesto y dividir tareas por entregable. |
| Base PostgreSQL local adecuada, datos de ejemplo y usuario Keycloak | Arrancar Hibernate y comprobar el flujo persistido. | Preparar configuración y datos reproducibles; no inferir creación efectiva por compilación. |
| Dos usuarios/empresas y matriz de permisos definitiva | Verificar aislamiento y cerrar autorización. | Mantener concesiones provisionales locales claramente identificadas. |
| Contrato y entorno de WS de clientes CF | Cliente real con código y nombre. | Usar el mock autorizado e identificarlo; no tratarlo como integración real. |
| Reglas mínimas de capacidad, precios y confirmación | Implementar y comprobar reserva sin sobreventa. | Construir el recorrido simulado y proponer reglas basadas en el documento maestro para revisión. |
| Correo, archivos y notificaciones | Cerrar envío y evidencia reales. | Simular el resultado para enero, sin afirmar que se envió o almacenó. |
| Infraestructura y estrategia de recuperación compartida | Despliegue y cierre de T015–T017 en entornos compartidos. | Continuar con Hibernate en local conforme a la decisión tomada. |
| Fuentes/fórmulas de reportes e integración IA | Entrega final de indicadores y asistencia. | Mostrar ejemplos identificados sin presentarlos como datos productivos. |

## 8. Plan inmediato de ejecución

1. Crear una línea base revisable de los tres repositorios, preservando los cambios existentes y separando cambios de código, configuración y documentación.
2. Desglosar T015, T045 y DEV-03–10 en subtareas pequeñas ligadas al caso transversal, con estados y evidencia; mantener abiertas las tareas integradoras hasta cumplirlas.
3. Preparar y levantar el entorno local con Hibernate, Keycloak y datos de demostración, y documentar la configuración utilizada. Comprobar tablas y relaciones generadas antes de habilitar escrituras.
4. Ejecutar el caso desde frontend a backend y PostgreSQL, anotar el primer punto que falla y corregirlo antes de ampliar pantallas independientes. Repetir hasta llegar a campaña e ítems.
5. Completar el tramo de cotización, reserva y operación para enero con simulaciones identificadas cuando el servicio real aún no exista.
6. Estimar el trabajo que queda para la entrega final, asignar responsables y revisar semanalmente la ruta crítica y las dependencias externas.

**No se han modificado fechas, casillas ni incidencias de Jira con este informe.** La propuesta debe reflejarse en el plan y Jira después de acordar responsables y capacidad; las fechas de usuario siguen vigentes.
