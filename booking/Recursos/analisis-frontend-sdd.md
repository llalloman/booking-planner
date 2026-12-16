# Base SDD sobre el frontend existente

**Actualizaci?n:** 8 de diciembre de 2026. **Base de trabajo:** el proyecto Angular `starterkit` presente en este directorio. El objetivo es desarrollar el producto global a partir de sus rutas, shell, estilos y pantallas actuales, completando y refinando cada capacidad de forma incremental.

**Keycloak:** el usuario informa que el ingreso local funciona. El c?digo ya configura `check-sso`, PKCE S256, renovaci?n y guard, y resuelve el perfil local despu?s del ingreso. Conservar este flujo como integraci?n existente; verificarlo al integrar cada ambiente, sin reemplazarlo por un login simulado. La validaci?n completa con servicios reales no se volvi? a ejecutar en esta revisi?n.

**Mocks:** se cre? `docs/sdd-mocks/escenario-base.json` con datos sint?ticos relacionados y `docs/sdd-mocks/README.md` con instrucciones. Son datos de dise?o sin endpoints y no est?n conectados a Angular. Ya existen adem?s ejemplos locales dentro de varios componentes. Para convertirlos en servicios intercambiables hay que acordar interfaces y errores; nunca presentar una reserva o un env?o simulado como operaci?n real. El trabajo se integrar? gradualmente con los contratos reales, conservando Keycloak.

**Trazabilidad:** las secciones siguientes distinguen c?digo presente, necesidades de negocio y decisiones pendientes; una interfaz visible o un fixture no demuestra persistencia, autorizaci?n ni integraci?n productiva. Los documentos de dise?o y ERD se interpretan seg?n su estado expl?cito. No se han ejecutado las pruebas de aceptaci?n en esta revisi?n.

## Plan concreto sobre el proyecto actual

| Etapa | Punto de partida observado | Resultado solicitado en SDD | Modo mientras falta integraci?n |
| --- | --- | --- | --- |
| 0 Sesi?n | `SessionService`, guard, Keycloak, perfil actual y preferencias HTTP. | Preservar autenticaci?n y formalizar permisos, configuraci?n y errores. | Keycloak y perfil existentes; no falsificar identidad ni permisos. |
| 1 Shell e Inicio | Rutas, men?, cabecera de plantilla e indicadores demo. | Conservar shell ?til; inventariar controles heredados y definir navegaci?n y m?tricas. | Datos iniciales etiquetados como ficticios; ninguna m?trica se declara real. |
| 2 Buscador | Vistas y selecci?n en memoria con filtros limitados. | Servicio com?n de b?squeda, criterios, disponibilidad, cronograma, mapa y exportaci?n. | Dataset aislado; no retener ni prometer disponibilidad. |
| 3 Inventario | Seis rutas y datos en `inventario-datos.ts`. | Contratos por canal, medio, activo, periodo y paquete; control de versiones y permisos. | Fixtures sin escrituras reales; formularios deben indicar que son simulados. |
| 4 Campa?as | Seis pasos, fichas y datos locales. | Borrador persistente, l?neas, tarifas, versi?n y reserva conforme al documento de campa?as. | Datos de muestra; confirmaci?n y env?o solo se habilitan al existir un servicio acordado. |
| 5 Operaci?n | Seis secciones y trece rutas contextuales con ejemplos. | Planes, tareas, permisos, evidencia, cambios y cierre con matriz de estados. | Ejemplos sin ejecutar asignaciones o notificaciones reales. |
| 6 Tarifas, partners y administraci?n | Men? deshabilitado, sin rutas de producto observadas. | Dise?ar contratos y vistas de acuerdo con el alcance y dise?os aprobados. | Fixtures documentales; no inventar contratos productivos. |
| 7 Reportes e integraciones | Vistas con cifras de ejemplo; servicios de m?tricas/IA no identificados en Angular. | Indicadores con f?rmulas, cortes y alcance aprobados; adaptadores de integraci?n. | Cifras expl?citamente ficticias y sin inferencias financieras reales. |

## Accesos y contratos a incorporar

No se requieren credenciales ni tokens en este documento. El usuario confirm? que CF a?n no ha entregado integraciones ni contratos. Dise?ar y utilizar mocks expl?citos para esas dependencias hasta disponer de sus contratos y ambientes de pruebas. Cuando existan, registrar ubicaci?n del contrato, ambiente, responsable, roles de prueba y fecha de validaci?n; no guardar secretos.

| Dependencia | Qu? se necesita | Estado conocido / alternativa temporal |
| --- | --- | --- |
| Frontend y c?digo local | Carpeta y configuraci?n por ambiente. | Disponible y revisado; producci?n tiene valores de API y Keycloak vac?os. |
| Keycloak | Realm/cliente de prueba y usuarios de roles representativos para aceptaci?n; configuraci?n de redirecci?n/or?genes por ambiente. | Login local informado como funcional; no se solicita contrase?a ni se reemplaza. Validaci?n de roles/alcances globales pendiente. |
| Backend y OpenAPI | URL de pruebas, especificaci?n versionada, ejemplos de errores, autorizaci?n, revisi?n y CORS. | Se conoce `/me/profile` y frontend usa `/me/preferences`; confirmar contratos y estado actual por ambiente. |
| WS CF | Contrato de clientes, cobertura de intermediarios, b?squeda, c?digos y ambiente de pruebas. | CF a?n no ha entregado contrato o integraci?n; usar `cf-demo-001` de fixture, sin crear maestro local. |
| Inventario y tarifas | Contratos, cat?logos, disponibilidad, unidades y c?lculo explicado. | CF a?n no ha entregado contratos o integraciones; fixture sint?tico sin capacidad real ni precio contractual. |
| Operaci?n y permisos | Endpoints de planes/tareas y matriz capacidad ? alcance ? transici?n. | Contratos CF pendientes; ejemplos de interfaz y fixture no autorizan acciones. |
| Documentos y mensajer?a | Almacenamiento privado, formatos, antivirus, correo/Flux, pol?ticas y ambientes. | Pendiente CF; preparar comportamiento simulado sin env?o/carga reales. |
| Reportes, IA y mapas | Fuentes y f?rmulas de m?tricas; proveedor/regi?n y datos autorizados; cartograf?a y coordenadas. | Pendiente CF; cifras y respuestas de demostraci?n etiquetadas. |
| Figma | Acceso a la versi?n vigente, enlaces, nodos y aprobaci?n de dise?o. | Carpeta local con 136 PNG y 3 ZIP inventariados; falta revisi?n visual individual y confirmaci?n de versi?n. |

## Hallazgos concretos para el backlog

1. La cabecera vertical conserva enlaces de plantilla como `/apps/chat` y `/theme-pages/faq`, sin rutas de producto identificadas en `app.routes.ts`; decidir qu? retirar, ocultar o implementar y probar cada enlace visible.
2. La pantalla de perfil muestra claims de Keycloak y su bot?n abre la cuenta de Keycloak; la edici?n de datos de PostgreSQL solicitada sigue necesitando contrato espec?fico y decisi?n sobre el correo.
3. `angular.json` selecciona el entorno de desarrollo para `ng serve` y producci?n para `ng build`; `environment.ts` tiene API y Keycloak vac?os. Acordar configuraci?n real por entorno antes de usar el build productivo.
4. Los datos demo est?n dispersos en `starter-demo.data.ts`, `inventario-datos.ts`, `operacion-datos.ts` y constantes en componentes; extraerlos por etapas a adaptadores de lectura/escritura expl?citos, manteniendo estados y modelos compatibles con el contrato aprobado.
5. El interceptor adjunta token solo a perfil y preferencias para m?todos concretos; ampliar expl?citamente su alcance al incorporar nuevos servicios autorizados y probar que no se env?e a terceros.
6. La UI de permisos y roles actuales no sustituye autorizaci?n en Java; la matriz efectiva por rol y alcance est? pendiente.

---

Base de especificaciones para desarrollar Media Booking Planner mediante SDD. El inventario distingue rutas reales, prototipos en memoria y necesidades funcionales de las especificaciones. Los contratos, permisos y decisiones pendientes requieren validación con CF antes de convertirse en especificaciones aprobadas.

Fuentes: frontend Angular del proyecto starterkit; CF_MEDIA_ESPECIFICACIONES_INICIO_DESARROLLO_2026-11-05.md; 04_erd_tablas_atributos.md; inventario de archivos en D:/Mbrion/1/Figma. Corte: 8 de diciembre de 2026. Los nombres de los 139 archivos Figma se inventariaron; no se inspeccionaron visualmente todas las imágenes ni el contenido de los ZIP. No se ejecutaron pruebas ni se certificó integración extremo a extremo.

# Estado técnico y navegación

Angular 22, Angular Material, RxJS y Keycloak. La protección de rutas usa authGuard; la sesión inicializa Keycloak con check-sso y PKCE, resuelve POST /api/v1/me/profile y bloquea acceso si falla. GET y PUT /api/v1/me/preferences son llamadas implementadas en frontend; la disponibilidad real del backend debe comprobarse. Los datos operativos, inventario, campañas, búsqueda, inicio y reportes consultados son ejemplos locales; mostrar una interacción no implica persistencia.

Menú vertical: Inicio, Buscador inteligente, Mi perfil, Campañas, Inventario (Resumen, Canales, Medios, Activos, Periodos y capacidad, Paquetes comerciales), Operación (Centro, Mi trabajo, Calendario y carga, Planes, Equipo y alcance, Configuración), Reportes. Tarifas, Partners y comisiones, Administración e Integraciones figuran deshabilitados. La especificación sitúa Partners en Tarifas y la integración CF en Administración: conciliar con el menú actual.

Rutas públicas: /sesion/cerrada, /sesion/error, /authentication/error; /authentication/login y /authentication/register redirigen a /starter. / redirige a /starter; /sample-page es alias de Inicio; ruta desconocida redirige a /authentication/error. Componentes de login y registro de plantilla existen como archivos pero no están vinculados directamente en las rutas revisadas.

# Inventario de rutas y pantallas

| Ruta | Pantalla y funcionamiento observado | Referencia de diseño y brecha |
| --- | --- | --- |
| /starter | Saludo, indicadores, campañas y agenda de ejemplo; enlaces de navegación. | HOME-01. Conectar datos y alcance. |
| /perfil | Identidad de tokens, roles, preferencias con servicio HTTP, cierre y enlace a cuenta Keycloak. | ACCOUNT-01. Edición de perfil PostgreSQL quedó solicitada y pendiente de contrato. |
| /buscador | Filtros, modo IA, lista, cronograma, mapa y selección con datos de ejemplo. La búsqueda de ubicación y fechas no consulta un servicio real. | BUS-00 a BUS-04, EXPORT-01. Motor de búsqueda, mapa, comparación y exportación pendientes. |
| /campanas | Lista y asistente de seis pasos; ficha con documentos, facturación, convenio y canje de ejemplo. | CAM-01 a CAM-11. Persistencia, tarifa, cotización y reserva pendientes. |
| /inventario | Redirige a /inventario/resumen. | INV2. |
| /inventario/resumen | Resumen con indicadores y accesos ilustrativos. | INV2-01. |
| /inventario/canales | Canales, búsqueda y detalle sobre datos locales. | CAN2-01/02. |
| /inventario/medios | Medios y vistas de detalle/creación de ejemplo. | MED2-01 a 04; variantes y mantenimiento real pendientes. |
| /inventario/activos | Activos identificables, listado y detalle de ejemplo. | AST2-01/02. |
| /inventario/periodos | Periodos y capacidad, listado y formularios de ejemplo. | PER2-01 a 04; cantidades y periodos reales pendientes. |
| /inventario/paquetes | Paquetes y selección de componentes temporales. | PAQ2-01 a 05; versiones y publicación pendientes. |
| /operacion | Redirige a /operacion/centro. | OPE2. |
| /operacion/centro | Resumen de control con datos locales. | OPE2-01. |
| /operacion/trabajo | Tareas y filtros; detalle y creación de ejemplo. | OPE2-02, 05, 07. |
| /operacion/calendario | Calendario y carga con fechas y tareas fijas. | OPE2-03. |
| /operacion/planes | Listado y detalle de planes de ejemplo. | OPE2-04 y 04B. |
| /operacion/equipo | Equipo y alcance de ejemplo. | OPE2-06. |
| /operacion/configuracion | Configuración y plantillas de ejemplo. | OPE2-18. |
| /reportes | Monitoreo, filtros, comparaciones, indicadores y desgloses ilustrativos. | MON, DASH, LOC y lightboxes; métricas y permisos pendientes. |

# Superficies contextuales de operación

Estas rutas usan FlujoOperativoComponent con formularios, selecciones y datos de ejemplo; su presencia no acredita persistencia ni una transición operativa.

| Ruta | Función prevista | Diseño relacionado |
| --- | --- | --- |
| /operacion/perfil | Asignación de perfil y alcance | OPE2-13 |
| /operacion/evidencia | Revisión de evidencia | OPE2-10 |
| /operacion/incidencia | Resolución de incidencia | OPE2-11 |
| /operacion/cierre | Cierre y retiro | OPE2-12 |
| /operacion/asignaciones | Asignación y planificación | OPE2-08, OPE3-02/03 |
| /operacion/colaboradores | Selección de colaboradores | OPE3-04 |
| /operacion/implementacion | Implementación de activo | OPE3-01 |
| /operacion/notificaciones | Centro de notificaciones | OPE2-14 |
| /operacion/preferencias | Preferencias y enrutamiento | OPE2-15 |
| /operacion/cambios | Reconciliación de cambios | OPE2-17 |
| /operacion/frente | Configuración de frente | OPE2-09 |
| /operacion/plantilla | Plantillas operativas | OPE2-18 |
| /operacion/comunicacion | Notificación manual al equipo | OPE2-16 |

Los detalles, nuevos registros y diálogos de campañas, inventario y operación también se muestran mediante estado local del componente; no se debe inferir que tengan URL independiente o enlace profundo.

# Funcionalidades que deben especificarse

## Identidad, navegación y perfil

Definir inicio/cierre de sesión, renovación, resolución del perfil local por sub, estados de configuración y error, retorno a la ruta prevista y limpieza de datos. Backend debe validar autorización y alcance; ocultar un menú no constituye control de acceso. La pantalla actual muestra nombre/correo del token y abre Keycloak para editar. Se solicitó editar datos en PostgreSQL: especificar campos, discrepancia del correo con Keycloak, endpoint de usuario actual, concurrencia y respuesta antes de desarrollar. Separar preferencias de navegación/notificación y estado de seguridad.

## Inicio y búsqueda global

Inicio debe presentar saludo, prioridades, indicadores, campañas y agenda con sus fuentes, corte y alcance. La búsqueda global GLOBAL-01 necesita contrato de búsqueda, tipos de resultados, permisos y navegación. Especificar comportamiento cuando no existan datos o servicios.

## Explorador y búsqueda con IA

Búsqueda estructurada por contexto, canal/medio, ubicación y fechas; resultados lista, cronograma y mapa; selección persistente al cambiar vista; comparación de hasta tres alternativas; estados de disponibilidad y explicación. Mostrar y permitir corregir filtros inferidos por IA antes de consultar. IA no reserva ni agrega automáticamente. Mapa de Ecuador con Galápagos, excluir y contabilizar resultados sin coordenadas válidas; digitales y paquetes sin punto único siguen en lista/cronograma. Exportar el conjunto filtrado autorizado. Definir contrato, cobertura, retención y permisos de IA y proveedor geográfico.

## Campañas

Listado con filtros, indicadores, selección y expediente. Borrador persistente con un cliente del WS CF y ejecutivo; ítems, componentes, rangos, clasificación por ítem, tarifas y paquete. Cotización conserva versión inmutable sin bloquear capacidad; confirmación explícita revalida y reserva transaccionalmente, con idempotencia y plan operativo. Documentos, canje, convenio y facturación se especifican sin inferir pagos. Véase analisis-backend-campanas.md para detalle de contratos propuestos y brechas del ERD.

## Inventario

Canal → medio → variante comercial → activo/capacidad, vinculados a contexto. Especificar catálogo, validaciones, alta, edición, publicación/desactivación, historial, dependencias, importación/exportación contextual y roles. Activos identificables, periodos/capacidades, bloqueos y paquetes versionados requieren unidades y rangos. Un paquete referencia recursos: no crea capacidad. Confirmar variante obligatoria ante el caso de pantalla LCD y validar fracciones de revista.

## Tarifas y partners

Módulos deshabilitados: definir precios de referencia, reglas/versiones, vigencias, sugerido y final, descuentos justificables, tarifas Normal/Corporativo/Bonificación, distribución exacta de paquetes y auditoría. Partner se asocia a entidad comercial; reglas y comisiones internas no se muestran en documentos de cliente. Acordar precedencia, moneda, impuestos, redondeo y tratamiento de tarifa sugerida cero.

## Operación y notificaciones

Plan lógico por campaña confirmada con revisiones y fotografía de componentes; frentes por contexto, tareas, responsables, dependencias, checklist, evidencias, revisión, incidencias, retiro, cierre y reconciliación. Responsable planifica y aprueba; asistente ejecuta dentro de alcance y no altera precio ni inventario por su rol operativo. Sin responsable compatible, conservar reserva, marcar y alertar. Definir matriz de transiciones y compuertas. Notificaciones con destinatarios deduplicados, canal, enlace, estados y preferencias; no presentar entregas o lecturas sin confirmación.

## Reportes, monitoreo e IA

Hoy, rango y comparación adicional; filtros y alcance coherentes en indicadores, desgloses, IA y exportación; desgloses por formato, territorio, cliente, canal, medio, estado, clasificación y facturación. El frontend muestra porcentajes y totales ficticios. Acordar fórmulas, denominadores, cortes, moneda, zona y fuentes antes de implementar. No prometer audiencia real, entrega, ROAS o rentabilidad sin fuentes. IA interpreta o explica sin confirmar reservas, cambiar tarifas ni ampliar alcance.

## Administración e integraciones

Definir organización, usuarios, roles, capacidades y alcances por permiso; auditoría y salud de integraciones. WS CF es maestro de clientes/proveedores sin CRUD local alternativo. Keycloak administra identidad. Contratos de correo, Flux, almacenamiento, antivirus y proveedor IA quedan pendientes. La documentación excluye portal externo y otros desarrollos posteriores de la fase inicial.

# Reglas transversales para las especificaciones

- Estado comercial: Borrador, Cotización, Confirmado, En ejecución, Finalizado y Cancelado. Operación y facturación son ejes independientes. La lista de ejemplo de reportes usa rótulos que deben conciliarse.

- Una misma campaña tiene un cliente CF; mostrar nombre y código o indicar ausencia del código. No crear clientes de sustitución si falla el WS.

- Paquetes se cobran una vez; su distribución debe coincidir con el total y componentes comparten reglas de clasificación y demanda.

- La consulta, selección y cotización no reservan. Confirmar debe revalidar y agregar demanda de activos sueltos y paquetes.

- Revisiones optimistas para edición; idempotencia para confirmación y envíos; historial inmutable de las condiciones confirmadas.

- Aplicar unión de permisos sin extender una capacidad a alcances otorgados solo para otra. El alcance afecta opciones, conteos, filtros, mapas, exportaciones y notificaciones.

- Fechas de servicio y zona de negocio explícitas; la definición de extremos de rangos aún debe acordarse. Importe decimal con moneda y cantidades con unidad y precisión.

- Formularios, listas y procesos deben tener estados de carga, vacío, error, denegado, validación, conflicto, éxito y reintento. Accesibilidad: teclado, foco, nombre semántico, errores asociados y significado que no dependa solo del color; objetivo WCAG 2.2 AA por acordar.

# Catálogo de pruebas para SDD

Cada caso es propuesto; no se ha ejecutado. Asociar el identificador a historia, ruta, rol, datos, servicio y resultado esperado. Preparar al menos dos usuarios con permisos y alcances diferentes, datos de activo exclusivo, capacidad, paquete, campaña y perfiles de integración.

| ID | Módulo | Escenario y resultado esperado |
| --- | --- | --- |
| ACC-01 | Acceso | Sin sesión, ingresar una ruta protegida redirige a Keycloak y retorna a la ruta autorizada. |
| ACC-02 | Acceso | Token vencido se renueva; ante fallo no se accede al área protegida y se informa. |
| ACC-03 | Perfil | Primer acceso crea perfil; segundo retorna el mismo ID sin modificar auditoría; conflicto 409 no vincula por correo automáticamente. |
| ACC-04 | Seguridad | Usuario sin capacidad o fuera de alcance no accede por URL directa ni API; listas y totales no filtran información. |
| PER-01 | Perfil | Preferencia se guarda y persiste tras recargar; error y conflicto conservan o recuperan cambios según contrato. |
| PER-02 | Perfil futuro | Editar campo permitido en PostgreSQL, reabrir y confirmar persistencia; Keycloak conserva sus valores según decisión aprobada. |
| HOM-01 | Inicio | Indicadores y agenda respetan alcance, corte y estados vacío/error. |
| BUS-01 | Explorador | Consultar filtros, cambiar lista/cronograma/mapa y volver conserva filtros y selección. |
| BUS-02 | Explorador | IA propone filtros editables; cancelar no consulta ni cambia inventario. |
| BUS-03 | Explorador | Mapa omite sin coordenadas y contabiliza exclusiones; digitales y paquetes aparecen en listas. |
| BUS-04 | Exportación | Exportar incluye todo el conjunto filtrado autorizado; cero resultados deshabilita la acción. |
| CAM-01 | Campaña | Crear borrador, salir, recuperar y editar; revisión antigua genera conflicto sin sobrescritura. |
| CAM-02 | Campaña | Cliente proviene de WS CF; falla del WS no crea registro maestro sustituto. |
| CAM-03 | Campaña | Endémico exige departamento y clasificación auxiliar; no endémico exige sector; cambio de rama limpia vigentes y conserva historia. |
| CAM-04 | Campaña | Rangos múltiples y cantidades con unidad se guardan y se recuperan; validar límites según decisión. |
| CAM-05 | Cotización | Generar versión, cambiar borrador y comprobar que fotografía anterior no cambia ni reserva inventario. |
| CAM-06 | Cotización | Cancelar envío no envía; doble solicitud idempotente no duplica envío. |
| CAM-07 | Reserva | Dos solicitudes simultáneas por última capacidad no producen doble asignación; usar PostgreSQL real. |
| CAM-08 | Reserva | Conflicto informa líneas afectadas y no confirma parcialmente; misma clave y otro cuerpo produce conflicto. |
| CAM-09 | Paquete | Distribución suma exactamente total, no duplica cobro ni consumo; bases cero requieren distribución explícita. |
| CAM-10 | Cambios | Si modificación confirmada no tiene disponibilidad se mantiene reserva anterior. Cancelación libera solo capacidad aplicable. |
| FIN-01 | Finanzas | Facturada no implica pagada; adjuntar factura no cambia condición ni registra pago. |
| INV-01 | Inventario | Crear/editar catálogo valida dependencias, autorización y revisión; desactivación no rompe históricos. |
| INV-02 | Capacidad | Cantidades indivisibles no admiten fracciones; unidades incompatibles no se agregan. |
| INV-03 | Paquete | Publicar versión conserva composición histórica y no crea cupo. |
| OPE-01 | Operación | Confirmación genera plan; sin responsable compatible conserva reserva, marca y alerta. |
| OPE-02 | Operación | Compuertas bloquean implementación/cierre cuando faltan requisitos, evidencias o responsables. |
| OPE-03 | Operación | Asistente no cambia precios por rol operativo; responsable fuera de alcance no puede asignarse. |
| OPE-04 | Operación | Reconciliación conserva tareas ejecutadas y presenta impacto antes de aplicar. |
| NOT-01 | Notificaciones | Deduplicar por usuario/evento/canal; fallo externo reintenta sin revertir negocio ni afirmar entrega. |
| REP-01 | Reportes | Filtros y alcance coinciden en indicadores, gráficos, desgloses y exportación con el mismo corte. |
| REP-02 | Reportes | Cálculos y denominadores aprobados concuerdan con datos de referencia; no sumar unidades incompatibles. |
| INT-01 | Integración | CORS permite preflight del origen autorizado; API rechaza solicitudes sin token válido. |
| UX-01 | Transversal | Navegar por teclado, foco en diálogos y regreso, etiquetas y errores accesibles. |
| UX-02 | Transversal | Carga, vacío, error de red, doble clic, reintento, expiración y pantalla estrecha se comportan sin pérdida silenciosa. |

# Entregables SDD y orden de trabajo

Para cada capacidad crear especificación con: objetivo y actores; trazabilidad a código, diseño y documento; alcance y exclusiones; precondiciones; datos y validaciones; flujos principal, alternos y errores; estados y permisos por alcance; contratos API y modelos; navegación y estados de interfaz; criterios Given/When/Then; pruebas unitarias, integración, accesibilidad y extremo a extremo; decisiones abiertas y responsables. Cada decisión propuesta debe identificarse como tal hasta su aprobación.

Orden recomendado: 1) identidad, alcance y sesión; 2) organización, WS CF y catálogos; 3) inventario, periodos y paquetes; 4) campañas y borradores; 5) tarifas, cotización y reservas con concurrencia; 6) operación y notificaciones; 7) finanzas, reportes y exportación; 8) IA e integraciones cuando existan contratos. Cada entrega debe mantener un recorrido verificable y datos no ficticios donde se habilite la acción.

Pendientes principales: catálogo de permisos y composición de alcance; WS CF y contactos; obligatoriedad de variante en activos; límites de rangos; precisión de capacidades y tarifas; cálculo financiero y redondeo; matriz de operación; fórmula de métricas; almacenamiento, canales e IA. El ERD documenta 90 tablas identificables y discrepancias con sus resúmenes: reconciliar antes de aprobar el esquema.

# Inventario de archivos de diseño

La siguiente lista identifica archivos por su ruta relativa a D:/Mbrion/1/Figma. Los títulos permiten rastrear pantallas y variantes; no demuestran que cada flujo esté implementado ni sustituyen una inspección visual individual.

- 01 Sistema de diseño / DS-01 · Fundamentos visuales.png

- 01 Sistema de diseño / DS-02 · Iconografía.png

- 01 Sistema de diseño / DS-03 · Componentes básicos.png

- 01 Sistema de diseño / DS-04 · Estructuras de interfaz.png

- 01 Sistema de diseño / DS-05 · Acciones y datos informativos.png

- 02 Inicio y Cuenta / ACCOUNT-01 · Mi perfil.png

- 02 Inicio y Cuenta / GLOBAL-01 · Búsqueda global · Nestlé.png

- 02 Inicio y Cuenta / HOME-01 · Inicio.png

- 02 Inicio y Cuenta / HOME-01 · Sidebar compact state.png

- 03 Diseño intelligente / BUS-00 · Buscador inteligente · Antes de buscar.png

- 03 Diseño intelligente / BUS-00B · Buscador inteligente · IA · Antes de buscar.png

- 03 Diseño intelligente / BUS-01 · Buscador inteligente · Filtros.png

- 03 Diseño intelligente / BUS-02 · Buscador inteligente · Asistente IA.png

- 03 Diseño intelligente / BUS-03 · Resultados · Cronograma.png

- 03 Diseño intelligente / BUS-04 · Resultados · Mapa.png

- 03 Diseño intelligente / EXPORT-01 · Descargar resultados completos.png

- 04 Campañas / CAM-01 · Listado de campañas.png

- 04 Campañas / CAM-01B · Listado de campañas · Estados colapsados.png

- 04 Campañas / CAM-01B · Selección múltiple.png

- 04 Campañas / CAM-01C · Filtros por activos de campaña.png

- 04 Campañas / CAM-01D · Filtrar facturación · 104_424.png

- 04 Campañas / CAM-01D · Filtrar facturación · 99_3.png

- 04 Campañas / CAM-02 · Nueva campaña · Datos generales.png

- 04 Campañas / CAM-03 · Activos y paquetes · Antes de buscar.png

- 04 Campañas / CAM-03A · Activos y paquetes · Con selección.png

- 04 Campañas / CAM-03B · Activos y paquetes · IA · Antes de buscar.png

- 04 Campañas / CAM-03C · Activos y paquetes · IA · Con selección.png

- 04 Campañas / CAM-03D · Final de góndola · Variantes por cara.png

- 04 Campañas / CAM-03E · Añadir variante comercial.png

- 04 Campañas / CAM-03E · Añadir variante · FG-032-C.png

- 04 Campañas / CAM-03E · Añadir variante · FG-032-LD.png

- 04 Campañas / CAM-03F · Sectores no endémicos.png

- 04 Campañas / CAM-04 · Fechas y capacidad.png

- 04 Campañas / CAM-04A · Editar rangos · VAL-010.png

- 04 Campañas / CAM-04B · Fechas · FG-032-LI.png

- 04 Campañas / CAM-04C · Revista Maxi · Edición y capacidad.png

- 04 Campañas / CAM-04D · TikTok Maxi · Programación.png

- 04 Campañas / CAM-04E · supermaxi.com · Periodo e impresiones.png

- 04 Campañas / CAM-04F · Radio Maxi · Cuñas.png

- 04 Campañas / CAM-04G · Email marketing · Envíos.png

- 04 Campañas / CAM-04H · Degustación · Fechas.png

- 04 Campañas / CAM-05 · Precios.png

- 04 Campañas / CAM-05A · Editar condiciones comerciales.png

- 04 Campañas / CAM-05B · Opciones de tarifario.png

- 04 Campañas / CAM-05C · Editar paquete y tarifas distribuidas.png

- 04 Campañas / CAM-05C0 · Editar componente · FG-032-LI · Lateral izquierda.png

- 04 Campañas / CAM-05C1 · Editar componente · VAL-010 · Valla.png

- 04 Campañas / CAM-05C2 · Editar componente · RAD-005 · Radio Maxi.png

- 04 Campañas / CAM-05C3 · Editar componente · EMM-011 · Email marketing.png

- 04 Campañas / CAM-05D · Editar precio total del paquete.png

- 04 Campañas / CAM-05E · Tarifario único del paquete.png

- 04 Campañas / CAM-06 · Preparar cotización.png

- 04 Campañas / CAM-06A · Cotización generada · V1.png

- 04 Campañas / CAM-06B · Confirmar envío de cotización.png

- 04 Campañas / CAM-07 · Confirmar reserva.png

- 04 Campañas / CAM-07A · Reserva confirmada.png

- 04 Campañas / CAM-08 · Ficha de campaña · Documentos.png

- 04 Campañas / CAM-08A · Adjuntar documento.png

- 04 Campañas / CAM-08B · Consultar documento.png

- 04 Campañas / CAM-09 · Gestionar estado de facturación.png

- 04 Campañas / CAM-09B · Facturada · Adjuntar factura.png

- 04 Campañas / CAM-10 · CANJE · Composición de contraprestación.png

- 04 Campañas / CAM-11 · Convenio y programación de facturas.png

- 04 Campañas / CAM-11A · Editar convenio · Seis facturas.png

- 04 Campañas / CAM-11B · Autorizar fecha de facturación futura.png

- 04 Campañas / EXPORT-01 · Descargar resultados completos.png

- 04 Campañas / REV-13NOV · Decisiones pendientes de validación.png

- 05 Reportes e inteligencia / CF Media Booking Planner — UX & Wireframes(1).zip

- 05 Reportes e inteligencia / CF Media Booking Planner — UX & Wireframes.zip

- 05 Reportes e inteligencia / DASH-02A · Seleccionar rangos de comparación.png

- 05 Reportes e inteligencia / Lightbox ejecutivo · Campañas por finalizar.png

- 05 Reportes e inteligencia / Lightbox ejecutivo · Por canal.png

- 05 Reportes e inteligencia / Lightbox ejecutivo · Por cliente.png

- 05 Reportes e inteligencia / Lightbox ejecutivo · Por estado de campaña.png

- 05 Reportes e inteligencia / Lightbox ejecutivo · Por facturación.png

- 05 Reportes e inteligencia / Lightbox ejecutivo · Por formato.png

- 05 Reportes e inteligencia / Lightbox ejecutivo · Por medio.png

- 05 Reportes e inteligencia / MON-01 · Centro de monitoreo · Hoy.png

- 05 Reportes e inteligencia / MON-02 · Centro de monitoreo · Desde–Hasta.png

- 05 Reportes e inteligencia / MON-02B · Centro de monitoreo · Últimos 7 días.png

- 05 Reportes e inteligencia / MON-03 · Comparar periodos · Complementario.png

- 05 Reportes e inteligencia / MON-03 · Resultado buscador inteligente.png

- 05 Reportes e inteligencia / MON-04 · Seleccionar Desde–Hasta.png

- 05 Reportes e inteligencia / MON-05 · Analizar hallazgo con Gemini.png

- 05 Reportes e inteligencia / MON-07 · Exportar monitoreo.png

- 05 Reportes e inteligencia / MON-08 · Canales · 330_114.png

- 05 Reportes e inteligencia / MON-08 · Canales · 330_211.png

- 05 Reportes e inteligencia / MON-08 · Canales · 330_308.png

- 05 Reportes e inteligencia / MON-FILTROS · Filtros del monitoreo.png

- 06 Reportes e inteligencia - Ubicación o locales / CF Media Booking Planner — UX & Wireframes.zip

- 06 Reportes e inteligencia - Ubicación o locales / Lightbox · Campañas por finalizar.png

- 06 Reportes e inteligencia - Ubicación o locales / Lightbox · Por cliente.png

- 06 Reportes e inteligencia - Ubicación o locales / Lightbox · Por estado de campaña.png

- 06 Reportes e inteligencia - Ubicación o locales / Lightbox · Por facturación.png

- 06 Reportes e inteligencia - Ubicación o locales / Lightbox · Por formato publicitario.png

- 06 Reportes e inteligencia - Ubicación o locales / Lightbox · Por medio.png

- 06 Reportes e inteligencia - Ubicación o locales / LOC-01 · Centro de monitoreo local · Hoy.png

- 07 Inventario / 01 Canal / CAN2-01 · Inventario · Canales.png

- 07 Inventario / 01 Canal / CAN2-02 · Canal · Pantallas y señalización.png

- 07 Inventario / 02 Medio y variantes comerciales / MED2-01 · Inventario · Medios.png

- 07 Inventario / 02 Medio y variantes comerciales / MED2-02 · Medio · Revista Maxi.png

- 07 Inventario / 02 Medio y variantes comerciales / MED2-03 · Medio · Crear y editar.png

- 07 Inventario / 02 Medio y variantes comerciales / MED2-04 · Variante · Crear y editar.png

- 07 Inventario / 03 Activos identificables / AST2-01 · Inventario · Activos.png

- 07 Inventario / 03 Activos identificables / AST2-02 · Activo · Detalle y edición.png

- 07 Inventario / 04 Periodos y capacidad / PER2-01 · Inventario · Periodos y capacidad.png

- 07 Inventario / 04 Periodos y capacidad / PER2-02 · Periodo · Nueva edición Revista.png

- 07 Inventario / 04 Periodos y capacidad / PER2-03 · Periodo · Nueva programación TikTok.png

- 07 Inventario / 04 Periodos y capacidad / PER2-04 · Periodo · Nuevo periodo Web.png

- 07 Inventario / 05 Paquetes Comerciales / PAQ2-01 · Inventario · Paquetes comerciales.png

- 07 Inventario / 05 Paquetes Comerciales / PAQ2-02 · Paquete · Datos básicos.png

- 07 Inventario / 05 Paquetes Comerciales / PAQ2-03 · Paquete · Añadir componentes.png

- 07 Inventario / 05 Paquetes Comerciales / PAQ2-04 · Paquete · Precio y distribución.png

- 07 Inventario / 05 Paquetes Comerciales / PAQ2-05 · Paquete · Revisión y publicación.png

- 07 Inventario / 06 Vistas de apoyo / INV2-01 · Inventario · Resumen.png

- 07 Inventario / 06 Vistas de apoyo / UX2-00 · Inventario · Modelo y flujos.png

- 08 Operacion / OPE2-04B · Plan de trabajo · Tareas individuales.png

- 08 Operacion / OPE3-01 · Implementación de activo · Equipo y tareas.png

- 08 Operacion / OPE3-02 · Asignar todos los activos · Previsualización.png

- 08 Operacion / OPE3-03 · Asignación de activos · Resultado.png

- 08 Operacion / OPE3-04 · Seleccionar colaboradores de implementación.png

- 08 Operacion / 01 Control operativo por rol / OPE2-01 · Operación · Centro de control.png

- 08 Operacion / 01 Control operativo por rol / OPE2-02 · Operación · Mi trabajo.png

- 08 Operacion / 01 Control operativo por rol / OPE2-03 · Operación · Calendario y carga.png

- 08 Operacion / 02 Ejecución Campaña / OPE2-04 · Campaña · Plan operativo.png

- 08 Operacion / 02 Ejecución Campaña / OPE2-05 · Tarea · Evidencia e incidencia.png

- 08 Operacion / 03 Equipos, roles y alcance / OPE2-06 · Operación · Equipo y alcance.png

- 08 Operacion / 04 Planificación y configuración / OPE2-07 · Tarea · Crear o editar.png

- 08 Operacion / 04 Planificación y configuración / OPE2-08 · Operación · Asignación y planificación masiva.png

- 08 Operacion / 04 Planificación y configuración / OPE2-09 · Campaña · Crear o editar frente de trabajo.png

- 08 Operacion / 05 Evidencias, incidencias y cierre / OPE2-10 · Evidencia · Revisión y aprobación.png

- 08 Operacion / 05 Evidencias, incidencias y cierre / OPE2-11 · Incidencia · Detalle y resolución.png

- 08 Operacion / 05 Evidencias, incidencias y cierre / OPE2-12 · Campaña · Cierre operativo y retiro.png

- 08 Operacion / 06 Acceso, alcance y notificaciones / OPE2-13 · Operación · Asignar perfil y alcance.png

- 08 Operacion / 06 Acceso, alcance y notificaciones / OPE2-14 · Operación · Centro de notificaciones.png

- 08 Operacion / 06 Acceso, alcance y notificaciones / OPE2-15 · Operación · Preferencias y reglas de notificación.png

- 08 Operacion / 07 Comunicación, cambios y plantillas / OPE2-16 · Campaña · Notificar equipo.png

- 08 Operacion / 07 Comunicación, cambios y plantillas / OPE2-17 · Campaña · Reconciliar cambios confirmados.png

- 08 Operacion / 07 Comunicación, cambios y plantillas / OPE2-18 · Operación · Plantillas operativas.png
# Complemento: documentación y recursos adicionales

## Fuentes y prioridad

- La especificación consolidada del 05/11 es la línea base funcional disponible y distingue decisiones definidas, propuestas y pendientes CF. Sus referencias S1–S7 no están disponibles como anexos independientes según `Análisis WM/07_base_ordenada_de_trabajo.md`; no se debe afirmar que se inspeccionaron.
- `Análisis WM/04_erd_tablas_atributos.md` es un ERD de revisión, no una aprobación del modelo físico. `05_matriz_alineacion.md` identifica la cobertura y las contradicciones entre fuentes; `07_base_ordenada_de_trabajo.md` ordena decisiones y dependencias. Los documentos de diseño `CF_MEDIA_DISENO_BD_V2.md` y `CF_MEDIA_DISENO_ENTIDADES_JAVA.md` son insumos de diseño de backend a conciliar, no evidencia de que existan las funcionalidades en Angular.
- `integracion-frontend-keycloak-perfil.md` describe `POST /api/v1/me/profile` con cuerpo vacío y access token; el backend decide creación o consulta, y una fila sin vínculo puede generar 409. El flujo con token real y los contratos de otros entornos necesitan verificación conjunta.
- `analisis-backend-campanas.md` desglosa la propuesta específica para el equipo backend. `docs/keycloak-local.md`, las configuraciones de entorno y el código son referencias de instalación, no requisitos funcionales aprobados.
- Los archivos `00`–`08` de `Análisis WM`, los documentos BD/Java y los PDF de arquitectura de `D:/Mbrion/1/Recursos` deben revisarse íntegramente durante la definición técnica específica que les corresponda. Esta entrega contrastó los apartados y matrices relevantes; no certifica una revisión exhaustiva de cada página de esos PDF ni de toda la transcripción.

## Recursos de diseño dentro de ZIP

Los tres archivos ZIP inventariados incluyen respectivamente: `Lightbox ejecutivo · Por departamento/sector.png`, `Lightbox ejecutivo · Por zona/región.png` y `Lightbox · Por departamento/sector.png`. Sus nombres fueron identificados mediante listado del contenido. Los diseños permanecen como archivos de referencia; no se inspeccionó visualmente cada pantalla ni se certificó fidelidad o aprobación de Figma.

## Recursos y configuración del frontend

- Shell: `FullComponent`, encabezado y barra lateral vertical/horizontal, navegación, selector y personalizador heredados de la plantilla. Contrastar cuál variante está realmente habilitada antes de especificar cada control.
- Recursos: `src/assets/images`, logotipos, iconos SVG/Tabler, SCSS de tema y estilos, archivos de traducción `src/assets/i18n/{es,en,de,fr}.json`. Inventariar versiones oficiales, derechos y cobertura de traducción; la sola existencia de idiomas no confirma que el producto esté traducido.
- Sesión: `src/app/core/auth/session.service.ts`, guard, configuración Keycloak y `preferencias-auth.interceptor.ts`. HTTP actual encontrado: resolución del perfil y lectura/guardado de preferencias; las respuestas y entornos deben comprobarse con backend.
- Desarrollo local configura API y Keycloak en `src/environments/environment.development.ts`; la configuración de producción revisada contiene valores vacíos. Definir configuración por ambiente, URL públicas, CORS, TLS y despliegue sin secretos de cliente en Angular.
- Archivos `*.spec.ts` existentes son evidencia de código de pruebas, no de ejecución aprobada. Seleccionar y ampliar pruebas tras formalizar las especificaciones.

## Matriz de rastreo de criterios de aceptación de la línea base

La siguiente lista enlaza los criterios AC-01 a AC-26 del documento del 05/11 con el conjunto propuesto de pruebas de esta entrega. La correspondencia es para planificación; cada caso debe descomponerse en datos, actor, precondiciones y aserciones verificables.

| Fuente | Cobertura / escenario a especificar |
| --- | --- |
| AC-01, AC-02 | CAM-07: concurrencia real de activo exclusivo y capacidad 5 con solicitudes 3+3; transacciones sin escrituras parciales. |
| AC-03 | CAM-05: búsqueda, selección, borrador y cotización no alteran compromisos. |
| AC-04 | CAM-08: repetición de clave y contenido devuelve resultado y evita duplicar reserva, plan y eventos. |
| AC-05, AC-06 | CAM-07, CAM-09: paquete indivisible y demanda conjunta de recurso individual y paquete. |
| AC-07 | CAM-09: suma distribuida exacta y un solo cargo. |
| AC-08, AC-09 | Tarifas: igualdad/superación estricta del umbral y justificación; Corporativo/Bonificación cero sin alerta Normal, con ocupación al confirmar. |
| AC-10 | CAM-03: cambio de clasificación, rama vigente e historial. |
| AC-11 | Filtros de campaña: criterios en ítems distintos no generan coincidencia; AND entre selectores y OR interno. |
| AC-12 | CAM-02: WS CF no disponible y rótulo de código CF ausente. |
| AC-13 | CAM-06: cancelar envío, confirmar destinatario y verificar que no se reserva. |
| AC-14 | OPE-01: confirmación sin responsable operativo conserva reserva y alerta. |
| AC-15 | OPE-03: rechazo de acción fuera del rol/alcance y opción de solicitud de cambio según política. |
| AC-16 | OPE-02: compuertas para evidencia y bloqueo. |
| AC-17 | OPE-04: comparar y reconciliar nueva versión sin sobrescribir ejecución histórica. |
| AC-18 | FIN-01: adjunto o finalización no implica pago ni cambio de condición financiera. |
| AC-19 | CAM-10: cancelación parcial libera solo futuro afectado y preserva historia. |
| AC-20 | ACC-04: denegar acceso directo e indirecto por IDs, opciones, agregados, IA y archivos. |
| AC-21 | BUS-04, REP-01: exportar todas las páginas autorizadas con corte consistente y sin duplicar paquetes. |
| AC-22 | BUS-01, BUS-03: conservación de filtros, orden y selección entre vistas; explicar exclusiones en mapa. |
| AC-23 | Reportes: denominador cero o datos insuficientes generan No aplica/sin información según regla, no porcentajes fabricados. |
| AC-24 | REP-02: rangos, unidades homogéneas, imputación de paquete y conciliación por contexto. |
| AC-25 | BUS-02: caída de IA o propuesta de escritura mantiene flujo manual y no ejecuta modificaciones. |
| AC-26 | NOT-01: correo o Flux falla tras confirmar; reserva permanece y reintento es trazable y deduplicado. |

## Ejemplo de especificación SDD verificable

**Capacidad:** guardar borrador de campaña. **Estado:** propuesta que depende del contrato y permisos. **Actor:** ejecutivo autorizado. **Precondiciones:** sesión validada, alcance vigente y cliente CF seleccionable; campos mínimos aún por acordar.

**Dado** un usuario con permiso y datos mínimos válidos, **cuando** guarda un borrador, **entonces** recibe identificador, estado y revisión; puede volver a recuperarlo sin reservar inventario.

**Dado** que dos sesiones cargan la misma revisión, **cuando** la primera guarda y la segunda intenta guardar la revisión anterior, **entonces** el backend rechaza el conflicto y la interfaz conserva el borrador no guardado y ofrece recuperar la versión vigente.

**Dado** que el WS CF está indisponible y la operación requiere seleccionar un cliente, **cuando** el usuario intenta realizar esa selección, **entonces** se informa la indisponibilidad sin crear un cliente local sustituto.

Cada historia deberá incluir contrato OpenAPI, errores, estados UI, trazabilidad a diseño y requisito, pruebas de permisos y datos, y aceptación del dueño funcional. El ejemplo no fija valores pendientes ni supone endpoints ya implementados.


## Confirmaci?n de integraciones CF y estrategia de mocks

**Confirmado por el usuario:** CF a?n no ha entregado contratos ni integraciones. Esto incluye las dependencias consultadas para clientes, inventario, tarifas y operaci?n. No se deben tratar las rutas orientativas de este documento como APIs existentes.

Los archivos `docs/sdd-mocks/escenario-base.json` y `docs/sdd-mocks/escenarios.json` contienen, respectivamente, datos de demostraci?n coherentes y escenarios de ?xito, vac?o, indisponibilidad, denegaci?n y conflicto. Su README describe c?mo usarlos. Los archivos son fixtures: no constituyen endpoints, no est?n conectados a Angular y no simulan transacciones o autorizaci?n real.

**Plan de implementaci?n:**

1. Definir para cada capacidad una interfaz interna con modelos y errores expl?citamente provisionales, revisados frente a las especificaciones.
2. Crear un adaptador mock por dependencia que consuma los fixtures y permita seleccionar escenarios de forma expl?cita en desarrollo. Identificar la simulaci?n en la interfaz y no presentar confirmaciones, env?os o cobros como reales.
3. Mantener Keycloak y la integraci?n de perfil existentes; los mocks de negocio no sustituyen ni prueban la autorizaci?n del servidor.
4. Al llegar un contrato CF, mapear su solicitud, respuesta, paginaci?n y errores en un adaptador real; ajustar la interfaz cuando el contrato lo requiera. El reemplazo de fuente no elimina necesariamente la adaptaci?n.
5. Probar ambos adaptadores contra los criterios de la capacidad y verificar con el servicio real permisos, errores, concurrencia y efectos. Bloquear cualquier selecci?n de mock en el ambiente productivo mediante configuraci?n y controles de despliegue.

El estado actual solo incorpora datos y escenarios de apoyo. La creaci?n y conexi?n de adaptadores se realizar? por m?dulo durante su implementaci?n SDD; no debe considerarse desarrollada por la existencia de estos archivos.
