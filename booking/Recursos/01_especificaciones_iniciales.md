# CF Media Booking Planner — entrega al equipo de desarrollo

**Fecha de entrega:** 5 de noviembre de 2026.  
**Versión:** 1.0.  
**Destino:** equipo de producto, arquitectura, desarrollo frontend/backend, QA, datos e infraestructura.  
**Objetivo:** permitir el arranque técnico con alcance, reglas, dependencias y criterios verificables comunes.

## 1. Estado y forma de utilizar este documento

Esta entrega consolida las definiciones documentadas en el repositorio hasta el 28/10/2026 y las convierte en una especificación de arranque. No constituye una nueva aprobación de las propuestas técnicas ni certifica que las integraciones o pantallas estén implementadas.

Se utilizan tres categorías:

- **Definido:** requisito recogido en la línea base y sus cambios posteriores.
- **Propuesto:** detalle técnico o secuencia de implementación que el equipo debe revisar y registrar en una decisión de arquitectura antes de convertirlo en contrato definitivo.
- **Pendiente CF:** dato, política, acceso o contrato que debe entregar o validar Corporación Favorita.

Las secciones funcionales recogen lo definido; las secciones de persistencia, API, infraestructura y backlog contienen propuestas explícitas de implementación. Las propuestas no sustituyen decisiones funcionales aprobadas.

### 1.1 Fuentes y precedencia

| Ref. | Fuente | Uso |
|---|---|---|
| S1 | [Especificación funcional aprobada](../product/CF_MEDIA_BOOKING_PLANNER_ESPECIFICACION_FUNCIONAL_APROBADA.md) | Línea base, consolidada el 18/10 y actualizada el 28/10 |
| S2 | [Decisiones y propuesta del 21/10](../product/CF_MEDIA_BOOKING_PLANNER_CAMBIOS_2026-10-21.md) | Cambios expresos; distingue propuestas de cálculo todavía pendientes |
| S3 | [Replanteamiento UX de Inventario del 26/10](../product/CF_MEDIA_INVENTARIO_ANALISIS_UX_2026-10-26.md) | Modelo vigente y navegación de Inventario |
| S4 | [Operación v1 del 28/10](../product/CF_MEDIA_OPERACION_ROLES_FLUJO_V1_2026-10-28.md) | Roles, alcance, estados y 18 superficies operativas |
| S5 | [Inventario de interfaces](../product/CF_MEDIA_BOOKING_PLANNER_INVENTARIO_INTERFACES.md) | Identificadores de pantallas y cobertura |
| S6 | [Sistema visual](../product/CF_MEDIA_BOOKING_PLANNER_SISTEMA_VISUAL.md) | Inter, componentes, identidad y contratos de interacción; paleta inicial propuesta |
| S7 | [Datos, Vertex AI y Gemini](../product/CF_MEDIA_INTELIGENCIA_DATOS_VERTEX_GEMINI.md) | Propuesta analítica; no presupone datos ni modelos disponibles |
| S8 | [Cronograma de referencia](../../outputs/cronograma-oct2026-feb2027/README.md) | Estimación y condiciones, no compromiso actualizado |
| S9 | [Contexto histórico](../product/PROJECT_CONTEXT.md) | Antecedente; no resuelve contradicciones actuales |

Los cambios expresos posteriores prevalecen sobre la definición anterior incompatible; una propuesta no se vuelve aprobada por ser más reciente. Ante conflicto no resuelto, registrar una decisión con CF y conservar la trazabilidad.

**Conflicto detectado y criterio de entrega:** S1 §11 conserva una ubicación antigua de la guía de estados antes de indicadores y filtros. S2 §3 prescribe expresamente la guía inmediatamente antes de la tabla y los filtros debajo del encabezado. Se adopta el orden de S2: encabezado → filtros → tareas prioritarias/resúmenes → guía → tabla. Los rótulos comerciales usan Borrador, Cotización, Confirmado, En ejecución, Finalizado y Cancelado; las referencias gramaticales a campaña «Confirmada» no crean otro estado.

El material de Figma se referencia según los documentos y registros locales. Esta entrega no implica una inspección en vivo del archivo ni certifica cambios posteriores al corte documental. Las cifras, clientes y envíos del prototipo son ilustrativos.

## 2. Producto, usuarios y alcance

Plataforma interna para administrar, buscar, comercializar, cotizar, reservar, ejecutar y medir inventario publicitario físico, digital, editorial, sonoro, promocional y consumible de Corporación Favorita.

### 2.1 Alcance funcional inicial

1. Autenticación Keycloak; permisos y alcance propios de Booking Planner.
2. Estructura organizacional, locales, emplazamientos y plataformas.
3. Catálogo Canal → Medio → Variante comercial → Activo o capacidad.
4. Inventario identificable, capacidad por periodos, modelo híbrido y paquetes.
5. Tarifas, reglas, tarifarios y comisiones internas de Partner.
6. Explorador independiente y búsqueda reutilizada dentro de campaña.
7. Campañas de un solo cliente, ítems, rangos, clasificación, precios y cotizaciones versionadas.
8. Confirmación transaccional de reserva, conflictos, cambios y cancelación total/parcial.
9. Expediente documental, observaciones, actividad y auditoría.
10. Operación v1 completa: planes, frentes, tareas, evidencias, incidencias, retiros, notificaciones y cierre.
11. Condición financiera independiente y referencias manuales/externas.
12. Inicio de hoy, reportes, monitoreo, exportación y asistencia de IA con controles de acceso.

La secuencia de entregas no elimina funciones del alcance inicial. Cualquier reducción o cambio requiere registro y validación.

### 2.2 Evolución posterior

Portal de clientes externos; integración financiera futura; predicción de riesgo; asignación aprendida; rutas; proveedores operativos avanzados; simulación de dotación. No diseñar ahora roles, entidades o pantallas específicas del portal externo. Mantener APIs reutilizables y separación entre identidad, cliente, contactos y canal de experiencia.

No prometer ROAS, ventas incrementales, audiencia real, impresiones entregadas ni rentabilidad sin fuentes adicionales. Una reserva de impresiones no acredita entrega.

## 3. Arquitectura y responsabilidades

### 3.1 Stack definido

| Capa | Tecnología | Responsabilidad |
|---|---|---|
| Web | Angular + Spike Admin + Angular Material | Experiencia, formularios y navegación |
| UI | Inter, Tabler Icons, ApexCharts, tema SCSS | Patrones y visualización compatibles con Spike |
| Núcleo | Java | Dominio, APIs, permisos, capacidad, precios, estados y transacciones |
| Persistencia | PostgreSQL | Datos, versiones, auditoría y analítica operacional |
| Inteligencia | Python | Interpretación semántica, recomendaciones, explicaciones e IA |
| Identidad | Keycloak | Autenticación e identificación de usuarios |

Java/PostgreSQL constituyen la fuente de verdad. Python o Gemini no confirman reservas, cambian tarifas ni asignan personas por sí solos. La interfaz no sustituye autorización backend.

### 3.2 Diseño técnico propuesto

Comenzar con un núcleo Java modular por dominio: acceso, organización, inventario, tarifas, comercial, reservas, documentos, operación, finanzas, reportes e integraciones. Python funciona como servicio separado de asistencia. No está aprobada una obligación de microservicios por módulo.

- Angular consume las APIs de Java. Java controla el alcance efectivo y las funciones permitidas que utiliza el servicio IA.
- Adaptadores separan Keycloak, WS CF, correo, Flux, archivos y proveedor IA del dominio.
- Guardar metadatos de archivos en PostgreSQL; utilizar almacenamiento de objetos privado para binarios, proveedor pendiente.
- Publicar notificaciones, correos y trabajos de exportación después del commit mediante una bandeja transaccional de eventos y trabajadores reintentables.
- Mantener reserva, fotografía económica, plan operativo inicial y evento de salida consistentes. Un fallo de correo/Flux no revierte una reserva confirmada; el fallo queda pendiente de reintento y visible.
- Instrumentar trazas y correlación entre solicitud, versión comercial, reserva y efectos asíncronos.

**Por decidir:** versiones y licencias, framework Java, migraciones, despliegue, región/proveedor IA, almacenamiento, secretos, motor cartográfico, CI/CD, entornos y observabilidad. No fijar versiones a partir de este documento: el equipo valida compatibilidad y soporte al iniciar.

## 4. Modelo funcional y propuesta de persistencia

Los nombres siguientes son lógicos y propuestos; no son un esquema SQL aprobado. Toda entidad mutable requiere identificador, estado, fecha de creación/actualización y control de revisión; los eventos históricos son inmutables.

| Entidad o agregado | Datos y relaciones mínimas | Invariante |
|---|---|---|
| Organización | País, empresa, filial, formato | Local sigue País → Empresa → Filial → Formato → Local |
| Contexto | Tipo Local/Emplazamiento/Plataforma; organización, vigencia | No exigir local a medios digitales o editoriales |
| Local / Emplazamiento | Dirección, provincia, ciudad, zona/región, coordenadas, reputación y responsables | Reputación solo en estos contextos |
| Plataforma | Publicación, cuenta, sitio, radio, CRM u otra instancia | Medio comercial y plataforma operativa son conceptos distintos |
| Canal | Nombre, etiquetas, compatibilidad y estado | Taxonomía; no crea inventario ni contiene contexto concreto |
| Medio | Canal, alcance, contextos admitidos, modelo de inventario | Modelo activo/capacidad/híbrido; cambio condicionado a dependencias |
| Variante | Medio obligatorio, unidad, medidas, requisitos y valores predeterminados | Solo restringe los contextos heredados |
| Activo | SKU, variante, propiedad, movilidad, condición, contexto por vigencia | Identidad y disponibilidad independientes; sin clasificación endémica permanente |
| Vigencia de contexto | Activo, contexto, desde/hasta y motivo | Un contexto efectivo por vigencia; conservar movimientos |
| Periodo de inventario | Medio, contexto, tipo, fechas y cierres | Una edición/programación puede contener varias variantes |
| Capacidad | Periodo, variante, unidad, cantidad publicada | No sumar unidades incompatibles |
| Bloqueo operativo | Recurso/capacidad, rango, cantidad, motivo y vigencia | Reduce disponibilidad solo cuando corresponde |
| Paquete y componentes | Versión, vigencia, componentes referenciados, cantidades y precio | No crea recursos ni cupo |
| Regla tarifaria | Ámbito, vigencia, prioridad, parámetros y versión | Devolver explicación del cálculo; resolver precedencia |
| Campaña | Cliente CF único, marca, producto, propósito, contactos, ejecutivo, participantes y periodo general | Ítems pueden mezclar contextos y tipos endémicos |
| Ítem / componente comercial | Recurso, variante, unidad, cantidad, rangos, clasificación y fotografía económica | Grano comercial y analítico principal |
| Cotización / versión | Fotografía de líneas, condiciones, vigencia, precios y documento | Inmutable y sin bloqueo |
| Reserva / asignación | Versión económica aceptada, recursos, cantidades, rangos y condiciones | Consume capacidad solo confirmada |
| Documento | Campaña, tipo, archivo, tamaño, autor, fecha, estado y versión | No sobrescribir históricos confirmados |
| Plan / revisión operativa | Campaña, versión confirmada, componentes y ventanas fotografiados | Un plan lógico por campaña, con revisiones trazables |
| Frente / tarea | Plan, componente/contexto, responsables, fechas, prioridad, dependencias y checklist | Responsables con alcance compatible |
| Evidencia / incidencia | Tarea/componente, archivos, autor, revisión o resolución | No cierran automáticamente campaña ni facturación |
| Referencia financiera | Campaña, fuente, ID/referencia, condición, autor y fecha | Facturación y pago independientes |
| Usuario / rol / alcance | Identidad Keycloak, perfiles combinables, empresas/filiales/territorio según permiso | No crear identidad local alternativa |
| Partner / comisión | Referencia comercial, usuario asociado, regla e historial | Comisión interna invisible al cliente |
| Notificación / entrega | Evento, usuarios deduplicados, canales, enlace y estados | No modifica el registro de origen |
| Actividad / auditoría | Actor, fecha, origen, motivo, entidad, valores y versión | Separar observación colaborativa de evidencia técnica |

### 4.1 Reglas de integridad propuestas

- Claves foráneas, unicidad de identificadores de negocio y restricciones de cantidades/importes no negativos.
- No eliminar físicamente registros que sostienen contratos, versiones o auditoría. Desactivación con revisión de dependencias.
- Dinero con moneda explícita y aritmética decimal exacta o centavos; nunca coma flotante para importes contractuales.
- Cantidades con unidad y precisión definida por medio; impedir fracciones en unidades indivisibles.
- Instantes técnicos en UTC; fecha de servicio y zona de negocio explícitas. Inicio usa America/Guayaquil según S2, incluso si el usuario trabaja desde otra zona.
- **Pendiente:** acordar si rangos de fecha son inclusivos y normalizar internamente intervalos, franjas y límites. No implementar solapamiento sin esta decisión.
- Una revisión comercial confirmada no se edita: genera nueva versión y delta de reservas. Restaurar crea una versión nueva.
- Evitar doble consumo cuando un mismo recurso aparece individualmente y dentro de un paquete o en varias líneas: agregar la demanda del conjunto antes de validar.

## 5. Reglas comerciales obligatorias

### 5.1 Clientes y participantes

El WS CF es la única fuente del maestro de clientes/proveedores. No existe CRUD local ni réplica alternativa editable. Se persisten referencias externas, relaciones de campaña y configuración específica; los documentos conservan su fotografía contractual.

Mostrar nombre y código CF en selección, tablas, documentos, reportes y exportación. Si falta, mostrar «Código CF no disponible»; no confundir código CF con RUC o campaña. Si el WS falla, explicar la indisponibilidad y no crear clientes sustitutos.

Cliente anunciante, intermediario y entidad facturada son roles distintos. Partner requiere asociación a una entidad comercial. Validar si el WS cubre todos los intermediarios antes de proponer otra integración. Partners y comisiones se administran en Tarifas, no en un módulo de clientes.

### 5.2 Clasificación por ítem

- Endémico requiere Departamento y Clasificación auxiliar.
- No endémico requiere Sector; no exige la rama endémica.
- Aplica también a cada componente de paquete; no se asigna globalmente a cliente, campaña o activo maestro.
- Cambiar de rama exige resolver incompatibilidades y preservar historia; la rama inactiva no se envía como vigente.
- Los 21 sectores iniciales están en S2 §4 y requieren validar catálogo CF. No reinterpretar la lista como definitiva.

### 5.3 Tarifas y paquetes

Proceso: referencia heredada → reglas/variaciones → sugerida → edición del vendedor → final contractual. Referencia y sugerida coinciden si no hay regla. Mostrar importes comparables para la misma unidad; cantidad y subtotal separados.

| Tarifario | Resultado |
|---|---|
| Normal, valor inicial | Final editable; justificar desviación cuando corresponda |
| Corporativo | Contractual cero, sin advertencia de descuento Normal |
| Bonificación | Contractual cero, sin advertencia de descuento Normal |

Para un activo Normal, la advertencia y justificación se activan solo cuando el descuento respecto de sugerida supera estrictamente el máximo configurado; igualdad no activa advertencia. Exigir justificación, no aprobación jerárquica. No fijar 10% o 25% a partir de los ejemplos. Falta cerrar precedencia de reglas y tratamiento del descuento cuando sugerida es cero.

Un paquete tiene un solo tarifario y un precio final. Referencia y sugerida pertenecen a los componentes, nunca al paquete como tarifa propia. El paquete se cobra una vez.

- Editar un distribuido conserva los demás y suma un nuevo total.
- Editar el total redistribuye proporcionalmente a Referencia × cantidad.
- La suma distribuida coincide exactamente con el total, sin negativos.
- Corporativo/Bonificación ponen a cero paquete y componentes.
- Si todas las bases son cero, exigir distribución explícita antes de guardar.
- El editor admite importe exacto y ajustes de ± USD 100; cancelar descarta y guardar audita origen y valores.
- **Propuesta de redondeo:** centavos, mayor resto y desempate por identificador estable; registrar decisión antes de producción.

### 5.4 Versiones, cotización y documentos

Cotizar no bloquea. Generar una versión inmutable con líneas, rangos, precios, vigencia y condiciones. Una reserva directa produce igualmente una fotografía económica auditable.

Enviar cotización exige abrir confirmación con versión y correo de la campaña. Cancelar no envía. Registrar versión, destinatario, actor, fecha y resultado. El envío no confirma reserva. Implementar reintentos sin duplicar envíos por doble clic o fallo de red.

Documentos vive en campaña: Adjuntar → tipo + archivo → confirmar/cancelar; listar metadatos y acciones Ver/Descargar. Formatos y tamaño dependen de CF. Una factura adjunta no prueba pago ni cambia condición financiera.

## 6. Disponibilidad, confirmación y cambios

La búsqueda, preselección, edición de campaña, cotización y permanencia en pantalla no bloquean inventario. Solo confirmar revalida y reserva; puede existir una retención técnica breve durante esa operación, no un bloqueo comercial de cotización.

Para capacidad: cantidad disponible = publicada − asignaciones confirmadas aplicables − bloqueos aplicables, dentro del periodo, contexto, rango y unidad compatibles. Para un activo exclusivo, impedir solapamiento de asignaciones/bloqueos. En inventario híbrido validar tanto el recurso como sus límites de capacidad.

### 6.1 Secuencia técnica propuesta de confirmación

1. Validar identidad, permiso, alcance, revisión esperada y clave de idempotencia.
2. Resolver versión económica, clasificación, vigencia, reglas, fechas y contexto de cada línea.
3. Agregar demanda compartida entre líneas y componentes; ordenar recursos establemente.
4. Aplicar el mecanismo de concurrencia en PostgreSQL, releer ocupación y validar el conjunto dentro de transacción. Seleccionar bloqueo/restricciones/aislamiento según el tipo de recurso; acordar estrategia en ADR y probar con solicitudes paralelas reales.
5. Ante conflicto, no producir una confirmación parcial silenciosa. Devolver líneas afectadas y permitir sustitución, otras fechas o una nueva confirmación explícita de líneas permitidas. Paquete indivisible se confirma completo.
6. Persistir reserva, versión aceptada, estado Confirmado, condición No facturada, fotografía y plan operativo inicial con evento de notificación.
7. Confirmar transacción y procesar efectos externos después del commit.
8. Repetir una solicitud idempotente devuelve el resultado original; misma clave con otro contenido produce conflicto.

Una caída del WS, notificación o IA no autoriza saltarse validaciones. Separar dependencias necesarias para confirmar de las que pueden resolverse asincrónicamente según contratos acordados.

### 6.2 Cambios y cancelaciones

Una modificación confirmada crea nueva versión, valida disponibilidad y aplica el delta sin perder la reserva anterior si falla. Reconciliar contra la fotografía operativa con impacto en tareas, fechas y responsables; no reescribir tareas ejecutadas.

Cancelar total/parcial exige solicitante, motivo, fecha efectiva, alcance e impacto. Libera solo capacidad futura correspondiente y conserva histórico. No anula facturas, elimina deuda ni genera devolución automáticamente. Las políticas económicas, penalidades y autorizaciones de cancelación son pendientes CF.

## 7. Estados, permisos y Operación v1

### 7.1 Ejes de estado independientes

| Eje | Valores / regla |
|---|---|
| Comercial | Borrador → Cotización → Confirmado → En ejecución → Finalizado; Cancelado según evento autorizado |
| Operativo | Pendiente de planificación, Planificada, Lista para implementar, En implementación, En ejecución, En cierre, Finalizada, Cancelada |
| Banderas operativas | Bloqueada, Con incidencia, En riesgo; no reemplazan estado base |
| Condición visible de facturación | No facturada, Parcialmente facturada, Facturada; nace al confirmar |
| Ciclo financiero detallado | Referencias/documentos, pagos parciales, anulaciones, sustituciones, notas de crédito; estados ampliados en S1 §16 |

La lista anterior no autoriza todas las transiciones entre estados. Antes de implementar, definir matriz de origen/destino, rol, requisitos y efectos. No deducir estado comercial, pago o facturación de un cambio operativo aislado.

### 7.2 Roles

Administrador, Gestor de Inventario, Ejecutivo Comercial, Gestor de Ubicación, Responsable de Operaciones, Asistente de Operaciones, Gerencia, Vicepresidencia y Partner son combinables. Java aplica unión de permisos con el alcance autorizado; la combinación no debe ampliar un permiso a organizaciones concedidas exclusivamente para otra capacidad. Formalizar y probar cómo se componen permisos y alcances.

El rol financiero autorizado para editar referencias debe asignarse explícitamente: la mención funcional a Finanzas no crea por sí sola un nuevo rol de identidad. Partner no obtiene acceso universal ni ve comisiones en documentos de cliente.

Responsable de Operaciones asigna, planifica, aprueba preparación/cierre, escala y reabre incidencias. Asistente ejecuta tareas asignadas, completa checklist, adjunta evidencia y registra incidencias; solicita cambios. Ninguno altera precio, reserva o inventario maestro salvo otro rol efectivo autorizado.

El alcance operativo se configura por empresa y opcionalmente filial. Empresa incluye sus filiales autorizadas salvo restricción; «Todas» significa todas las autorizadas. Aplicar alcance antes de opciones, filtros, conteos, exportaciones, calendario y notificaciones.

### 7.3 Plan operativo

Confirmar crea automáticamente el plan y fotografía de componentes, contextos y ventanas. Plantillas versionadas por Canal/Medio/Variante sugieren frentes y tareas. El plan queda Pendiente de planificación hasta revisión del Responsable.

Sin Responsable compatible, mantener reserva confirmada, marcar Sin responsable asignado y alertar a Administración; no asignar fuera del alcance. Un frente puede corresponder a local, emplazamiento o plataforma.

Compuertas obligatorias:

- Lista para implementar exige responsables y requisitos obligatorios satisfechos, sin bloqueos activos.
- Completar tarea exige checklist y evidencia requeridos.
- Asignar/crear tarea exige responsable compatible y fechas válidas; borrador puede estar incompleto.
- Cierre exige cumplimiento, evidencias, retiros e incidencias resueltos, o excepción autorizada y auditada.
- Evidencia se aprueba, observa o rechaza con trazabilidad; la IA solo asiste.
- Activos de terceros conservan plazo y fecha real de retiro; multas diarias son configurables y no equivalen a cobro confirmado.

S4 es la especificación completa de las 18 superficies OPE2-01…18. No reducir Operación a un tablero de tareas: incluye asignación masiva, frentes, revisión de evidencia, incidencias, cierre/retiro, perfiles, notificaciones, reconciliación y plantillas.

### 7.4 Notificaciones

Aplicación es el canal base; correo y Flux se habilitan por evento. Cubrir confirmación, plan sin responsable, asignación, próximos vencimientos, atraso, bloqueo, evidencia, preparación, retiro, cambio de versión y cierre según S4 §7.

Deduplicar por usuario/evento/canal, conservar enlace profundo, severidad y estados enviada/entregada/leída/error cuando el canal permita acreditarlos. No presentar lectura o entrega de correo/Flux sin confirmación soportada. Alertas críticas conservan al menos un canal y escalan por umbral configurado. El compositor manual respeta alcance y participación y registra su actividad.

## 8. Facturación inicial

En Borrador/Cotización no pedir estado financiero manual. Al confirmar crear No facturada. Desde fila o ficha, un permiso financiero permite editar con referencia obligatoria, fuente, actor y fecha. Facturada ofrece Guardar y adjuntar, abriendo Documentos con tipo Factura; también permite adjuntar después.

La estructura soporta múltiples documentos y referencias, facturación parcial, pagos parciales, notas de crédito, anulaciones y sustituciones. La primera fase usa registro manual/externo; no presupone emisión fiscal, conciliación bancaria ni conexión productiva con facturación CF. Acordar el alcance de captura de importes y pagos antes de construir los formularios financieros detallados.

## 9. UX, navegación y referencias de diseño

### 9.1 Navegación vigente

Inicio; Buscador inteligente; Campañas; Inventario; Tarifas; Operación; Reportes e inteligencia; Administración.

- Inventario: Resumen, Canales, Medios, Activos, Periodos y capacidad, Paquetes comerciales.
- Variantes se edita dentro de Medio. Importar/exportar e historial son acciones contextuales.
- Operación: Centro de operaciones, Mi trabajo, Calendario y carga, Planes operativos, Equipo y alcance, Configuración.
- Tarea, evidencia, incidencia, cierre, notificar y reconciliar son superficies contextuales que mantienen activo su destino padre.
- Campana abre centro global de notificaciones. Configuración concentra reglas, preferencias y plantillas.
- No crear menú Clientes y partners. Integración CF está en Administración; vínculos Partner en Tarifas.

### 9.2 Explorador

Reutilizar el mismo servicio desde entrada independiente y editor de campaña. Mostrar filtros inferidos por IA antes de consultar; editables y reversibles. IA no añade ítems automáticamente.

Lista es inicial; Cronograma compara recursos y fechas, no tareas Gantt; Mapa abre Ecuador completo con Galápagos en recuadro. Solo mapear físicos con coordenadas válidas y alcance autorizado; declarar cuántos resultados quedan fuera del mapa. Paquetes sin punto único y digitales siguen en Lista/Cronograma. «Buscar en esta área» aplica movimiento del mapa explícitamente.

Cambiar vista conserva consulta, filtros, orden y preselección. Comparador hasta tres alternativas. Orden por tiempo sin reserva no filtra; etiquetas a partir de 90 días o nunca reservado.

Explicar disponibilidad: cumple completamente, disponible con ajustes, no disponible con alternativa, requiere confirmación operativa cuando sea inevitable. No depender solo de color.

Filtros de campañas por activos: todos los criterios deben coincidir en el mismo ítem o componente. OR dentro de selector; AND entre selectores. Campaña aparece una vez; totales corresponden al expediente completo e identificar líneas coincidentes.

Descargar resultados exporta todo el conjunto filtrado autorizado, no solo página o selección. Con cero resultados, deshabilitar. La estructura Excel multishoja de S2 es propuesta; acordar formato antes de desarrollar. Mantener fotografía consistente, filtros, fecha de corte y estado del trabajo.

### 9.3 Referencias Figma documentadas

Archivo: `yJouE2gGOiXP1XG5v6KyvG`.

| Área | Referencia |
|---|---|
| Búsqueda con filtros | [Nodo 78:3](https://www.figma.com/design/yJouE2gGOiXP1XG5v6KyvG/?node-id=78-3) |
| Búsqueda con IA | [Nodo 88:38](https://www.figma.com/design/yJouE2gGOiXP1XG5v6KyvG/?node-id=88-38) |
| Cronograma | [Nodo 405:105](https://www.figma.com/design/yJouE2gGOiXP1XG5v6KyvG/?node-id=405-105) |
| Mapa | [Nodo 405:496](https://www.figma.com/design/yJouE2gGOiXP1XG5v6KyvG/?node-id=405-496) |
| 07 · Inventario vigente, 19 vistas | [Página 445:99](https://www.figma.com/design/yJouE2gGOiXP1XG5v6KyvG/?node-id=445-99); nodos por pantalla en S5 |
| 08 · Operación, 18 vistas | [Página 472:99](https://www.figma.com/design/yJouE2gGOiXP1XG5v6KyvG/?node-id=472-99); tabla completa en S4 §9 |
| Reportes / responsable local | Páginas 05 y 06 documentadas en S1/S2; verificar nodo vigente al entregar diseño |

Las referencias son enlaces de entrega, no evidencia de implementación ni de disponibilidad actual. Verificar accesos, versión y cobertura con diseño antes de cerrar cada historia. S5 identifica familias EXP, CAM, INV2, CAN2, MED2, AST2, PER2, PAQ2, ORG, TAR, OPE2, USR, ADM, REP e IA.

### 9.4 Contrato visual y estados de interfaz

Inter en toda la aplicación, logotipo oficial sin deformar, iconos semánticos, foco visible y etiquetas accesibles. Reutilizar Angular Material/Spike y tokens; paleta inicial de S6 requiere validación de marca. Mantener diferenciadas acciones, datos de solo lectura, campos editables y estados. Cancelar usa tratamiento secundario neutral donde está especificado.

Para cada pantalla diseñar carga, vacío, error, sin permiso, conflicto, validación y éxito. Disabled debe impedir interacción y explicar requisitos pendientes. Dar soporte a teclado y no basar significado únicamente en color. Propuesta de objetivo de accesibilidad: WCAG 2.2 AA, por acordar en requisitos no funcionales.

## 10. Reportes, indicadores e IA

### 10.1 Contrato de datos analíticos

Reportes abre Hoy; Desde–Hasta mantiene la misma vista; Comparar periodos es adicional. Un alcance único afecta indicadores, gráficos, IA, desgloses y exportación. Jerarquías: País → Empresa → Filial → Formato → Ubicación; Canal → Medio → Variante → Recurso; más territorio, clasificación, cliente, comercial y facturación. Permisos antes de consultas.

Primero acciones que protegen índices; después cinco indicadores y desgloses. Buscador natural inmediatamente después de filtros; hallazgos/predicciones al final. Centro de campañas prioriza expedientes; Reportes cuantifica impacto agregado.

**Fórmulas propuestas en S2, pendientes de validación final CF:**

| Indicador | Cálculo / contrato |
|---|---|
| Ocupación física diaria | 100 × activos físicos elegibles ocupados / activos físicos elegibles; una vez por activo |
| Ocupación física de rango | 100 × activos-día ocupados / activos-día elegibles; no promedio simple de porcentajes |
| Ocupación valorizada | 100 × contractual imputable / potencial de referencia del mismo universo, periodo y moneda |
| Valor contratado | Importe confirmado imputado al servicio; no cotización, factura ni pago |
| Anunciantes | Clientes CF distintos incluidos en el corte |
| Inventario total | Físicos elegibles por SKU; rango informa distintos y exposición en activos-día |

El potencial es monetario: referencia vigente × cantidad × unidad temporal de cobro. Cero contractual ocupa capacidad. Paquetes se atribuyen por distribuidos sin doble conteo. Denominador cero = No aplica. Sin información no equivale a cero. No truncar valorización superior a 100%. Publicaciones/envíos se imputan a fecha y duración se prorratea según política por validar; excluir impuestos en ambos lados según propuesta S2.

Antes de producción cerrar universo elegible, estados históricos incluidos, vigencia tarifaria, imputación, redondeo, altas/bajas, cancelación efectiva y comparación interanual. Declarar fórmula, fuente, periodo, corte, moneda, exclusiones y cobertura por indicador.

Desgloses ejecutivos: formato, zona/región, cliente, canal, medio, estado de campaña, Departamento/Sector y facturación. Mostrar Física, Valorizada y Contratado con comparación interanual y tabla. Evolución: dos líneas porcentuales y barras USD con eje independiente. Diferencias porcentuales en puntos porcentuales; variación relativa por separado. Micrográficos: últimos siete cortes disponibles, no necesariamente siete días.

Vista local bloquea empresa, filial, formato, ubicación y zona al alcance. Puede mostrar contratado, anunciantes y facturación propios; no rankings globales, tarifas sensibles ni reconstrucción de otros locales mediante IA/exportación.

### 10.2 Asistencia e inteligencia

Python interpreta intención; Java valida filtros y calcula resultados. Gemini explica información obtenida mediante funciones autorizadas, sin SQL libre ni acceso directo de escritura a la base. Vertex/Gemini es propuesta de proveedor y arquitectura, no modelo/región/coste aprobados.

Salida mínima propuesta: pregunta, interpretación, filtros efectivos, respuesta, valores con unidad, fuentes, fórmula, cobertura, corte, método y limitaciones; modelo/versión/horizonte/intervalo solo cuando existan y sean válidos. Distinguir observado, cálculo, regla, predicción y texto generativo. Cobertura no es probabilidad de compra.

Sin datos suficientes, declarar insuficiencia. Si IA falla, búsqueda manual, tarifas, reserva y reportes deterministas siguen disponibles. No inventar pronósticos ni presentar ejemplos Figma como evidencia real. Recomendaciones navegan o preparan propuestas; cualquier modificación usa el flujo humano autorizado.

Instrumentación propuesta desde inicio: filtros de búsqueda, resultados/motivos de falta de coincidencia, recomendación aceptada/editada/descartada, eventos comerciales, fechas reales y calidad/frescura. Acordar minimización y retención; evitar guardar texto sensible innecesario. Modelos predictivos solo tras evaluar histórico y superar una base de comparación acordada.

## 11. Contratos de API propuestos

Rutas orientativas bajo `/api/v1`; el equipo entregará OpenAPI versionado. No son endpoints implementados ni sustituyen el contrato del WS CF. Todas las operaciones validan permisos y alcance; no confiar en un `scope` enviado por navegador o IA.

| Dominio | Operaciones propuestas | Reglas de contrato |
|---|---|---|
| Sesión | `GET /me`, `GET /me/capabilities` | Identidad, permisos y alcance efectivos |
| Organización | `/organizations`, `/contexts` | Consultas y mantenimiento autorizado; relaciones vigentes |
| Catálogo | `/channels`, `/media`, `/media/{id}/variants` | Dependencias, modelo y contextos heredados |
| Oferta | `/assets`, `/inventory-periods`, `/inventory-periods/{id}/capacities`, `/packages` | Unidad, vigencia, contexto y control de revisión |
| Clientes CF | `GET /cf-clients`, `GET /cf-clients/{id}` | Adaptador del WS; sin POST/PATCH/DELETE de maestro |
| Búsqueda | `POST /inventory/search`, `POST /inventory/availability` | Filtros estructurados, orden, alternativas, corte; sin retención |
| Tarifas | `POST /pricing/evaluate`, `/pricing-rules`, `/partner-commissions` | Base, reglas aplicadas, sugerida, moneda y unidad |
| Campañas | `/campaigns`, `/campaigns/{id}/items`, `/campaigns/{id}/versions` | Cliente único, revisión y clasificación por línea |
| Cotización | `POST /campaigns/{id}/quotations`, `POST /quotations/{id}/send` | Fotografía inmutable; destinatario confirmado e idempotencia |
| Reserva | `POST /campaigns/{id}/confirm`, `POST /reservations/{id}/changes`, `POST /reservations/{id}/cancellations` | Transacción, revisión esperada, motivo e idempotencia |
| Archivos | `/campaigns/{id}/documents` y descarga autorizada por documento | Política de archivo; acceso privado y versión |
| Operación | `/operational-plans`, `/work-fronts`, `/tasks`, `/evidence`, `/incidents`, `/operational-templates` | Transiciones explícitas, dependencias y alcance |
| Reconciliación | `POST /operational-plans/{id}/reconciliation-preview`, `POST /operational-plans/{id}/reconcile` | Previsualizar cambios; revisión esperada y aplicación autorizada |
| Finanzas | `/campaigns/{id}/financial-references` | Permiso financiero y referencia obligatoria |
| Alertas | `/notifications`, `/notification-preferences`, `/notification-rules` | Alcance, deduplicación y trazabilidad por canal |
| Reportes | `POST /reports/metrics`, `POST /reports/breakdowns` | Mismo periodo y filtros; fórmula, cobertura y corte |
| Exportación | `POST /exports`, `GET /exports/{id}` | Todo el filtrado; estado, expiración y descarga autorizada |
| IA | `POST /assistant/interpret`, `POST /assistant/query` | Esquema validado, filtros visibles y funciones autorizadas |
| Administración | `/integrations/health`, `/audit-events` | Restringidos; sin exponer secretos |

### 11.1 Convenciones a cerrar

- Paginación, orden estable, búsqueda, límites de consulta, filtros AND/OR y estrategia de exportación consistente.
- Revisión optimista en ediciones y respuestas de conflicto; clave de idempotencia en comandos con efectos.
- Formato de fecha/instante, moneda y cantidad, nulos y valores No aplica/sin información.
- Error estructurado propuesto: `code`, `message`, `fieldErrors`, `conflicts`, `correlationId`; no exponer recursos fuera del alcance.
- Usar semántica HTTP documentada: no autenticado, prohibido, validación, conflicto de versión/capacidad, dependencia indisponible.
- Documentar cuerpos, ejemplos válidos/inválidos, permisos, efectos, concurrencia, reintentos y compatibilidad de cada operación.

Ejemplo ilustrativo de comando de confirmación, sin IDs productivos:

```json
{
  "economicVersionId": "version-ejemplo",
  "expectedCampaignRevision": 7,
  "confirmationMode": "ALL_REQUESTED_LINES"
}
```

La clave de idempotencia se propone como cabecera. La versión identifica importes y líneas aceptadas; el servidor no acepta precios o permisos recalculados por el navegador como verdad contractual. Confirmación de un subconjunto requiere otra solicitud humana explícita y una versión económica coherente con ese subconjunto.

## 12. Integraciones y requisitos no funcionales

| Integración | Información necesaria antes de conectar | Comportamiento exigido |
|---|---|---|
| Keycloak | Entornos, realm, cliente, flujos, claims y credenciales de servicio | Sin identidad alternativa; probar sesión y permisos efectivos |
| WS CF | Esquema, autenticación, filtros, código CF, paginación, límites y errores | Sin maestro paralelo; comunicar caída y trazar fallos |
| Correo | Remitente, proveedor, plantillas, autorización y resultado de entrega | Confirmación de envío de cotización y auditoría por versión |
| Flux | Contrato, destinos, plantillas, eventos, estados y límites | Deduplicar, reintentar y escalar sin modificar campaña |
| Archivos | Proveedor, tipos, tamaños, retención y permisos | Almacenamiento privado y descarga autorizada |
| IA | Proveedor/modelo/región, presupuesto, datos permitidos y accesos | Degradación a flujo manual; sin autoridad transaccional |
| Facturación futura | Fuente, ID externo, estados, importes y conciliación | Primera fase manual/externa sin presumir conexión |

**Propuestas de calidad:** secretos fuera del código; conexión cifrada; validación backend; mínimo privilegio; registros sin credenciales/datos sensibles; autorización en archivos y exportación; control de entradas de archivos; historial protegido. Probar intentos de acceso mediante IDs, filtros, agregados e IA.

**Pendientes de dimensionamiento:** usuarios concurrentes, volumen de activos/periodos/documentos, histórico, latencia objetivo por operación, disponibilidad, RPO/RTO, retención y navegadores/dispositivos soportados. No hay un SLA numérico aprobado en las fuentes consultadas. Definirlo con infraestructura y CF; no inventarlo a partir de un prototipo.

Entornos propuestos: desarrollo, pruebas/integración, aceptación y producción; datos ficticios en los primeros, migraciones versionadas, restauración verificada, trazas y métricas de errores, latencia, tareas fallidas y salud de dependencias. El despliegue requiere configuración y procedimiento de reversión compatibles con las migraciones.

## 13. Backlog de arranque y secuencia de entrega propuesta

Prioridad aquí significa orden de dependencia técnica; no modifica el alcance contratado. No se asignan fechas nuevas ni duraciones sin dedicación validada del equipo.

| ID | Entrega | Dependencias | Criterio de salida |
|---|---|---|---|
| DEV-01 | Repositorio de implementación, entornos, CI y migraciones | Infraestructura/licencias | Compilar, desplegar entorno de prueba y aplicar migración reproducible |
| DEV-02 | Sesión Keycloak y autorización por capacidad/alcance | Contrato Keycloak | Probar dos organizaciones, roles combinados y denegaciones |
| DEV-03 | Organización, contextos y catálogos iniciales | DEV-02, datos CF | Local/emplazamiento/plataforma válidos y catálogos trazables |
| DEV-04 | Canales, medios, variantes y activos | DEV-03 | Tres modelos de medio, compatibilidad y vigencias |
| DEV-05 | Periodos, capacidad, bloqueos y paquetes | DEV-04 | Revista/TikTok/Web sin activos artificiales; disponibilidad por componente |
| DEV-06 | Tarifas, reglas, distribución y Partner | DEV-04, políticas CF | Explicación de tarifa y sumas exactas; cero contractual correcto |
| DEV-07 | Adaptador WS CF, campañas e ítems | DEV-02/03, contrato WS | Cliente único, nombre/código y clasificación por componente |
| DEV-08 | Explorador y selección dentro de campaña | DEV-05/06/07 | Lista/Cronograma/Mapa, selección persistente, comparador y filtros |
| DEV-09 | Cotización, documentos y envío | DEV-06/07, archivos/correo | Versiones inmutables y envío confirmado sin reservas |
| DEV-10 | Reserva, concurrencia, cambios y cancelación | DEV-05/06/07/09 | Sin sobreventa; reintento idempotente; delta y liberación futura auditados |
| DEV-11 | Plan automático, frentes y tareas | DEV-10, plantillas | Una confirmación crea plan único incluso con reintento |
| DEV-12 | Ejecución, evidencia, incidencias, cierre y reconciliación | DEV-11, política de evidencia | Compuertas y responsabilidades probadas |
| DEV-13 | Notificaciones, preferencias, escalamiento y Flux | DEV-02/11, contratos | Reintentos deduplicados, alcance y enlaces accionables |
| DEV-14 | Referencias financieras | DEV-10, política financiera | Edición autorizada con referencia; adjunto no cambia condición |
| DEV-15 | Monitoreo, métricas, vista local y exportación | DEV-10/12/14, fórmulas CF | Reconciliación de importes, unidades y permisos |
| DEV-16 | Asistente de búsqueda y consultas analíticas | DEV-08/15, contrato IA | Filtros revisables, cifras reproducibles y degradación manual |
| DEV-17 | Aceptación, carga, recuperación y salida | Entregas previas | Casos críticos aprobados, accesos y operación productiva preparados |

**Primer recorrido verificable propuesto:** usuario interno → catálogo mínimo con un activo, una capacidad y un paquete → cliente WS de pruebas → campaña e ítems → cotización → dos confirmaciones concurrentes → reserva ganadora → plan automático → tarea/evidencia → condición financiera → reporte y exportación reconciliados.

Diseño frontend puede avanzar con contratos y datos ficticios identificados mientras backend resuelve integración, sin presentar mocks como conexión real. No cerrar una historia integrada únicamente con simulaciones.

### 13.1 Entregables técnicos de inicio

El equipo debe producir ERD y migración inicial; OpenAPI; matriz de permisos/transiciones; ADR de concurrencia, rangos y precisión monetaria; contrato de eventos/reintentos; catálogo de errores; datos semilla ficticios; configuración de entornos; inventario de integraciones con responsable; backlog estimado con trazabilidad a S1–S7.

El cronograma existente estima desarrollo desde noviembre de 2026, salida el 24/02/2027 y cierre el 26/02/2027. Son fechas históricas estimadas sujetas a dedicación, dependencias y validación; esta entrega no confirma aprobación del diseño el 30/10 ni avance real. Revalidar hitos con el equipo antes de comunicarlos como compromiso.

## 14. Criterios de aceptación y pruebas críticas

| ID | Dado / cuando | Resultado verificable |
|---|---|---|
| AC-01 | Dos usuarios confirman simultáneamente el mismo activo exclusivo y rango | Solo una reserva consume el recurso; la otra recibe conflicto accionable |
| AC-02 | Capacidad 5 y confirmaciones paralelas por 3 y 3 | Nunca hay más de 5 comprometidas; no quedan escrituras parciales |
| AC-03 | Consultar, preseleccionar, crear campaña o cotizar | Disponibilidad comprometida permanece igual |
| AC-04 | Repetir confirmación con misma clave y contenido | Mismo resultado; una reserva, un plan y eventos sin duplicados funcionales |
| AC-05 | Paquete indivisible con componente no disponible | No confirmar el paquete ni reservar componentes parcialmente |
| AC-06 | Recurso aparece en paquete y como línea individual | Validar demanda agregada e impedir consumo superior al disponible |
| AC-07 | Cambiar total o distribuido de paquete | Suma exacta al centavo y un solo cargo en campaña/reportes |
| AC-08 | Normal con descuento igual/al superior al máximo | Igual no exige advertencia; superior sí exige justificación; no aprobación adicional |
| AC-09 | Seleccionar Corporativo o Bonificación | Cero contractual y distribuido; inventario sí se ocupa; sin alerta Normal |
| AC-10 | Ítem cambia de Endémico a No endémico | Sector requerido, campos endémicos inactivos y fotografía histórica preservada |
| AC-11 | Filtros Quito y Lácteos coinciden en ítems diferentes | Campaña no coincide por esa combinación; coincidencias usan el mismo ítem |
| AC-12 | WS CF no disponible o código ausente | Error sin alta manual sustituta; código ausente se rotula explícitamente |
| AC-13 | Cancelar lightbox de envío de cotización | Ningún correo; confirmar registra versión y destinatario sin reservar |
| AC-14 | Confirmar sin Responsable operativo compatible | Reserva válida, plan sin responsable y alerta a Administración |
| AC-15 | Asistente intenta reasignar fuera de política o alterar tarifa | Backend deniega; UI ofrece Solicitar cambio donde corresponde |
| AC-16 | Falta evidencia obligatoria o existe bloqueo | No completar tarea/preparación/cierre indebidamente; explicar pendiente |
| AC-17 | Se confirma nueva versión comercial | Comparación y reconciliación operativa; no sobrescribir ejecución histórica |
| AC-18 | Adjuntar factura o pasar campaña a Finalizado | No inferir pago ni cambiar condición financiera por adjunto/estado |
| AC-19 | Cancelar parte de la reserva con fecha efectiva | Libera solo futuro afectado y conserva precios/versiones/historia |
| AC-20 | Usuario local consulta IDs ajenos, IA, exportación o filtros | No devuelve registros, opciones, agregados ni archivos fuera de alcance |
| AC-21 | Hay resultados en varias páginas y se exporta | Todos los filtrados autorizados, mismo corte y sin doble conteo de paquete |
| AC-22 | Cambiar Lista/Cronograma/Mapa | Mismos filtros, orden y selección; exclusiones del mapa explicadas |
| AC-23 | Indicador tiene denominador cero o datos insuficientes | No aplica/sin información según caso; no fabricar 0% |
| AC-24 | Reporte de rango y paquete multicontexto | Activos-día/unidades homogéneas, atribución reconciliada y corte declarado |
| AC-25 | IA cae o propone modificar reserva sin acción humana | Flujo manual disponible y ninguna escritura ejecutada por IA |
| AC-26 | Correo/Flux falla después de confirmar | Reserva permanece; reintento trazable sin duplicar destinatarios/eventos |

Ejecutar pruebas unitarias de reglas, integración contra PostgreSQL para concurrencia y transacciones, pruebas de contrato con integraciones y E2E de recorridos críticos. La concurrencia no se demuestra solo con mocks. Probar autorización backend, descargas y agregados, además de guards de Angular.

**Definición de terminado propuesta:** requisito trazado; interfaz y estados completos; contrato API actualizado; migración reproducible; permisos backend; auditoría; pruebas críticas pertinentes pasando; revisión de diseño; evidencia de aceptación; documentación de límites. No declarar integración terminada con contrato externo pendiente.

## 15. Decisiones pendientes y responsables propuestos

Los responsables son funciones sugeridas, no personas ya designadas. Producto debe asignar nombres y fecha objetivo en el arranque.

| ID | Pendiente | Responsable propuesto | Bloquea |
|---|---|---|---|
| P-01 | Catálogo real de canales, medios, variantes, recursos, capacidades y unidades | CF negocio + inventario | Carga real y aceptación de inventario; esquema puede avanzar |
| P-02 | Organización, ubicaciones/plataformas, coordenadas y movilidad | CF inventario/operación | Alcances reales, mapa e importación |
| P-03 | Departamentos, clasificación auxiliar y 21 sectores | CF comercial | Validación final de ítems |
| P-04 | Tarifas, precedencia de reglas, máximos, sugerida cero, impuestos y comisiones | CF comercial/finanzas | Motor comercial definitivo y cotización productiva |
| P-05 | WS clientes/proveedores: contrato y acceso de pruebas; cobertura Partner | CF integraciones | Selección integrada de cliente |
| P-06 | Keycloak, claims, usuarios y composición permiso/alcance | CF identidad + arquitectura | Autenticación y autorización de aceptación |
| P-07 | Fechas inclusivas, franjas, zona de servicio y precisión por unidad | CF negocio + arquitectura | Cálculo definitivo de solapamientos y cobro |
| P-08 | Transiciones comerciales/operativas y autoridad de excepciones | CF producto/operación | Cambios de estado y cierre productivos |
| P-09 | Cancelación parcial, indivisibilidad, devolución y penalidades | CF comercial/legal | Cancelación y efectos económicos |
| P-10 | Plantillas, evidencias, retiros, SLA y multas | CF operación | Automatización y compuertas reales |
| P-11 | Correo/Flux, destinatarios, preferencias críticas y escalamiento | CF integraciones/operación | Envíos y notificaciones productivos |
| P-12 | Archivo: almacenamiento, formatos, tamaño, retención y accesos | CF seguridad/legal + infraestructura | Documentos productivos |
| P-13 | Fórmulas, elegibilidad, imputación, interanual y comparación de universos | CF gerencia/finanzas + datos | Indicadores oficiales y aceptación analítica |
| P-14 | Permiso financiero, referencias y alcance de pagos de fase inicial | CF finanzas | Formularios/reportes financieros definitivos |
| P-15 | Entornos, licencias, versiones, volumetría, SLA y recuperación | Arquitectura + CF infraestructura | Dimensionamiento y producción |
| P-16 | IA: región/modelo, datos autorizados, coste e histórico disponible | CF datos/seguridad + arquitectura | Activación de proveedor y modelos |
| P-17 | Cobertura/aprobación final de diseño y acceso al Figma vigente | Producto + diseño + CF | Cierre visual por historia; no inferir aprobación por fecha |
| P-18 | Equipo, dedicación, responsables y revalidación del cronograma | Dirección de proyecto | Estimación comprometida y plan de salida |

### 15.1 Trabajo que puede comenzar de inmediato

Preparación de repositorio y entorno de prueba; contratos preliminares; modelo lógico; decisiones de concurrencia y versionado; shell Angular/Spike; componentes compartidos; matriz inicial de permisos; catálogo con fixtures; adaptadores y simuladores explícitos de integraciones; pruebas de reserva/capacidad y distribución monetaria.

No esperar todos los datos CF para preparar el núcleo. Tampoco llenar decisiones pendientes con ejemplos de Figma: cada dependencia debe tener dueño, criterio de cierre y evidencia.

## 16. Control de cambios y entrega

Registrar toda modificación con ID, decisión anterior/nueva, motivo, fecha, solicitante, validador e impacto en datos, UX, API, permisos, pruebas y cronograma. Conservar este corte para trazabilidad; propuestas aceptadas deben promoverse expresamente a decisión.

Este archivo es el punto de entrada para desarrollo. Para enviarlo como paquete completo, incluir `docs/product/`, los recursos gráficos necesarios de `docs/`, las referencias `ref/` y el cronograma si corresponde; los enlaces relativos dependen de conservar la estructura. Si se comparte solo este archivo, las reglas principales permanecen aquí, pero los anexos detallados y los permisos de Figma deben entregarse por separado.
