# Guion de demostración — entrega del 25 de enero de 2027

Estado: preparación en curso (T198). El recorrido completo aún no se ha comprobado de extremo a extremo. Registrar la fecha, el entorno y la evidencia cuando se realice; no repetir creaciones si ya existen los datos.

## Preparación

- Usar el entorno local aislado y la configuración Angular `local-real` descritos en [quickstart.md](quickstart.md). Confirmar que el frontend, el backend, Keycloak y la base local están disponibles antes de la presentación. No incluir contraseñas ni tokens en capturas.
- Acceder con el usuario de demostración autorizado y seleccionar **Empresa demostración**. Si un dato no aparece, comprobar el entorno y la empresa seleccionada antes de intentar crearlo otra vez.
- Mantener la misma sesión y evitar recargar durante la parte simulada: la propuesta, revisión y condición financiera se guardan únicamente en memoria.

## Recorrido propuesto

| Paso | Acción | Procedencia y resultado esperado | Estado documentado |
|---|---|---|---|
| 1 | En Inventario → Canales abrir el canal `1 · DEMO-CANAL`, su medio `1`, `VARIANTE-DEMO` y `ACTIVO-DEMO`. | Datos del catálogo local persistido. | Visualizados previamente; repetir consulta en el ensayo. |
| 2 | Consultar `CTX-DEMO` y la asignación del activo. | Contexto y asignación local del 01/01/2027 al 31/01/2027. | Persistencia documentada; consultar en el ensayo. |
| 3 | Abrir `MEDIO-CAP-DEMO` → períodos → `PERIODO-DEMO` → capacidad registrada. | Período persistido en borrador. La lista vacía se observó anteriormente; el registro y edición de capacidad están pendientes de recorrido integrado. | Pendiente de ensayo con variante y unidad del mismo medio. |
| 4 | Abrir Inventario → Paquetes y continuar a campaña de demostración. | `PAQ-DEMO` y sus referencias son ilustrativos e independientes de los registros reales. | Pantalla implementada; recorrido integrado pendiente. |
| 5 | En campaña de demostración elegir «Cargar caso de demostración», revisar los datos editables y preparar la propuesta siguiendo los controles del formulario. También se puede completar la campaña manualmente. | El cliente, contacto, paquete `PAQ-DEMO`, clasificación y precio son ejemplos; el paquete no consulta los registros reales del inventario. La vista es temporal, no guarda una campaña real, no consulta disponibilidad y no reserva. Cargar otro caso reemplaza la propuesta temporal anterior. | Pendiente de ensayo integrado. |
| 6 | Continuar a Operación, seleccionar un elemento y preparar una revisión de ejemplo. Abrir el reporte y volver a Operación. | Misma propuesta y revisión temporal durante la sesión; no constituye evidencia recibida ni aprobada. | Pendiente de ensayo integrado. |
| 7 | En Reportes preparar una condición financiera de ejemplo. | Información ilustrativa; no registra pagos ni verifica facturas. | Pendiente de ensayo integrado. |

## Registro del ensayo

| Fecha y entorno | Paso | Resultado y evidencia | Incidencia | Responsable | Estado |
|---|---|---|---|---|---|
| Pendiente | 1–7 | Sin evidencia de recorrido completo | Por registrar | Por asignar | Pendiente |

La preparación de este guion no cierra T198: faltan el ensayo, la evidencia, los responsables y el registro de incidencias. Las tareas T194–T197 permanecen abiertas hasta comprobar sus propios criterios.
