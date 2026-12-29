# Revisión integral del flujo e inventario frente a Figma

**Actualización:** la inspección posterior abarca las 139 imágenes y se encuentra en [revisión integral de menús y flujo](revision-integral-menus-figma.md) y [matriz de imágenes](matriz-imagenes-figma.md). Las limitaciones sobre las 20 imágenes de este documento describen su corte original.

**Corte documental:** 27 de diciembre de 2026. **Estado:** diagnóstico y secuencia propuesta; no acredita pruebas de ejecución ni aprobación funcional. La copia `D:/Mbrion/1/Recursos/CF_MEDIA_ESPECIFICACIONES_INICIO_DESARROLLO_2026-11-05.md` facilitada por el usuario coincide en SHA-256 con la copia de `Recursos/` del proyecto.

## 1. Conclusión

Sí: después de identidad y organización, el inventario debe ser la base para consultar, seleccionar, cotizar y reservar una oferta. El plan DEV-01–DEV-17 ya lo indica, pero el recorrido de demostración disponible enlaza un inventario real parcial con un paquete y una campaña simulados que usan referencias ilustrativas independientes. Ese recorrido permite mostrar pantallas, pero no demuestra la cadena de datos desde el inventario guardado hasta una reserva.

Debe priorizarse una cadena funcional pequeña que use las mismas referencias de inventario desde su configuración hasta la selección en campaña; cada transición debe indicar su fuente y sus límites. Se puede trabajar en paralelo en campañas, diseño e integraciones, respetando la dependencia de disponibilidad y precios para poder confirmar una reserva real.

## 2. Fuentes, alcance y límites de esta revisión

- Documento maestro, secciones 3–15; `spec.md`, `tasks.md`, `plan-ejecucion-cierre-2027.md`, `quickstart.md`, el guion de demostración y la matriz de servicios CF.
- Catálogo de `D:/Mbrion/1/Figma`: 139 archivos en ocho carpetas, incluidos tres ZIP. Se inventariaron sus nombres y se inspeccionaron visualmente 20 imágenes representativas de fundamentos, inicio, inventario, buscador, campañas, operación y reportes. No se han inspeccionado visualmente todos los archivos ni sus prototipos interactivos; no se confirma que la carpeta sea la última versión de Figma.
- Lectura selectiva de rutas, plantillas y servicios de Angular y controladores/servicios Java. Las afirmaciones de implementación se limitan a las rutas y código examinados. El acceso local previamente documentado es histórico; no se reiniciaron servicios, consultó la base ni ejecutaron pruebas durante esta revisión.
- La guía `C:/Users/Daniel/Downloads/flujo-y-guia-del-proyecto.md` tiene corte del 17 de diciembre y menciona una demostración con reserva persistida. El plan del proyecto posterior admite un recorrido simulado identificado. La reserva real completa sigue siendo objetivo del documento maestro; la demostración simulada no satisface sus criterios de aceptación transaccionales.

## 3. Modelo funcional que reflejan Figma y el documento

```mermaid
flowchart LR
    O[Identidad y empresa] --> C[Canal]
    C --> M[Medio y contextos admitidos]
    M --> V[Variante y unidad]
    V --> A[Activo identificable y contexto vigente]
    V --> P[Período y capacidad por contexto]
    A --> Q[Paquete opcional]
    P --> Q
    A --> X[Explorar y seleccionar]
    P --> X
    Q --> X
    X --> CAM[Campaña e ítems]
    CAM --> PREC[Tarifas y cotización]
    PREC --> RES[Confirmar reserva y revalidar]
    RES --> OP[Plan y ejecución]
    OP --> REP[Finanzas y reportes]
```

El flujo comercial también puede comenzar creando el borrador de campaña o buscando oferta; la dependencia es que **la oferta seleccionada debe provenir de inventario configurado**. Un usuario no necesita crear todo el inventario en cada campaña.

### Inventario según `UX2-00` y la especificación

1. **Organización y acceso:** usuario autorizado y empresa; contexto local, emplazamiento o plataforma según corresponda.
2. **Canal:** clasifica la oferta. **Medio:** define canal, contextos admitidos y modelo de inventario. **Variante:** representa la opción comercial y su unidad.
3. **Por activo:** usar una unidad con identidad, condición y contexto propios. No crear activos artificiales para cada impresión o publicación.
4. **Por capacidad:** definir período, contexto y cantidades por variante y unidad; distinguir borrador de capacidad publicada y disponibilidad calculada.
5. **Híbrido:** comprobar tanto la condición del activo como la capacidad aplicable. Las reglas de cómputo y compatibilidad deben cerrarse para el contrato real.
6. **Paquete opcional:** componer referencias a recursos o cupos existentes, con cantidades, contexto, vigencia y versión. El paquete no crea inventario adicional ni debe contarse dos veces. Su publicación no reserva los componentes.
7. **Precios:** configurar tarifas en su dominio y aplicar las reglas al paquete o ítem; la propuesta de precio y su distribución deben cumplir las decisiones comerciales aprobadas.
8. **Campaña:** escoger cliente CF y seleccionar inventario autorizado; la clasificación endémica o sector aplica al ítem o componente, no al activo maestro.
9. **Cotización:** generar versión y condiciones sin bloquear inventario. **Reserva:** revalidar todo el conjunto, agregar demanda compartida y confirmar transaccionalmente; si hay conflicto no presentar éxito parcial como completo.
10. **Operación:** la confirmación real origina un plan lógico con revisión, responsables, tareas y evidencias. **Finanzas/reportes:** mantener estados independientes y métricas con fuentes, fórmulas y alcance autorizados.

## 4. Figma: referencia y brechas de interfaz

| Área | Imágenes revisadas | Lo que muestran | Brecha observada o límite |
|---|---|---|---|
| Sistema visual | `DS-01 · Fundamentos visuales.png` | Navegación oscura, rojo y ciruela, componentes de estado y tipografía Plus Jakarta Sans en la imagen. | El documento maestro menciona Inter para S6. Acordar versión de tipografía y tokens; no asumir aprobación de una captura. |
| Inicio y buscador | `HOME-01`, `BUS-03` | Inicio con acciones comerciales; buscador con filtros, selección y vistas. | Rutas y datos de ejemplo existen; la disponibilidad real y el mantenimiento de filtros deben contrastarse contra el contrato real. |
| Inventario | `UX2-00`, `CAN2-01`, `MED2-01/03`, `AST2-01`, `PER2-01/02`, `PAQ2-01/03/05` | Vistas independientes por canal, medio, activo, período y paquete, con filtros, navegación contextual y pasos de edición. | En `local-real`, las rutas de medios, activos y períodos reutilizan `app-canales-reales` y una navegación anidada. Las pantallas demo tienen otra estructura; las rutas reales necesitan alineación visual y funcional sin perder el acceso a datos reales. |
| Campaña | `CAM-02`, `CAM-03A`, `CAM-06`, `CAM-07` | Flujo de datos generales, selección de oferta, fechas, precios, cotización y reserva. | La pantalla simulada implementa pasos de demostración; la reserva aparece deshabilitada y el paquete de ejemplo no consulta los registros reales. La ruta real usa otro componente y tiene capacidades opcionales pendientes. |
| Operación | `OPE2-04` | Plan ligado a campaña, recursos, responsables, tareas y estados. | Hay pantallas y navegación; el guion de caso indica que la revisión de ejemplo no es evidencia aprobada ni plan persistido. |
| Reportes | `MON-01`, `LOC-01` | Indicadores y desgloses por alcance, incluido contexto local. | Hay vistas de ejemplo; no se deben presentar los números de las imágenes como datos actuales ni asumir fórmulas aprobadas. |

Referencias clave: `D:/Mbrion/1/Figma/07 Inventario/06 Vistas de apoyo/UX2-00 · Inventario · Modelo y flujos.png` y las 19 imágenes inventariadas del módulo. La versión y los datos de Figma requieren contraste con el archivo vigente; las cifras de las capturas son ilustrativas.

## 5. Estado técnico y brechas principales

| Dominio | Evidencia de código o documentación | Qué falta antes de considerarlo completo |
|---|---|---|
| Identidad y organización | Acceso local de prueba documentado; existen rutas y servicios de empresa y permisos provisionales. | Autorización definitiva, contratos y aislamiento entre alcances comprobados; DEV-02/03, T034–T037 y T048–T057. |
| Canal, medio, variante y activo | Controladores y vistas locales; el caso `ACTIVO-DEMO` y su contexto están documentados como persistidos. | Cobertura funcional por modelo, filtros, estados, diseño y comprobación integrada; T058–T066. |
| Período y capacidad | Período de ejemplo en borrador documentado; `InventoryCapacityDraftService` crea/edita borradores y no publica ni reserva. La lectura devuelve cantidades registradas. | Verificar el caso con unidad/variante del mismo medio; implementar y acordar publicación, cierres, bloqueos y disponibilidad según DEV-05; T067–T074. |
| Paquetes | Entidades en el modelo; en Angular, `paquetesDemostracion` usa referencias ilustrativas y estado temporal. | Composición y persistencia reales sobre componentes existentes, versión, compatibilidad, publicación y disponibilidad derivada; no se identificó un flujo conectado completo en el alcance revisado. |
| Tarifas | Reglas y diseño descritos en DEV-06. | Motor, versión, precedencia, política de descuentos, distribución y aprobación comercial; T075–T082. No inferir que una pantalla con importes de ejemplo sea motor real. |
| Campañas | Existen controladores de campañas, contactos y participantes e ítems opcionales; Angular separa ruta real de demostración. `local-real` hereda en falso opciones de lectura/creación/clasificación de ítems de desarrollo. | Asociar cliente CF y selección real de inventario con contratos y permisos; comprobar configuración y recorrido; T083–T098. |
| Cotización y reserva | El flujo simulado declara que no reserva; el botón de confirmación revisado está deshabilitado. | Versión económica inmutable, confirmación transaccional, concurrencia, idempotencia, conflictos y cancelación real; T099–T115 y T199. No se identificó una implementación completa de reserva en los servicios revisados. |
| Operación, notificaciones y finanzas | Rutas, pantallas y flujo de ejemplo; conector SFTP genérico en backend. | Plan ligado a reserva confirmada, tareas, evidencia, notificaciones, políticas financieras e integración; T116–T147. |
| Reportes e IA | Pantallas y datos ilustrativos; Figma describe vistas ejecutiva y local. | Fuentes y fórmulas aprobadas, autorización y reconciliación, exportación e IA con alternativas manuales; T148–T163. |

Los estados de T194–T200 no demuestran que los grupos DEV asociados estén completos. Hay 209 casillas, 58 marcadas y 151 abiertas al corte; las casillas se solapan y no equivalen a porcentaje de producto.

## 6. Dependencias y secuencia propuesta

### Tramo A: inventario utilizable

1. Alinear shell y vistas reales de Inventario con la referencia visual, empezando por Resumen, Canales, Medios y Activos. Conservar formularios, permisos, lectura y guardado reales disponibles, con estados de carga, vacío y error.
2. Completar el caso real mínimo: empresa → canal → medio → variante/unidad → activo/contexto y/o período/capacidad. Para el medio híbrido del caso, identificar explícitamente qué componentes existen y cuáles faltan; no atribuirle un activo de otro medio.
3. Resolver contrato y comportamiento de publicación, capacidad y bloqueos; construir disponibilidad real solo con reglas y fuentes acordadas. Conservar Hibernate como mecanismo de generación local autorizado y verificar las restricciones específicas que correspondan.
4. Desarrollar paquete real con componentes de ese inventario, manteniendo cantidades, unidad, contexto, vigencia y versión; después acordar publicación y precio. Mientras tanto `PAQ-DEMO` puede usarse como ejemplo aislado, sin afirmar que represente registros reales.

**Salida propuesta:** un usuario autorizado puede localizar y configurar un activo identificable y un período con su capacidad, y preparar una composición de paquete sobre referencias reales según los contratos disponibles. Registrar qué pasos están en borrador y cuáles efectivamente publicados; no dar por implementada la disponibilidad cuando solo exista cantidad registrada.

### Tramo B: comercial y reserva

5. Vincular campaña e ítems con selección de ese inventario. Usar adaptador de cliente simulado explícito hasta contar con servicio CF; identificar el anunciante por su código cuando esté disponible.
6. Incorporar tarifas aprobadas, clasificación por línea y cotización versionada. La selección y cotización no comprometen capacidad.
7. Implementar confirmación y cambios de reserva con revalidación de recursos, demanda compartida, idempotencia y transacciones. La estrategia de concurrencia y las reglas pendientes requieren acuerdo; AC-01–AC-06 definen resultados esperados.

**Salida propuesta:** una campaña selecciona una referencia real de inventario y, cuando estén listas las reglas y el backend, una confirmación deja una reserva persistida recuperable. No usar la simulación para afirmar que se cumplió esta salida.

### Tramo C: operación y entrega

8. Vincular la reserva confirmada con plan, tareas, evidencias e incidencias, y gestionar notificaciones desacopladas sin revertir la reserva.
9. Completar referencias financieras y reportes por alcance, con fórmulas y fuentes acordadas. Integrar IA solo después de aprobar proveedor, datos y permisos; mantener flujo manual.
10. Ejecutar los criterios DEV-17 de aceptación, permisos, recuperación y despliegue, con evidencia por capacidad.

## 7. Ajuste recomendado a la planificación existente

- Reorientar T194 y T200 para que el primer avance verificable sea **inventario real mínimo conectado**, sin eliminar la alternativa simulada permitida para la demostración. Documentar si el paquete es real o independiente antes de pasar a T195.
- Mantener T195–T198 como recorrido demostrable y no bloquear su preparación visual; la simulación no debe representarse como la cadena real completa.
- Priorizar T058–T074 (inventario), T075–T082 (tarifas), T083–T098 (campañas/explorador), T099–T115 (cotización/reserva), T116–T155 (operación y reportes) en función de dependencias y del mismo caso. No cerrar las matrices por completar pantallas o entidades aisladas.
- Incorporar en cada entrega la comparación visual de la ruta real con la imagen correspondiente, no solo el modo demo. Definir un criterio por pantalla y registrar discrepancias de versión de Figma.
- Registrar el estado de cada capacidad como código implementado, conectado en local, recorrido comprobado o pendiente de decisión; distinguir demos, compilaciones históricas e integración CF.
- Mantener objetivos de 25 de enero y 1 de marzo sujetos a estimación, dedicación y fechas externas. No existe evidencia para garantizar el cierre total en esas fechas.

## 8. Preguntas que afectan el cierre real

1. Versión vigente de Figma y resolución de la diferencia tipográfica; cobertura de estados y tamaños de pantalla.
2. Disponibilidad de clientes CF, estructura comercial y catálogos; ver [matriz CF](dependencias-servicios-cf.md).
3. Reglas de publicación, cierres, unidades, vigencias y operación híbrida, además de precios, precedencia y descuentos.
4. ADR de concurrencia, cancelación y esquema compartido; políticas de evidencia, notificación, archivos y finanzas.
5. Responsables, dedicación y tiempos de integración. Ninguna de estas preguntas impide continuar el trabajo local que no dependa de su respuesta.
