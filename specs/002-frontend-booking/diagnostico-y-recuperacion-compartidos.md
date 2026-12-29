# Diagnóstico y recuperación del esquema compartido — T190

## Alcance y estado

La base local `booking_demo_20261222` se preparó de forma aislada con Hibernate para el caso de demostración. Esa preparación no acredita el estado de otro ambiente. La inspección previa de `booking3.public` quedó documentada en [data-model.md](data-model.md); no se ha contrastado aquí un ambiente compartido ni se ha ensayado su recuperación.

El archivo [diagnostico-esquema-inventario.sql](diagnostico-esquema-inventario.sql) consulta solo metadatos de PostgreSQL dentro de una transacción de lectura. Cubre tablas del recorrido de inventario y la tabla de campaña: presencia, columnas, tipos, nulabilidad, valores por defecto, restricciones e índices. No consulta filas de negocio, no corrige diferencias y no determina si los datos existentes cumplen nuevas reglas.

## Preparación del diagnóstico

1. El responsable del ambiente identifica la base, el esquema, la versión desplegada y el responsable de datos. Usar una cuenta de lectura autorizada y una conexión protegida.
2. El DBA confirma el esquema efectivo de la conexión. El script utiliza `current_schema()`; si es nulo o no corresponde al esquema objetivo, detenerse y ajustar la conexión antes de interpretar el resultado.
3. Ejecutar el archivo con `psql -X -v ON_ERROR_STOP=1 -f diagnostico-esquema-inventario.sql`, desde el directorio que lo contiene. La conexión puede proporcionarse mediante un servicio PostgreSQL previamente configurado; no escribir contraseñas en el comando ni en el informe.
4. Guardar la salida con acceso restringido y registrar fecha, ambiente, esquema, versión del backend, responsable y permisos de la cuenta. Revisar visibilidad de metadatos con el DBA: una tabla no encontrada no demuestra ausencia en otro esquema o en otra base.
5. Comparar la salida con las entidades Java vigentes, [data-model.md](data-model.md) y el ERD. Registrar por cada diferencia tabla y columna o restricción, valor observado, mapeo esperado, impacto, decisión y responsable. No incluir datos personales ni credenciales en el registro.

## Puntos de contraste prioritarios

| Área | Revisar | Estado conocido |
|---|---|---|
| Identidad y alcance | UUID, FK y pertenencia a empresa/país de canales, medios, variantes y unidades. | El alcance de paquetes todavía requiere definición. |
| Contexto y asignación | Fechas, FK, checks, claves de solicitud y exclusión de solapamientos. | La protección local se instaló en la base aislada; no acredita otro ambiente. |
| Período y capacidad | FK, `draft_quantity`, `request_key`, revisión y restricciones únicas físicas. | Las protecciones locales se documentan en [quickstart.md](quickstart.md). |
| Paquete y versión | Propiedad, componentes, FK, estados y campos de cantidades/precios. | El mapeo provisional de paquete no declara empresa; no habilitar consulta por empresa sin resolver su alcance. |
| Campaña | UUID, empresa, nulabilidad, FK y auditoría. | Las observaciones anteriores corresponden a bases locales y requieren contraste por ambiente. |

Una tabla, índice o restricción presentes no prueban por sí solos la calidad de datos, los permisos funcionales ni el comportamiento concurrente. Registrar además las entidades y tablas ajenas al alcance de este script cuando intervengan en una entrega.

## Preparar la recuperación para un cambio compartido

Esta sección es una guía de planificación, no un procedimiento aprobado para ejecutar una restauración. Antes de cualquier cambio, el equipo responsable debe concretar y registrar:

- Ambiente y alcance afectados, ventana, responsables nominales de aplicación, decisión y comunicaciones.
- Punto de recuperación, RPO y RTO acordados, método de respaldo y lugar de almacenamiento protegido.
- Restauración de ensayo en un destino aislado, con comprobación del esquema y de los datos necesarios por parte del responsable de datos. Un archivo de respaldo existente no demuestra que sea recuperable.
- Compatibilidad entre versiones anterior y nueva del servicio y del esquema, orden de despliegue y dependencias de otros consumidores.
- Criterios observables para detener la aplicación y decidir entre volver a una versión compatible, aplicar una corrección compensatoria o restaurar. Una restauración puede descartar escrituras posteriores al punto elegido: evaluar su impacto y reconciliación antes de decidir.
- Procedimiento específico para detener escritores, preservar evidencia del incidente, proteger el respaldo y comunicar el inicio y el cierre de la recuperación.
- Verificaciones posteriores: integridad de referencias y restricciones aplicables, acceso autorizado, estado de servicios y reconciliación de operaciones realizadas durante la ventana. El responsable funcional confirma los resultados antes de reanudar la operación.

Los nombres de responsables, la herramienta de evolución, la estrategia concreta y los criterios de aceptación del ambiente compartido permanecen pendientes. No ejecutar el inicializador de base vacía ni los scripts `*-local.sql` sobre un ambiente compartido. Hibernate local sigue siendo el mecanismo autorizado para la base aislada de desarrollo; cualquier evolución compartida requiere su propia decisión y coordinación.

## Registro de ejecución

| Campo | Resultado |
|---|---|
| Ambiente y esquema | Pendiente |
| Fecha y versión desplegada | Pendiente |
| Responsable de ejecución y datos | Pendiente |
| Diagnóstico y diferencias | Pendiente |
| Respaldo y restauración aislada comprobados | Pendiente |
| Decisión de evolución y recuperación | Pendiente |

T190 y T015 continúan abiertas hasta completar el contraste y acordar la recuperación con los responsables del ambiente.
