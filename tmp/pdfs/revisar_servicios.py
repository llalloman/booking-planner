from pathlib import Path

source = Path(r'C:\Users\Daniel\Downloads\Servicios.md')
output = Path(r'D:\Mbrion\1\SDD 2\booking\output\pdf\solicitud-servicios-redaccion-revisada.md')
output.parent.mkdir(parents=True, exist_ok=True)
text = source.read_text(encoding='utf-8')
changes = [
    ('*Propósito.* Identificar las interfaces externas que Booking Planner necesita para cubrir el alcance funcional completo. Las operaciones descritas son necesidades de integración, *no rutas, métodos HTTP ni servicios existentes confirmados*. Solicitamos a CF indicar cuáles están disponibles, cuáles requieren desarrollo y quién proveerá su contrato técnico.',
     'El propósito de esta solicitud es identificar los servicios externos que necesita Booking Planner. Agradeceremos a Corporación Favorita indicarnos cuáles están disponibles, cuáles habría que desarrollar y quién puede proporcionar su documentación técnica. Las operaciones de este documento describen necesidades de integración; sus rutas, métodos y disponibilidad están pendientes de confirmación.'),
    ('Booking Planner administrará internamente inventario, tarifas, campañas, cotizaciones, reservas, operación y reportes basados en sus propios datos. Por ello no se solicitan aquí endpoints para esas funciones. La primera etapa registra referencias financieras manuales o externas; las integraciones de facturación y pagos figuran como evolución posterior.',
     'Booking Planner administrará su propio inventario, tarifas, campañas, cotizaciones, reservas, operación y reportes. Esta solicitud se centra en los servicios de otros sistemas con los que deberá intercambiar información. En la primera etapa se registrarán referencias financieras manuales o externas; la integración con facturación y pagos se considera para una etapa posterior.'),
    ('Endpoint u operación que necesitamos', 'Servicio u operación solicitada'),
    ('Para qué lo utilizará Booking Planner', 'Uso previsto en Booking Planner'),
    ('Qué debe confirmar CF', 'Información solicitada a CF'),
    ('Descubrir la configuración de autenticación corporativa (OIDC).', 'Consultar la configuración de autenticación corporativa (OIDC).'),
    ('Construir la jerarquía y restringir vistas y operaciones según el alcance autorizado.', 'Organizar la información y limitar el acceso según la empresa o filial autorizada.'),
    ('Aplicar filtros geográficos, alcance de usuarios y agrupaciones de reportes.', 'Filtrar información por ubicación, aplicar el alcance de los usuarios y agrupar los reportes por zona.'),
    ('*Decisión pendiente:* CF debe indicar qué datos organizacionales se consumen de una fuente corporativa y cuáles se administrarán en Booking Planner. La autorización funcional y el alcance efectivo de cada usuario se controlarán en Booking Planner.',
     'Agradeceremos confirmar qué datos organizacionales se consultarán en una fuente corporativa y cuáles se administrarán en Booking Planner. Los permisos y el alcance de cada usuario se controlarán en Booking Planner.'),
    ('El maestro corporativo es la fuente de clientes y proveedores. Si un dato no está disponible, Booking Planner conservará la referencia externa y comunicará la limitación; no creará un maestro paralelo.',
     'Se utilizará el maestro corporativo como fuente de clientes y proveedores. Si algún dato no está disponible, Booking Planner conservará la referencia externa e informará la limitación; no se creará un maestro paralelo.'),
    ('Mostrar fallos o entregas acreditadas y gestionar reintentos sin duplicar el aviso.', 'Mostrar el estado de los avisos y gestionar reintentos sin duplicarlos.'),
    ('Las funciones futuras de predicción de riesgo, asignación aprendida, rutas y simulación de dotación dependen primero de datos, reglas y alcance aprobados. No se presupone un endpoint externo específico para ellas.',
     'Las funciones futuras de predicción de riesgo, asignación aprendida, rutas y simulación de dotación dependerán de contar con datos, reglas y alcance aprobados. Por ahora no se solicita un servicio externo específico para ellas.'),
    ('Para cada operación aplicable, agradeceremos indicar: *existe / requiere creación / no aplica*, sistema y responsable, ambiente de pruebas, URL y método o protocolo, autenticación, esquema de solicitud y respuesta, catálogo de errores, paginación y límites, frecuencia de actualización y documentación o colección de pruebas. Si varias operaciones se resuelven con un mismo servicio, CF puede agruparlas e indicar el contrato correspondiente.',
     'Para cada servicio aplicable, agradeceremos indicar si ya existe, si requiere desarrollo o si no aplica. También solicitamos el sistema y responsable, el ambiente de pruebas, la URL y el método o protocolo, la forma de autenticación, los formatos de solicitud y respuesta, los errores, la paginación, los límites de uso, la frecuencia de actualización y la documentación o colección de pruebas disponible. Si un mismo servicio cubre varias operaciones, pueden agruparse en la respuesta.'),
]
for old, new in changes:
    if old not in text:
        raise ValueError('No se encontró el texto esperado: ' + old[:100])
    text = text.replace(old, new)
output.write_text(text, encoding='utf-8')
print(output)
