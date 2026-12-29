# Dependencias de servicios y accesos de CF

**Contexto de la reunión WM:** confirmar jerarquía y datos oficiales de locales, zonas y formatos mediante T204. Gemini/Vertex se menciona en la reunión, pero T206 mantiene pendientes acceso y condiciones. La integración de planometría se mencionó para una fase posterior; no se considera contratada ni necesaria para el primer recorrido. Ver [análisis](analisis-transcripcion-wm.md).

**Corte:** 27 de diciembre de 2026. **Fuente:** solicitud «Endopints y Procesos externos (CF).pdf», recibida para análisis. Las operaciones son necesidades propuestas: no se han confirmado rutas, contratos, disponibilidad ni fechas con CF.

La [solicitud revisada](borrador-solicitud-servicios-cf.md) está preparada para revisión y no ha sido enviada. Las filas T200–T209 para Jira se prepararon en [jira-dependencias-cf-2027.csv](jira-dependencias-cf-2027.csv); sus fechas son objetivos internos propuestos, no compromisos de CF.

## Uso de este registro

- El responsable y la fecha comprometida de cada dependencia están **pendientes de asignación y confirmación**. Los perfiles indicados son propuestas, no asignaciones aceptadas.
- Prioridad P1: identidad, cliente y clasificación comercial. P2: organización, colaboradores, archivos y comunicaciones. P3: asistencia con IA. Una dependencia puede adelantarse si cambia el alcance acordado.
- El objetivo del 25 de enero admite datos y resultados simulados identificados. El 1 de marzo sigue siendo el objetivo de entrega total; no hay evidencia de que CF haya comprometido fechas para sus servicios.
- El estado «solicitado por confirmar» significa que aparece en el documento analizado, no que se haya enviado una solicitud ni que CF la haya recibido. La consulta de clientes y el catálogo de sectores son adiciones propuestas.

## Matriz de seguimiento

| ID | Necesidad externa | Prioridad | Responsable propuesto; asignación | Estado y fecha comprometida | Trabajo y tareas relacionadas | Alternativa para enero |
|---|---|---|---|---|---|---|
| CF-01 | Keycloak para colaboradores y proveedores | P1 | CF identidad + seguridad; pendiente | Solicitado por confirmar; sin fecha | Realm, cliente, issuer, audiencia, claims, identificador estable, cuentas y revocación; T034–T037 | Keycloak local y acceso de demostración identificados |
| CF-02 | Consulta de colaboradores | P2 | CF identidad + datos; pendiente | Solicitado por confirmar; sin fecha | Código, estado y vínculo con identidad; T052–T057 | Colaborador de prueba sin datos reales |
| CF-03 | Consulta de locales | P2 | CF inventario + datos; pendiente | Solicitado por confirmar; sin fecha | Identificadores, estado, empresa, formato y confirmar coordenadas; T052–T057, T062–T065 | Local de demostración identificado |
| CF-04 | Catálogo de formatos, si el local no aporta referencia suficiente | P2 | CF inventario + datos; pendiente | Solicitado por confirmar; sin fecha | Código estable, estado y equivalencia con formato administrado en Booking; T052–T057 | Formato local de ejemplo |
| CF-05 | Zonas y relación con locales | P2 | CF territorio + datos; pendiente | Solicitado por confirmar; sin fecha | Jerarquía, relaciones, vigencia y multiplicidad; T052–T057, T148–T155 | Zona ilustrativa identificada |
| CF-06 | Departamentos, clasificaciones y subclasificaciones | P1 | CF comercial + datos; pendiente | Solicitado por confirmar; sin fecha | Jerarquía, identificadores y relación con la clasificación endémica; T083–T090 | Clasificación simulada identificada |
| CF-07 | Proveedores | P1 | CF integración + comercial; pendiente | Solicitado por confirmar; sin fecha | Servicio, identificador, estado y vínculo del usuario; confirmar cobertura de terceros y partners; T083–T090 | Proveedor simulado identificado |
| CF-08 | Correo corporativo | P2 | CF comunicaciones + infraestructura; pendiente | Solicitado por confirmar; sin fecha | Remitente, adjuntos, límites, estados, fallos y reintentos; T099–T106, T132–T139 | Envío simulado sin afirmar entrega |
| CF-09 | Flux | P2 | CF comunicaciones + operación; pendiente | Solicitado por confirmar; sin fecha | Eventos, destinatarios, estados, deduplicación y reintentos; T132–T139 | Notificación simulada sin afirmar entrega |
| CF-10 | Almacenamiento de documentos y evidencias | P2 | CF infraestructura + seguridad; pendiente | Solicitado por confirmar; sin fecha | Confirmar servicio, GCP o SFTP; permisos, tipos, tamaños, antivirus, retención y recuperación; T124–T131 | Evidencia de demostración sin afirmar almacenamiento externo |
| CF-11 | Acceso a Vertex AI | P3 | CF datos + seguridad + arquitectura; pendiente | Solicitado por confirmar; sin fecha | Modelo, región, permisos, datos admitidos, retención y costo; T156–T163 | Flujo manual; IA no asumida como aprobada |
| CF-12 | Consulta de clientes anunciantes y entidades comerciales | P1 | CF integración + comercial; pendiente | Adición propuesta; sin fecha | Confirmar si el servicio de proveedores cubre anunciantes, intermediarios y entidad facturada; identificador y código CF, nombre, estado, búsqueda y errores; T083–T090, T195 | Cliente simulado identificado; no crear maestro CF editable sustituto |
| CF-13 | Catálogo de sectores no endémicos | P1 | CF comercial + datos; pendiente | Adición propuesta; sin fecha | Validar sectores iniciales y relación con clasificación de ítems y componentes; T083–T090, T148–T155 | Sector simulado identificado |

## Preguntas y contrato común para CF

Para cada servicio solicitar responsable funcional y técnico; existencia o desarrollo requerido; ambiente, acceso y fecha de disponibilidad; documentación y ejemplos; autenticación y autorización; identificadores estables; filtros, paginación y vigencia; errores, límites y tiempos de respuesta; datos de prueba; versiones y proceso de cambios. Para envíos o escrituras, precisar identificador de solicitud, estados admitidos, duplicados y reintentos. Las credenciales se entregan por un canal seguro y no se incorporan al repositorio.

Preguntas funcionales prioritarias:

1. ¿La consulta de proveedores cubre también al anunciante, intermediario y entidad facturada, o requiere otra operación? No asumir que el código CF es el RUC.
2. ¿Cómo se corresponden departamento, clasificación, subclasificación y sector? Confirmar vigencia, identificadores y los sectores no endémicos.
3. ¿Cómo se vincula el formato oficial de un local con el formato local de Booking? Acordar responsable, cambios, registros sin correspondencia e historia.
4. ¿La consulta de locales aporta latitud y longitud para cada registro? Confirmar formato, ausencia y actualización; el PDF lo afirma, pero aquí no se dispone del contrato.
5. ¿Qué servicios y eventos de correo y Flux confirman aceptación, entrega o lectura? Acordar el comportamiento ante fallos y duplicados.
6. ¿Qué almacenamiento se utilizará para cada tipo de archivo? Evaluar el conector SFTP existente sin asumir que está integrado o aprobado para CF.
7. ¿Qué datos pueden enviarse a Vertex, dónde se procesan y quién aprueba modelo, costos y permisos? Mantener la alternativa manual.

## Propiedad de datos y límites

Keycloak autentica; Booking administra habilitación, roles y alcances propios, sujeto a la matriz definitiva. El maestro CF de clientes/proveedores se consulta y no se sustituye por un CRUD editable local; se pueden conservar referencias y fotografías contractuales según el diseño aprobado. Empresas y formatos de Booking se administran localmente; la equivalencia con referencias oficiales de CF permanece por definir. Inventario, campañas, cotizaciones y reservas pertenecen al dominio de Booking. No se consideran conectadas integraciones externas por disponer de entidades, conectores, compilaciones o una solicitud de servicio.

## Secuencia para continuar

1. Ejecutar el caso T194–T198 con las piezas existentes: capacidad del caso, paquete y cliente simulados cuando corresponda, campaña, propuesta, operación y reporte del mismo caso. Registrar la fuente y evidencia de cada paso. Corregir fallos que impidan el recorrido.
2. Preparar la solicitud a CF incorporando CF-12 y CF-13 y la ficha común; asignar responsables y registrar envío, respuestas y fechas cuando sucedan. No presuponerlas.
3. Desarrollar adaptadores aislados y estados de error o simulación para clientes, clasificación y catálogos; conectar servicios reales solo al recibir y aprobar contrato, acceso y datos de prueba.
4. Avanzar capacidad, paquetes, tarifas, cotización y reserva reales según sus reglas y dependencias; continuar archivos, notificaciones, operación y reportes en sus tareas respectivas. Una demostración simulada no acredita reserva real ni integración externa.
5. Mantener las tareas integradoras abiertas hasta cumplir sus criterios; registrar bloqueos concretos por servicio y no detener trabajo independiente.
