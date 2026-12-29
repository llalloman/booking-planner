# Solicitud de servicios externos para CF Media Booking Planner

El propósito de esta solicitud es identificar los servicios externos que necesita Booking Planner. Agradeceremos a Corporación Favorita indicarnos cuáles están disponibles, cuáles habría que desarrollar y quién puede proporcionar su documentación técnica. Las operaciones de este documento describen necesidades de integración; sus rutas, métodos y disponibilidad están pendientes de confirmación.

Booking Planner administrará su propio inventario, tarifas, campañas, cotizaciones, reservas, operación y reportes. Esta solicitud se centra en los servicios de otros sistemas con los que deberá intercambiar información. En la primera etapa se registrarán referencias financieras manuales o externas; la integración con facturación y pagos se considera para una etapa posterior.

## A. Identidad y estructura organizacional — alcance inicial

| N.º | Servicio u operación solicitada | Uso previsto en Booking Planner | Información solicitada a CF |
|---:|---|---|---|
| 1 | Consultar la configuración de autenticación corporativa (OIDC). | Dirigir el inicio de sesión al proveedor de identidad autorizado y configurar los entornos. | Realm, cliente para Booking Planner, URL por entorno, flujo permitido, cierre de sesión y documentación. |
| 2 | Obtener y renovar tokens de acceso. | Mantener sesiones de usuarios internos y autenticar llamadas a servicios protegidos. | Flujos admitidos, vigencia, renovación, audiencias y permisos de cada cliente. |
| 3 | Consultar claves públicas y validar tokens. | Verificar en el backend la identidad y los atributos recibidos, sin crear credenciales locales. | URL de claves, emisor, rotación y claims garantizados. |
| 4 | Consultar el perfil de un usuario autenticado, si los claims del token son insuficientes. | Mostrar identidad y vincular el usuario con roles, alcance y actividad auditada. | Atributos disponibles, identificador estable y si se requiere consulta adicional. |
| 5 | Consultar empresas autorizadas. | Asociar usuarios, catálogos y datos de Booking al ámbito empresarial correcto. | Si existe fuente corporativa, identificador, nombre, vigencia y mecanismo de consulta. |
| 6 | Consultar filiales de una empresa. | Organizar la información y limitar el acceso según la empresa o filial autorizada. | Relación empresa–filial, identificadores, vigencia y cambios. |
| 7 | Consultar formatos comerciales. | Clasificar locales y filtrar inventario y reportes por formato. | Catálogo, relación con empresa/filial y actualización. |
| 8 | Consultar locales o establecimientos. | Ubicar activos físicos, responsables y campañas en los establecimientos correctos. | Código estable, nombre, estado, jerarquía, dirección y coordenadas disponibles. |
| 9 | Consultar territorio, ciudades o zonas corporativas. | Filtrar información por ubicación, aplicar el alcance de los usuarios y agrupar los reportes por zona. | Catálogos oficiales, relaciones con locales y reglas de vigencia. |
| 10 | Obtener cambios de la estructura organizacional. | Actualizar referencias a empresas, filiales, formatos y locales sin perder trazabilidad histórica. | Si hay consulta incremental, eventos o carga periódica; frecuencia, altas, bajas y modificaciones. |
| 11 | Consultar colaboradores internos y su vínculo organizacional, si existe un directorio corporativo. | Proponer responsables de tareas y verificar su relación con empresas o filiales autorizadas. | Fuente de colaboradores, identificador que corresponda con identidad, estado y ámbito organizacional. |

Agradeceremos confirmar qué datos organizacionales se consultarán en una fuente corporativa y cuáles se administrarán en Booking Planner. Los permisos y el alcance de cada usuario se controlarán en Booking Planner.

## B. Maestro de clientes y proveedores — alcance inicial

| N.º | Servicio u operación solicitada | Uso previsto en Booking Planner | Información solicitada a CF |
|---:|---|---|---|
| 12 | Buscar clientes por nombre, código u otro criterio. | Seleccionar el anunciante de una campaña sin mantener un maestro de clientes editable en Booking. | Filtros, paginación, campos devueltos, estados y permisos. |
| 13 | Consultar cliente por identificación tributaria. | Validar una entidad ingresada por RUC u otro identificador fiscal. | Tipos de identificación aceptados, normalización y respuesta ante duplicados o inexistencia. |
| 14 | Consultar cliente por código corporativo. | Recuperar el nombre y datos vigentes de una referencia ya guardada en campaña, documento o reporte. | Identificador estable, vigencia y comportamiento para clientes inactivos. |
| 15 | Consultar contactos asociados a una entidad comercial, si el maestro los administra. | Sugerir destinatarios y datos de contacto para cotizaciones y campañas. | Si existe esta información, campos permitidos, actualización y restricciones de uso. |
| 16 | Consultar intermediarios, agencias o partners como entidades comerciales. | Vincular al intermediario y a la entidad facturada, diferenciándolos del anunciante. | Si el mismo maestro cubre estos tipos, su clasificación y relación con clientes. |

Se utilizará el maestro corporativo como fuente de clientes y proveedores. Si algún dato no está disponible, Booking Planner conservará la referencia externa e informará la limitación; no se creará un maestro paralelo.

## C. Comunicaciones y documentos — alcance inicial

| N.º | Servicio u operación solicitada | Uso previsto en Booking Planner | Información solicitada a CF |
|---:|---|---|---|
| 17 | Enviar correo transaccional. | Enviar versiones de cotización y avisos operativos a destinatarios autorizados. | Proveedor o servicio, protocolo, autenticación, remitente, plantillas, límites y adjuntos/enlaces. |
| 18 | Consultar resultado o recibir eventos de envío de correo, si el proveedor lo permite. | Registrar si un envío fue aceptado, rechazado o falló para mostrar su estado real y reintentar. | Estados comprobables, identificador de mensaje, webhook o consulta, y política de reintentos. |
| 19 | Cargar un archivo en almacenamiento privado. | Guardar documentos de campaña, cotizaciones, facturas adjuntas y evidencias operativas. | Proveedor, mecanismo de carga, tipos, tamaño máximo, cifrado y control de acceso. |
| 20 | Descargar o visualizar un archivo protegido. | Permitir acceso a documentos y evidencias únicamente a usuarios autorizados. | Mecanismo de descarga, URL temporal si aplica, expiración y auditoría. |
| 21 | Eliminar o aplicar retención a un archivo, según política. | Cumplir bajas permitidas, conservación de documentos y reglas de auditoría. | Política de retención, borrado, versiones y restricciones legales. |
| 22 | Enviar notificaciones mediante Flux. | Entregar alertas operativas por ese canal cuando el evento y la preferencia lo requieran. | Servicio, destinos, plantillas, autenticación, límites e identificador de envío. |
| 23 | Consultar o recibir el estado de una notificación Flux. | Mostrar el estado de los avisos y gestionar reintentos sin duplicarlos. | Estados disponibles, webhook o consulta, correlación y reintentos. |


Las funciones futuras de predicción de riesgo, asignación aprendida, rutas y simulación de dotación dependerán de contar con datos, reglas y alcance aprobados. Por ahora no se solicita un servicio externo específico para ellas.

## Respuesta solicitada a CF

Para cada servicio aplicable, agradeceremos indicar si ya existe, si requiere desarrollo o si no aplica. También solicitamos el sistema y responsable, el ambiente de pruebas, la URL y el método o protocolo, la forma de autenticación, los formatos de solicitud y respuesta, los errores, la paginación, los límites de uso, la frecuencia de actualización y la documentación o colección de pruebas disponible. Si un mismo servicio cubre varias operaciones, pueden agruparse en la respuesta.