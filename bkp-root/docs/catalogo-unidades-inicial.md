# Catálogo inicial de unidades

Disponible en `CONSOLA` con Keycloak local habilitado. Cada unidad pertenece a
una empresa y tiene UUID, código, nombre, indicador `indivisible`, auditoría,
estado y versión. El código se recorta y es único por empresa, incluso para
registros dados de baja; la comparación del índice es sensible a mayúsculas.
La empresa no puede darse de baja mientras tenga unidades activas.

El administrador de roles debe conceder `UNIT_READ`, `UNIT_CREATE`,
`UNIT_UPDATE` y `UNIT_DEACTIVATE` según corresponda. Cada operación exige una
concesión activa de esa capacidad con alcance `ENTERPRISE` en la empresa de la
unidad. Una concesión limitada a una filial no autoriza el catálogo de empresa.
Ningún rol obtiene estas capacidades automáticamente. El JWT se valida antes
de aplicar estas reglas; un UUID enviado por el cliente no concede acceso.
El selector `GET /me/enterprises?capability=UNIT_READ` muestra únicamente
empresas con una concesión de empresa activa para esa capacidad. Para elegir
empresa al crear, puede consultarse con `capability=UNIT_CREATE`.

Rutas bajo `/bkpServices/api/v1`:

- `GET /units?enterpriseId={uuid}&page=0&size=20` requiere `UNIT_READ`.
- `GET /units/{id}` requiere `UNIT_READ`.
- `POST /units` requiere `UNIT_CREATE` y recibe, por ejemplo,
  `{"enterpriseId":"UUID", "code":"IMP", "name":"Impresiones", "indivisible":true}`.
- `PUT /units/{id}` requiere `UNIT_UPDATE` y recibe `code`, `name`,
  `indivisible` y la `version` actual.
- `DELETE /units/{id}?version=N` requiere `UNIT_DEACTIVATE` y realiza baja lógica.

Los UUID de ejemplo deben sustituirse por valores reales. Una versión antigua
produce `409`; una empresa o unidad sin autorización responde `404`. La lista
está limitada a 100 elementos por página sin orden personalizado. Los cambios
de permisos y las escrituras se coordinan mediante bloqueos de transacción de
PostgreSQL bajo `READ COMMITTED`.

El esquema local usa Hibernate `update`: es necesario comprobar en PostgreSQL
que existan la tabla, el índice único y que la restricción de valores de
`ssbkptrolcapacidad` acepte las nuevas capacidades. Hibernate no garantiza
actualizar todas las restricciones de tablas existentes. Aún no se ha validado
el esquema ni la API contra una base real. No hay variantes, capacidades ni
ítems vinculados a unidades todavía; antes de crear esas relaciones deben
implementarse sus restricciones de baja y modificación. La precisión y reglas
de cantidad siguen pendientes de definición.

El archivo `migrations/preflight_unidades.sql` permite inventariar columnas,
restricciones e índices sin modificar la base. En el resultado, revisar que el
índice `uk_unit_enterprise_code` sea único y válido, y que cualquier `CHECK`
sobre `capability` admita `UNIT_READ`, `UNIT_CREATE`, `UNIT_UPDATE` y
`UNIT_DEACTIVATE`. La ausencia de filas para una tabla indica que no se detectó
en el esquema `public`; no implica que Hibernate ya la haya creado. Esta
consulta no prueba la API ni identifica duplicados previos de datos.

El listado acepta `search` opcional de hasta 100 caracteres, para buscar por
código o nombre sin distinguir mayúsculas. Los caracteres `%`, `_` y `!` se
interpretan literalmente. La búsqueda se aplica a la empresa autorizada antes
del conteo y la paginación; se recortan los espacios iniciales y finales.

Las altas y modificaciones de unidades bloquean la empresa antes de comprobar
el código, para coordinar las escrituras que pasan por esta API. Los procesos
externos y SQL directo no participan en ese bloqueo; por eso sigue siendo
necesario verificar el índice único de la base de datos.
