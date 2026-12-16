# Modelo de límites y propiedad modular

**Alcance:** modelo conceptual de modularización; no constituye DDL, clases aprobadas ni migración.

## Elementos

| Elemento | Responsabilidad | Regla | Relación |
|---|---|---|---|
| Dominio funcional | Agrupa capacidades, reglas, datos y propietario | Cada regla tiene dominio identificable; mapa sujeto a validación | Expone capacidades por casos de uso |
| Caso de uso | Coordina operación y transacción | Regla crítica probada primero; REST no contiene regla comercial | Usa dominio y puertos |
| API interna | Punto soportado de colaboración | No expone repositorios ni entidades persistentes internas | Invocada entre dominios |
| Adaptador persistencia | Acceso a datos del dominio propietario | No escribir directamente en tablas ajenas | Implementa puertos |
| DTO/VO | Representa contrato de entrada/salida | No serializa entidades JPA ni relaciones lazy | Frontera pública |
| Integración externa | Adaptador Keycloak, WS CF, correo/Flux, archivos | Contrato y mock/real identificados | Invocada mediante puerto |
| Proyecto Gradle | Límite físico existente | Mantener cuatro inicialmente, sin ciclos | Puede alojar capacidades en transición |
| Capacidad DEV | Entrega funcional del backlog | Aplicar límites gradualmente sin reordenar | Trazada a S-series |

## Mapa provisional
Los grupos S proceden del ERD propuesto; son capacidades lógicas, no módulos físicos aprobados.

| Capacidad | S | DEV | Responsabilidad candidata |
|---|---:|---:|---|
| Identidad/autorización | S1 | DEV-02 | Capacidad y alcance |
| Organización/contextos/catálogos | S2 | DEV-03 | Contextos y catálogos |
| Medios/activos/capacidad | S3–S5 | DEV-04/05 | Inventario y disponibilidad |
| Precios/Partner | S6–S8 | DEV-06 | Reglas comerciales |
| Clientes CF/campañas/ítems | S9–S10 | DEV-07/08 | WS CF, selección sin reserva |
| Cotización/documentos/envío | S11 | DEV-09 | Versiones y entrega documental |
| Reserva/ocupación | S12 | DEV-10 | Confirmación atómica y concurrencia |
| Planes/tareas | S13 | DEV-11 | Plan idempotente |
| Ejecución/evidencia | S14 | DEV-12 | Checklist, incidente y cierre |
| Notificación/finanzas | S15 | DEV-13/14 | Reintento; estados independientes |
| Informes/exportación/IA | S16 | DEV-15/16 | Alcance antes de agregar; IA sujeta a aprobación |
| Aceptación transversal | S17 | DEV-17 | Esquema, seguridad, concurrencia y recuperación |

## Dependencias físicas observadas
```text
services -> core -> client -> vo
               \-> vo
```

- `services`: arranque, controladores REST; delega casos de uso.
- `core`: casos de uso, reglas y coordinación transaccional.
- `client`: contratos/interfaces compartidos actuales; auditar ownership. El nombre no implica contrato externo.
- `vo`: DTO/VO de API, sin dependencia de proyecto.
- Frontend separado, dependiente solo de API pública.

Entidades e interfaces heredadas en `client` y concretos en `core` requieren decisión por slice, sin traslado masivo.

## Persistencia y aprobación
- Sin campos, tablas o estados nuevos en esta funcionalidad.
- ERD/UUID es propuesta hasta revisar esquema real, discrepancias y estrategia de migraciones.
- Nuevas entidades siguen UUID, alcance, auditoría y baja lógica según constitución, con excepciones verificadas.
- Estados comercial, operativo y financiero son independientes.
