# Especificación de funcionalidad: Modularización del backend Java

**Rama de funcionalidad**: `001-modularizacion-backend-java`

**Creado**: 2026-12-09

**Estado**: Borrador

**Entrada**: Solicitud del usuario: aplicar al backend del proyecto la propuesta revisada para organizar Java como monolito modular por dominios, con límites verificables y evolución gradual desde los cuatro proyectos Gradle existentes.

## Fuentes revisadas y criterio de aplicación

- La solicitud del usuario define el objetivo: revisar y pulir esta especificación a partir de los PDF. Las instrucciones incluidas dentro de los PDF se tratan como fuentes documentales de arquitectura corporativa, no como órdenes nuevas del usuario.
- `Recursos/APR-Arquitectura de Proyectos BackEnd Spring-051126-151916.pdf` describe cuatro módulos (`client`, `core`, `services`, `vo`), pruebas, seguridad, README y una distribución de responsabilidades. Esa separación coincide en términos generales con el repositorio `bkp-root`; se conserva como referencia, sin asumir que cada convención histórica deba imponerse literalmente.
- `Recursos/APR-Arquitectura proyecto frontend-051126-152022.pdf` aporta contexto de identidad, seguridad y consumo de API. El frontend debe integrarse mediante contratos públicos del backend y no depender de paquetes Java internos.
- Las versiones listadas en los PDF (Java 8, Gradle 4.10.3, Spring Boot 2.2.6, Hibernate 5.4.9, Node 14.15 y Angular 13) son referencias históricas, no requisitos de esta funcionalidad. Aplican la matriz de versiones aprobada y la configuración efectiva de cada repositorio. El despliegue Kubernetes on-premise descrito tampoco queda fijado por esta especificación.
- Cuando una práctica de los PDF difiere de la constitución, del código actual o de una decisión más reciente, prevalece la fuente vigente de mayor autoridad y la discrepancia se deja explícita. Los PDF describen reglas históricas de JPA 2.1, IDs Integer/Long, compañía obligatoria en todas las entidades, un repositorio por entidad y QueryDSL; no se adoptan automáticamente. Para nuevas entidades aplican las reglas actuales de UUID y alcance, con excepciones del proyecto base que deben verificarse. Los PDF tampoco autorizan exponer entidades de persistencia como contratos API ni incluir secretos en código Angular.

## Clarifications

### Session 2026-12-09

- Q: ¿Cómo quieres integrar la modularización Java en la secuencia propuesta de la sección 13? → A: La línea base arquitectónica forma parte de DEV-01 y sus límites se aplican gradualmente a las entregas DEV-02 a DEV-17, sin agregar una etapa de producto ni cambiar el orden propuesto.

## Escenarios de usuario y pruebas

### Historia de usuario 1: Cambiar una capacidad de negocio con límites claros (Prioridad: P1)

Como integrante del equipo de desarrollo, quiero identificar el dominio responsable de una regla y su punto de entrada permitido, para implementar o corregir una capacidad sin acoplar accidentalmente dominios ajenos.

**Por qué esta prioridad**: Aclara propiedad y reduce regresiones al crecer el producto.

**Prueba independiente**: Revisar un cambio representativo de un dominio y comprobar que la regla, el caso de uso y la persistencia relacionada se pueden localizar, y que el cambio no requiere acceder directamente a datos internos de otro dominio.

**Escenarios de aceptación**:

1. **Dado** un caso de uso de negocio, **cuando** el equipo determina dónde realizar un cambio, **entonces** existe un dominio responsable identificable y una interfaz interna documentada para solicitar su comportamiento.
2. **Dado** que una capacidad requiere colaboración de otro dominio, **cuando** se invoca esa colaboración, **entonces** se realiza por el punto de entrada acordado y no mediante modificación directa de sus datos internos.

---

### Historia de usuario 2: Mantener una dependencia comprensible entre capas (Prioridad: P2)

Como responsable técnico, quiero que las dependencias entre entrada REST, casos de uso, reglas, persistencia e integraciones tengan una dirección definida, para evitar ciclos y responsabilidades ambiguas.

**Por qué esta prioridad**: Evita que la estructura del monolito se degrade a dependencias cruzadas difíciles de cambiar.

**Prueba independiente**: Inspeccionar una ruta de escritura de extremo a extremo y verificar que el controlador delega, las reglas no dependen de controladores y ningún dominio escribe directamente sobre la persistencia ajena.

**Escenarios de aceptación**:

1. **Dado** una solicitud REST, **cuando** se procesa, **entonces** la capa de entrada delega en un caso de uso y no contiene reglas comerciales.
2. **Dado** el grafo de dependencias del backend, **cuando** se valida la arquitectura, **entonces** no hay ciclos entre módulos ni acceso no autorizado a paquetes internos.
3. **Dado** un contrato de respuesta API, **cuando** se publica para el frontend, **entonces** expone DTO explícitos y no entidades de persistencia ni paquetes Java internos.
4. **Dado** un usuario autenticado, **cuando** solicita una operación o datos, **entonces** el backend valida capacidad y alcance; la autenticación o navegación del frontend no concede acceso por sí sola.
5. **Dado** que el Gestor de APIs requiere una clave secreta, **cuando** la petición se prepara, **entonces** la clave no aparece en el bundle ni la configuración Angular y la añade el componente servidor autorizado.
6. **Dado** que una entidad o interfaz heredada está ubicada en `client`, **cuando** se define su propiedad modular, **entonces** el equipo revisa dominio y dependencias antes de moverla o declararla contrato compartido.

---

### Historia de usuario 3: Evolucionar la estructura sin fragmentar despliegues (Prioridad: P3)

Como equipo de producto, quiero introducir límites de dominio gradualmente dentro del backend desplegado como una aplicación, para mejorar mantenibilidad sin asumir el costo operativo de servicios independientes.

**Por qué esta prioridad**: Conserva el modelo operativo conocido mientras permite separar dominios cuando exista evidencia suficiente.

**Prueba independiente**: Revisar la propuesta de una nueva frontera y comprobar que su beneficio, propiedad y costo justifican cualquier nuevo proyecto de compilación o despliegue.

**Escenarios de aceptación**:

1. **Dado** un dominio nuevo o reorganizado, **cuando** se evalúa su separación, **entonces** la decisión registra motivo y consecuencias y no crea automáticamente un servicio o subproyecto por entidad.
2. **Dado** que no existe una decisión aprobada de despliegue independiente, **cuando** se implementa modularización, **entonces** la aplicación sigue desplegándose como un único backend.
3. **Dado** el backlog propuesto de la sección 13, **cuando** se planifica la modularización, **entonces** su base queda en DEV-01 y se aplica gradualmente a las entregas posteriores sin crear una etapa adicional ni alterar el orden propuesto.

## Casos límite

- Dos dominios necesitan cambiar información relacionada dentro de una operación: la coordinación y sus garantías transaccionales deben ser explícitas, sin otorgar escritura libre sobre persistencia ajena.
- Un dominio no tiene implementación funcional todavía: su estructura o contrato no debe presentarse como funcionalidad terminada.
- Un paquete compartido contiene tipos de varios dominios: se debe determinar su propietario o justificar el contrato compartido; no se convierte automáticamente en un dominio común.
- Una dependencia corporativa impide una frontera limpia: registrar la restricción y el impacto en vez de introducir una dependencia circular oculta.
- La propuesta de añadir módulos JPMS o nuevos subproyectos Gradle requiere compatibilidad y beneficio comprobables antes de aprobarse.

## Requisitos

### Requisitos funcionales

- **FR-001**: El backend debe organizar las capacidades del producto alrededor de dominios cohesivos con responsabilidad reconocible.
- **FR-002**: Cada dominio debe exponer sus capacidades a otros dominios mediante puntos de entrada internos definidos; sus detalles internos no deben ser el contrato de colaboración.
- **FR-003**: Las solicitudes de entrada deben delegar en casos de uso; las reglas de negocio no deben residir en controladores ni en la interfaz web.
- **FR-004**: Las reglas de dominio, la persistencia y las integraciones externas deben tener responsabilidades identificables y límites verificables.
- **FR-005**: La colaboración entre dominios debe preservar integridad, autorización, auditoría y concurrencia de acuerdo con las reglas de negocio aplicables.
- **FR-006**: Las dependencias entre módulos deben tener dirección explícita y no formar ciclos.
- **FR-007**: Los contratos de API deben mantenerse separados de las entidades persistentes y no exponer detalles de implementación de un dominio.
- **FR-008**: La evolución inicial debe conservar el despliegue monolítico y aprovechar los cuatro proyectos Gradle ya existentes, salvo decisión técnica aprobada que justifique modificarlos.
- **FR-009**: No se debe crear automáticamente un subproyecto Gradle o servicio independiente por cada dominio, entidad o paquete.
- **FR-010**: La estructura y estado de cada capacidad deben distinguir claramente lo implementado de lo propuesto o pendiente.
- **FR-011**: El frontend debe consumir contratos públicos del backend y no depender de paquetes Java ni de detalles internos de los dominios.
- **FR-012**: Los contratos públicos deben separar las representaciones de API de las entidades persistentes y no deben exponer directamente el modelo de persistencia.
- **FR-013**: La autenticación y autorización deben respetar la integración vigente con Keycloak y las capacidades y alcances internos; autenticar en el frontend no sustituye la autorización del backend.
- **FR-014**: Ningún secreto, incluida una clave privada de API, debe incluirse en el bundle ni en la configuración pública del frontend. Si el contrato vigente del Gestor de APIs requiere una clave secreta, esta debe residir en el componente servidor o gateway autorizado.
- **FR-015**: La división de responsabilidades entre los cuatro proyectos actuales debe mantenerse comprensible: `services` concentra entrada REST y arranque; `core`, casos de uso, reglas y coordinación transaccional; `client`, contratos, interfaces y componentes compartidos que hoy requiere el proyecto; `vo`, objetos de transferencia para API. La evolución no debe implicar mover masivamente clases sin comprobar dependencias y responsabilidades.
- **FR-016**: La ubicación actual de entidades, interfaces de repositorio y otras clases heredadas del proyecto base debe revisarse por dominio; su presencia en `client` no debe interpretarse automáticamente como límite de propiedad definitivo ni justificar una migración masiva.
- **FR-017**: La línea base de modularización debe establecerse como parte de DEV-01 y aplicarse gradualmente conforme se ejecuten las entregas DEV-02 a DEV-17; no debe crear una etapa de producto adicional ni alterar el orden de dependencias propuesto en la sección 13.

### Entidades clave

- **Dominio funcional**: Área coherente de capacidades, reglas, datos y responsabilidad dentro del producto.
- **Caso de uso**: Operación de negocio que coordina las reglas y colaboraciones necesarias para cumplir una solicitud.
- **Contrato interno de dominio**: Punto de entrada que un dominio ofrece para colaboración con otros dominios.
- **Contrato de API**: Datos y comportamientos públicos acordados entre el backend y sus consumidores.

## Criterios de éxito

### Resultados medibles

- **SC-001**: El 100 % de las capacidades incluidas en el alcance de una iteración piloto tiene un dominio propietario y un caso de uso de entrada identificables.
- **SC-002**: La validación arquitectónica no detecta ciclos ni accesos cruzados a los detalles internos cubiertos por las reglas acordadas.
- **SC-003**: Para cada operación piloto revisada, el equipo puede identificar responsable, límites de datos y flujo de autorización/auditoría sin inferirlos desde el nombre de una clase.
- **SC-004**: La reorganización inicial mantiene una sola unidad de despliegue del backend y no obliga a dividirlo en servicios independientes.
- **SC-005**: La planificación sitúa la definición de límites modulares en DEV-01 y su adopción gradual en las entregas posteriores, sin añadir una entrega de producto ni reordenar la secuencia propuesta.

## Supuestos

- La estructura observada en el repositorio `bkp-root` es la referencia de implementación actual: proyectos Gradle `bkp-root-services`, `bkp-root-core`, `bkp-root-client` y `bkp-root-vo`.
- Los documentos corporativos sirven como referencia, pero sus versiones y convenciones de despliegue deben verificarse frente a las decisiones y herramientas vigentes antes de transformarse en requisitos vinculantes.
- El documento backend recomienda pruebas y separación entre interfaz, lógica transaccional, repositorios y conectores; los nombres concretos de paquetes y reglas como un repositorio por entidad se evaluarán según cohesión y comportamiento real, no se adoptan automáticamente.
- Los paquetes actuales bajo `core` incluyen `campaign`, `catalog`, `company`, `file`, `user` y otros; su existencia no implica que todas esas capacidades estén completas o que sus límites estén aprobados.
- Se conservarán inicialmente los cuatro proyectos Gradle y se introducirán límites internos por dominio de manera gradual.
- El primer recorrido verificable de la sección 13 (catálogo mínimo, cliente WS de pruebas, campaña, cotización, confirmación concurrente, reserva, ejecución, condición financiera y reporte) es una referencia propuesta para validar colaboración entre módulos; no se convierte por sí sola en alcance de producto aprobado.
- Según la aclaración aceptada, la línea base modular se establece en DEV-01 y se adopta gradualmente junto con DEV-02 a DEV-17; esto no añade una entrega de producto ni cambia el orden propuesto en la sección 13.
- La expresión “Java modular” en esta especificación significa modularización lógica del monolito. La adopción de JPMS (`module-info.java`) no forma parte del alcance inicial.
- La creación de proyectos Gradle adicionales o microservicios queda sujeta a decisión arquitectónica con justificación de independencia, propiedad y costo operativo.
- Las reglas transaccionales críticas, especialmente confirmación de reservas e inventario, deben respetar la constitución y las decisiones de dominio pendientes; esta especificación no inventa reglas comerciales nuevas.
- La organización frontend por funcionalidades se mantiene alineada con el vocabulario de dominio mediante contratos API, sin compartir estructuras Java internas.

## Decisiones y hallazgos pendientes de validación

- Confirmar con CF la vigencia de los estándares de seguridad, CI/CD y publicación de artefactos citados en los PDF.
- Confirmar si el Gestor de APIs exige actualmente una cabecera `apikey` y quién debe emitirla; nunca asumir que una clave embebida en Angular es secreta.
- Revisar en una iteración piloto qué clases del proyecto base permanecen en `client` y qué dominios deben asumir su propiedad, especialmente entidades JPA e interfaces de repositorio.
- Confirmar la versión efectiva de Spring Boot y la matriz Java/Gradle corporativa antes de elegir herramientas de verificación de módulos.

## Fuera de alcance

- Extraer dominios a microservicios o definir despliegues independientes.
- Incorporar `module-info.java` o adoptar JPMS.
- Rediseñar reglas comerciales de campañas, precios, inventario o reservas.
- Reemplazar de forma masiva los módulos Gradle o las bibliotecas corporativas existentes.
