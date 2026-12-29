# Administración: alcance e implementación inicial

## Criterios

La especificación funcional prevé Administración y separa autenticación Keycloak de permisos y alcance de Booking. El documento de solicitud de servicios externos propone administrar usuarios habilitados, empresas asociadas y formatos en Booking; la consulta corporativa de colaboradores o proveedores requiere contrato. Los documentos de arquitectura indican que la autorización efectiva se aplica en backend. El ERD es una propuesta y no acredita el esquema productivo.

No se identificó una pantalla de Administración en las carpetas de Figma disponibles. El frontend usa el sistema visual existente; no se considera una réplica validada de Figma.

## Opciones y estado

| Opción | Uso | Estado de esta entrega |
| --- | --- | --- |
| Países | Administrar países y códigos telefónicos | Consulta paginada, creación, edición con versión y desactivación con confirmación. El backend comprueba dependencias activas. Pendiente de verificación integrada. |
| Regiones | Administrar divisiones territoriales por país | Consulta paginada, creación, edición con versión y desactivación con confirmación. Pendiente de verificación integrada. |
| Ciudades | Administrar ciudades por región | El formulario exige región para ciudades nuevas y obtiene el país de ella. Las ciudades existentes sin región pueden conservarse durante la edición. El contrato backend sigue admitiendo región nula y comprueba la coherencia cuando se informa. Incluye consulta paginada, edición y desactivación con confirmación; pendiente de verificación integrada. |
| Empresas | Administrar empresas asociadas | Consulta paginada y creación, edición y desactivación con las rutas actuales. El formulario exige los parámetros obligatorios del servicio heredado; sus unidades y reglas funcionales requieren confirmación. La edición conserva el logotipo recibido y se bloquea si la respuesta no lo describe íntegramente. Pendiente de verificación integrada. |
| Formatos | Consultar formatos | Consulta paginada; mantenimiento y referencia corporativa pendientes. |
| Usuarios y acceso | Consultar usuarios internos y asignar rol con alcance de empresa | Consulta paginada y asignación de rol para empresa. Selector de roles paginado; alcance de filial, alta y revocación pendientes. Keycloak mantiene la identidad. |
| Roles y permisos | Consultar roles, crear rol y asignar capacidades | Consulta paginada, alta con selector de empresa y asignación de las capacidades declaradas en el backend. Edición, baja y revocación pendientes. |
| Filiales | Administrar filiales por empresa | Pantalla con consulta, creación, edición y desactivación conectada a las rutas existentes; pendiente de validación integrada y permisos definitivos. |
| Establecimientos y unidades | Completar estructura organizacional | APIs parciales; pantalla de establecimientos pendiente. Unidades tiene pantalla en Inventario. |
| Integraciones | Estado y configuración operativa sin revelar secretos | Pendiente de servicios y contratos aprobados. |
| Auditoría | Consultar cambios y eventos autorizados | Pendiente de contrato y consulta integral. |
| Identidades corporativas | Alta/estado de cuentas y autenticación | Responsabilidad de Keycloak/CF; no hay administración directa de Keycloak desde el frontend. |

Las listas de asignaciones y capacidades muestran actualmente la primera página. El backend valida permisos de administración y las operaciones se identifican como provisionales: la presencia de una ruta no demuestra su funcionamiento en todos los ambientes. Se necesita validar la matriz de permisos, el aprovisionamiento inicial, la selección de país/empresa y el flujo integrado en PostgreSQL y Keycloak. Las concesiones de ejemplo no se aplican automáticamente.

## Orden recomendado

1. Identidad Keycloak y perfil de usuario existente; empresa y país.
2. Crear el rol interno para la empresa, asignar las capacidades necesarias y después asignar el rol al usuario con alcance autorizado.
3. Administrar filiales y catálogos territoriales; conectar datos corporativos cuando haya contrato aprobado.
4. Completar mantenimiento, paginación de relaciones, revocaciones, controles de concurrencia y recuperación ante respuestas inciertas.
5. Agregar integración, auditoría y administración restante tras definir sus contratos y permisos.

El frontend no debe conceder acceso por sí solo: el backend comprueba identidad, capacidad y alcance en cada operación. No se han ejecutado pruebas integradas de esta entrega ni se ha creado o modificado ninguna asignación en la base.

El detalle y seguimiento de las 40 tareas se mantienen en [plan-administracion-organizacion-inventario.md](plan-administracion-organizacion-inventario.md). El catálogo general de roles y la relación explícita entre contexto LOCAL y establecimiento siguen pendientes.
