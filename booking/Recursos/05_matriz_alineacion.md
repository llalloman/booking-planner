# Matriz de alineación integral — CF Media Booking Planner

**Objetivo:** revisar si la propuesta técnica del compañero cubre el proyecto completo, usando como fuentes separadas el Markdown de especificaciones del 05/11, la reunión del 29/10 y la propuesta de datos/Java recibida.  
**Estado:** revisión documental preliminar; no es aprobación de CF ni certificación de implementación.

## Conclusión

La propuesta del compañero está **parcialmente alineada**. Su arquitectura de backend y varias reglas de reserva son coherentes con el Markdown, pero su documento se concentra en backend/modelo de datos: no cubre integralmente navegación Angular, explorador UX, reportes, accesibilidad, OpenAPI completo, integraciones reales, aceptación ni requisitos operativos. Además, convierte algunos pendientes en supuestos de implementación.

Conviene conservarla como insumo técnico y contrastarla requisito por requisito; no usarla como definición del producto ni como lista completa de trabajo.

## Matriz de revisión

| Área del proyecto | Fuente del requisito | Qué propone el compañero | Estado y ajuste requerido |
|---|---|---|---|
| Alcance general y roles de usuario | Markdown §§2, 7, 9; reunión | Backend modular con 12 dominios | Parcial. No demuestra cobertura de las superficies de usuario ni de todas las funciones del alcance inicial. El número de módulos es una organización técnica propuesta. |
| Angular, navegación y sistema visual | Markdown §§3, 9; referencias S4/S5/S6 | Prácticamente no desarrolla Angular ni interfaces | Brecha documental. Debe mapear Inicio, Buscador, Campañas, Inventario, Tarifas, Operación, Reportes y Administración, incluidos estados de cada pantalla. El inventario enumera 19 vistas de Inventario y 18 de Operación. |
| Identidad y permisos | Markdown §§3, 7.2, 12; pendiente P-06 | Roles, capacidades y alcance por concesión | Alineado como propuesta, no aprobado. Validar realm/claims, alcance combinado, rol financiero explícito, Partner restringido y denegaciones backend. |
| Organización y contextos | Markdown §4; pendientes P-02; reunión | Organización, contexto, ubicación y plataforma | Parcial. Confirmar cómo `org_location` cubre local y emplazamiento; validar jerarquía, geografía, coordenadas, responsables y contextos admitidos. |
| Catálogo e inventario | Markdown §§2, 4; DEV-04/05; reunión 32:02–36:01 | Canal, medio, variante, activo, periodos, capacidad, paquetes | Parcial. Resolver contradicción de variante obligatoria frente al ejemplo LCD sin variante; validar híbridos, unidad/capacidad, revistas y paquetes. Duplicados y Habituvi no se comprometieron para esta fase en la reunión. |
| Tarifas y paquetes | Markdown §5.3; pendientes P-04/ADR | Precios, reglas, descuentos, componentes y Partner | Parcial. Precedencia, impuestos, redondeo, sugerida cero, comisión y ámbitos siguen abiertos. El desglose de paquetes debe preservar clasificación por componente y sumar exactamente el total. |
| Clientes y campañas | Markdown §§5.1, 5.2; DEV-07 | Referencia WS CF, campaña, participantes, partes, ítems y clasificación | Alineado en conceptos. El WS CF es maestro, sin CRUD local. Verificar roles de anunciante/intermediario/facturado, cliente único por campaña y clasificación por cada ítem/componente. |
| Cotización y documentos | Markdown §5.4; DEV-09 | Versión inmutable, cotización, envío y documentos | Alineado en la separación cotizar/reservar. Faltan contratos reales de correo/archivos, destinatario confirmado, política de almacenamiento y retención (P-11/P-12). |
| Reserva, disponibilidad y cambios | Markdown §6; AC-01–07, 17, 19, 26; reunión | Asignación, ocupación, idempotencia, concurrencia y outbox | Alineado en intención. El algoritmo, límites de fecha y zona P-07, demanda compartida paquete/línea, confirmación parcial y cancelación P-09 requieren ADR y validación. La reunión confirma que búsqueda/cotización no bloquean y confirmar sí consume. |
| Estados y operación | Markdown §7; DEV-11/12; S4 | Plan, revisión, frentes, tareas, evidencias, incidencias y retiro | Parcial. Buen esqueleto de datos; falta demostrar cobertura de las 18 superficies y compuertas. La matriz de transiciones, excepciones, plantillas y SLA siguen P-08/P-10. |
| Notificaciones | Markdown §7.4; DEV-13; P-11 | Notificación, entrega, preferencia, regla y plantilla | Parcial. Confirmar eventos, destinatarios, canales y escalamiento con CF. La aplicación es base; correo/Flux requieren contrato. El envío manual debe registrar actor y respetar alcance. |
| Finanzas | Markdown §8; DEV-14; P-14 | Referencia financiera por campaña | Parcial. La fase inicial es manual/externa; factura adjunta no cambia condición. Precisar si las referencias distinguen facturas, pagos, créditos, anulaciones y sustituciones, e importes de pagos parciales. |
| Reportes y exportación | Markdown §10.1; AC-20/21/23/24; P-13 | Exportación; reportes como consultas/vistas | Parcial. Está bien no inventar tablas de hechos, pero hay que mapear fórmulas, universos, cortes, moneda, activos-día, filtros y control de alcance. Las fórmulas siguen propuestas pendientes de CF. |
| IA y asistencia | Markdown §10.2; DEV-16; P-16; reunión | Python/Gemini/Vertex e interacción IA | Parcial. IA no escribe ni confirma; filtros deben revisarse por persona. La reunión afirma uso de Gemini/Vertex en CF pero no termina de explicar la búsqueda inteligente. Proveedor, región, datos, coste e histórico requieren aprobación. |
| Integraciones y datos | Markdown §§3, 12; P-05/P-11/P-12/P-16 | Adaptadores WS CF, correo, Flux, archivos, IA | Parcial. No hay contratos ni accesos demostrados. Distinguir mocks de integración real; no crear maestros alternos ni saltar validaciones cuando falle un servicio. |
| Seguridad, auditoría y calidad | Markdown §§3, 4, 12, 14; AC-15/20/25 | JWT, OWASP, auditoría, pruebas y controles | Alineado como enfoque, pendiente de demostrar. Asegurar permisos backend sobre IDs, filtros, agregados, archivos, exportaciones e IA; no basta con guards Angular. Campos comunes CF de registro/modificación deben aplicarse al modelo físico. |
| API y contrato | Markdown §§11–12 | Algunas rutas y arquitectura Java | Brecha parcial. OpenAPI versionado, filtros AND/OR, errores, paginación, límites, revisión, idempotencia y semántica de conflictos aún deben definirse. |
| Tecnología y despliegue | Stack indicado por el usuario y Markdown §3 | Java 21, Spring Boot 3.5.x, Maven, PostgreSQL | Pendiente de decisión. Usuario indicó Angular 22, Node 24.22.1, PostgreSQL 18 y Keycloak CF 26.6.0; Java 21 es candidato. Spring Boot 3.5.x de la propuesta difiere de la recomendación explorada previamente; ninguna versión de Spring Boot está aprobada. Validar compatibilidad, soporte, licencias y estándar de CF. |
| QA y aceptación | Markdown §§13–14, AC-01–26 | Pruebas unitarias/BD/contrato y algunos AC | Parcial. Alinear la matriz de pruebas a los 26 criterios y exigir concurrencia real en PostgreSQL, E2E con permisos, accesos indirectos, exportaciones, IA y degradación externa. |
| Entrega y cronograma | Markdown §§13, 15–16; DEV-01–17, P-18 | Orden técnico y controles de código | Parcial. La secuencia es una propuesta; faltan equipo, dedicación, dueños, estimación y revalidar fechas. No tratar febrero como compromiso confirmado por la reunión. |

## Hallazgos transversales

1. **Fuentes de verdad:** el Markdown del 05/11 diferencia Definido, Propuesto y Pendiente CF, y prevalece sobre propuestas previas salvo conflicto explícito. La reunión registra lo dicho el 29/10; el documento del compañero no cambia por sí mismo esas categorías.
2. **No es solo un ERD:** varios requisitos son vistas, flujos, políticas o contratos y no necesitan una tabla propia. La matriz de alcance debe enlazar cada requisito con interfaz/API/regla/entidad/prueba según corresponda.
3. **Conteo de tablas:** la propuesta detalla 90 nombres identificables, pero su desglose por módulo suma 96 y el texto dice aproximadamente 95. No asumir que hay exactamente seis tablas faltantes; reconciliar el inventario entidad por entidad.
4. **Atributos CF:** mantener en todas las tablas el patrón indicado por el usuario: `USUARIOREGISTRO`, `FECHAREGISTRO`, `USUARIOMODIFICACION`, `FECHAMODIFICACION`. Además, las entidades mutables necesitan control `REVISION`; los registros append-only no se actualizan.
5. **Riesgos de implementación:** no validar reglas entre filas con `CHECK`; revisar restricciones de exclusión con ámbitos nulos; evitar FKs polimórficas sin estrategia de integridad; probar relaciones de precio global/específico y una única reserva lógica por campaña.

## Trabajo necesario para confirmar alineación

1. Construir una matriz maestra requisito → módulo/UI/API/datos/permisos/prueba/estado de fuente.
2. Reconciliar todas las entidades y relaciones del compañero con esa matriz; eliminar, agregar o diferir entidades con motivo trazable.
3. Resolver primero las decisiones que cambian cardinalidades o cálculos: activo/variante, capacidad de revistas/híbridos, intervalos, paquetes, dinero, cancelación y alcance de permisos.
4. Completar el ERD por módulos con nombres y atributos CF, marcar los pendientes en vez de convertirlos en hechos.
5. Después cerrar OpenAPI, matriz de permisos/transiciones, ADRs y criterios de aceptación; actualizar la arquitectura técnica solo cuando se acuerden las versiones.

## Limitaciones de esta revisión

Se contrastaron el Markdown de entrega del 05/11, el resumen/transcripción disponible de la reunión del 29/10 y la propuesta pegada del compañero. La copia `CF_MEDIA_ESPECIFICACIONES_INICIO_DESARROLLO_2026-11-05.md` y la variante `(1).md` son idénticas; el archivo `CF_MEDIA_DISENO_ENTIDADES_JAVA.md` coincide con el texto pegado del compañero. El usuario confirma que no existen las carpetas con los anexos S1–S7; por tanto, esta revisión toma el Markdown inicial como la línea base consolidada disponible y no bloquea el trabajo por esos anexos. Tampoco se inspeccionaron en vivo Figma, el WS CF, Keycloak, repositorios o infraestructura. La matriz identifica alineación y brechas documentales, pero no certifica contratos externos ni estado real de implementación.

El Markdown inicial se recorrió hasta §16. Las referencias S1–S7 dentro de ese documento se usan como trazabilidad indicada por el propio Markdown, no como fuentes independientes revisadas. Los asuntos que sigan pendientes se registran como decisiones CF o validaciones técnicas; el ERD y la matriz pueden seguir cerrándose con el material disponible.
