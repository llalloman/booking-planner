from pathlib import Path
import re

path = Path(r'C:\Users\Daniel\Downloads\solicitud-servicios-externos-cf.md')
text = path.read_text(encoding='utf-8')
changes = {
    'Las rutas indicadas como «vistas en PEC» se localizaron en el código del proyecto PEC. Se presentan como referencia para localizar al propietario del servicio, **sin asumir que PEC sea el proveedor oficial, que el contrato esté vigente o que Booking tenga autorización para consumirlo**. «Por confirmar» significa que no se dispone de una ruta aprobada para Booking. SMTP y almacenamiento mediante SDK no son endpoints HTTP.':
        'Las rutas incluidas son referencias técnicas sujetas a validación por Corporación Favorita. Se solicita confirmar el servicio responsable, su vigencia y la autorización para que Booking lo consuma. «Por confirmar» indica que aún no se dispone de un contrato aprobado para Booking. SMTP y el almacenamiento mediante SDK utilizan mecanismos de conexión distintos de los endpoints HTTP.',
    'PEC usa el realm `CFAVORITA-SSO-INTRANET` y el cliente web `PEC-WEB`; cliente propio de Booking por confirmar':
        'Configuración de identidad corporativa y cliente de Booking por confirmar con el equipo de Identidad',
    'PEC utiliza `/auth/realms/{realm}/protocol/openid-connect/token`':
        'Servicio de emisión y renovación de tokens OpenID Connect; ruta de referencia `/auth/realms/{realm}/protocol/openid-connect/token`, por confirmar',
    'PEC publica `GET /users/username/{username}`':
        'Servicio de consulta de perfiles corporativos por nombre de usuario; referencia `GET /users/username/{username}`, por confirmar',
    'PEC publica `GET /enterprise` y `GET /enterprise/{id}`; fuente maestra CF por confirmar':
        'Catálogo de empresas corporativas; referencias `GET /enterprise` y `GET /enterprise/{id}`, con fuente maestra y contrato por confirmar',
    'PEC publica `GET /enterprise/{id}/formats`; fuente maestra CF por confirmar':
        'Catálogo de formatos por empresa; referencia `GET /enterprise/{id}/formats`, con fuente maestra y contrato por confirmar',
    'PEC consume `GET /datosCorporativo/local/findLocal?codigoCompania=…`':
        'Servicio de consulta de locales por compañía; referencia `GET /datosCorporativo/local/findLocal?codigoCompania=…`, por confirmar',
    'PEC consume `POST /datosCorporativo/areaTrabajo/findAreasByZoneCodes`':
        'Servicio de consulta de áreas de trabajo por códigos de zona; referencia `POST /datosCorporativo/areaTrabajo/findAreasByZoneCodes`, por confirmar',
    'PEC consume `POST /gestahServices/workData/findDatosLaboralesFM.json`':
        'Servicio de consulta de datos laborales por colaborador; referencia `POST /gestahServices/workData/findDatosLaboralesFM.json`, por confirmar',
    'Por confirmar; no se localizó una operación equivalente en PEC':
        'Servicio de búsqueda de clientes con filtros y paginación; contrato y fuente maestra por confirmar',
    'PEC consume `POST /datosCorporativo/enterprise/findEmpLocContactos`':
        'Servicio de consulta de empresas y contactos; referencia `POST /datosCorporativo/enterprise/findEmpLocContactos`, por confirmar',
    'PEC consume `POST /datosCorporativo/person/findPersonaContactos`':
        'Servicio de consulta de personas y contactos; referencia `POST /datosCorporativo/person/findPersonaContactos`, por confirmar',
    'PEC utiliza SMTP; proveedor autorizado para Booking por confirmar':
        'Servicio corporativo de envío de correo, mediante SMTP u otro mecanismo autorizado; proveedor por confirmar',
    'PEC utiliza Google Cloud Storage mediante SDK; proveedor de Booking por confirmar':
        'Servicio de almacenamiento privado para cargar documentos; proveedor y mecanismo de integración por confirmar',
    'PEC utiliza Google Cloud Storage mediante SDK; contrato de Booking por confirmar':
        'Servicio de almacenamiento privado para descargar documentos con autorización; proveedor y contrato por confirmar',
    'PEC consume `POST /fluxServices/communication/createExternalFlow`':
        'Servicio de creación de gestiones o avisos en Flux; referencia `POST /fluxServices/communication/createExternalFlow`, por confirmar',
    'Motor/proveedor por confirmar; no se identificó un endpoint de PEC':
        'Servicio cartográfico para visualizar ubicaciones; motor, proveedor y contrato por confirmar',
}
for old, new in changes.items():
    if text.count(old) != 1:
        raise ValueError(f'No se encontró exactamente una aparición: {old}')
    text = text.replace(old, new)
if re.search(r'\bPEC\b', text, flags=re.IGNORECASE):
    raise ValueError('Quedan referencias a PEC')
path.write_text(text, encoding='utf-8', newline='')
print(f'Actualizado: {path}; se sustituyeron {len(changes)} referencias.')
