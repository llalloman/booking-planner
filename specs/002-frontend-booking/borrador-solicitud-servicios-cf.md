# Solicitud de servicios y accesos para Booking Planner

**Borrador para revisión interna.** Este documento no acredita su envío ni confirma disponibilidad de servicios. Las necesidades descritas no establecen rutas, contratos ni un endpoint distinto por cada operación.

Solicitamos a los equipos de CF ayudarnos a identificar los servicios existentes, los que requieren desarrollo, sus responsables y las condiciones de acceso a un ambiente de pruebas para Booking Planner.

## Servicios y accesos requeridos

1. **Identidad:** acceso de pruebas a Keycloak para colaboradores y usuarios de proveedores, con identificador estable y detalles de los flujos y claims disponibles. Aclarar suspensión y revocación de acceso.
2. **Colaboradores:** consulta por código y, si está disponible, nombre; identificador, estado y dato que permita relacionar la persona con su identidad autenticada.
3. **Clientes y entidades comerciales:** búsqueda y consulta del anunciante de una campaña; confirmar cobertura de proveedores, intermediarios, partners y entidad facturada. Solicitar identificador estable, código CF, nombre, estado y filtros. Aclarar la relación del código CF con RUC u otras identificaciones.
4. **Proveedores:** consulta para vincular usuarios de proveedores a su empresa; confirmar si esta necesidad queda cubierta por el servicio anterior y si incluye estado y datos de prueba.
5. **Locales:** consulta de identificador, código, nombre, estado, empresa y formato; confirmar si incluye latitud y longitud, cómo se representan valores ausentes y cómo se actualizan.
6. **Formatos:** cuando el servicio de locales no entregue una referencia suficiente, consulta de identificador, código, nombre y vigencia del formato oficial. Acordar cómo se vincula con el formato que Booking administra localmente.
7. **Zonas:** catálogo y relación con locales, con jerarquía, estado, vigencia y cardinalidad.
8. **Clasificación comercial:** departamentos, clasificaciones y subclasificaciones, con códigos, relaciones y estado; confirmar su correspondencia con la clasificación endémica y proporcionar o validar el catálogo de sectores no endémicos.
9. **Correo corporativo:** servicio o configuración autorizada para cotizaciones y avisos, remitente, adjuntos, límites y estados que pueda confirmar el proveedor.
10. **Flux:** contrato de notificación, eventos admitidos, destinatarios, estados disponibles y condiciones para reintentos y deduplicación.
11. **Almacenamiento:** confirmar si documentos y evidencias usarán un servicio corporativo, bucket de GCP o FTP/SFTP. Indicar acceso privado, carga y descarga autorizadas, tipos y tamaños permitidos, antivirus, retención, eliminación y recuperación.
12. **Vertex AI:** mecanismo de acceso de desarrollo, proyecto, región, modelo autorizado, permisos, datos admitidos, retención, costos y documentación. La habilitación queda sujeta a las aprobaciones correspondientes.

Para cada servicio agradeceremos indicar responsable funcional y técnico, si existe o requiere desarrollo, documentación y ejemplos, autenticación y autorización, filtros y paginación, errores y límites, ambiente y datos de prueba, versión del contrato, proceso de cambios y fecha estimada de disponibilidad. Para operaciones de envío o escritura, incluir identificador de solicitud y tratamiento de duplicados y reintentos. Las credenciales deben compartirse por un canal seguro.

Booking administra sus usuarios habilitados, perfiles, alcances, empresas y formatos propios; Keycloak autentica. Las referencias corporativas de clientes y proveedores se consultan desde CF. La relación entre el formato oficial y el administrado en Booking queda por acordar. Para la demostración se pueden utilizar datos simulados identificados mientras se dispone de las integraciones reales.
