# CF Media Booking Planner — Diseño de base de datos y entidades Java (Spring Boot)

**Origen:** `CF_MEDIA_ESPECIFICACIONES_INICIO_DESARROLLO_2026-11-05.md` (v1.0, §3–§8, §11, §12, §14).
**Estado:** propuesta de diseño para revisión (ADR). No es esquema aprobado por CF; los puntos abiertos están en §14.
**Stack:** Java 21 LTS · Spring Boot 3.5.x · Maven · Hibernate 6 · PostgreSQL · Flyway · Keycloak (resource server).
**Paquete base:** `com.bkroot.backend` (el nombre `com.bk-root.backend` no es un paquete Java válido por el guion; se normaliza. Confirmar).

---

## 1. Resumen del análisis

### 1.1 Qué se construye
Núcleo Java **monolito modular** (no microservicios) con 12 módulos: `access`, `organization`, `inventory`, `pricing`, `commercial`, `reservation`, `document`, `operation`, `finance`, `notification`, `reporting`, `integration` (+ `audit` y `shared`). Java/PostgreSQL son la fuente de verdad; Python/Gemini nunca escriben ni confirman.

### 1.2 Hallazgos que condicionan el diseño (con referencia al documento)

| # | Hallazgo | Consecuencia de diseño |
|---|---|---|
| H1 | Catálogo **Canal → Medio → Variante → Activo/Capacidad**; el Canal es solo taxonomía (§4) | `Channel` no referencia contextos ni activos. El Medio define `inventoryModel` (ASSET / CAPACITY / HYBRID) |
| H2 | Medio comercial ≠ plataforma operativa; el contexto es **Local / Emplazamiento / Plataforma** con vigencia (§4) | Tabla base `org_context` + subtipos `org_location` y `org_platform`. Reputación solo en `org_location` |
| H3 | El activo cambia de contexto en el tiempo y se conservan movimientos | `inv_asset_context_validity` con rangos sin solape (EXCLUDE) |
| H4 | Un Paquete **no crea recursos ni cupo**; precio único; referencia/sugerida están en componentes (§5.3) | `inv_package_component` referencia recursos existentes; el precio vive en la versión del paquete |
| H5 | Cotización = **fotografía inmutable**; reserva consume solo al confirmar (§5.4, §6) | `com_campaign_version` + líneas inmutables (sin UPDATE). `res_*` es lo único que consume capacidad |
| H6 | Confirmación transaccional, idempotente, sin sobreventa, efectos externos post-commit (§6.1) | `sys_idempotency_key`, `sys_outbox_event`, `EXCLUDE USING gist`, bloqueo de capacidad ordenado |
| H7 | **Tres ejes de estado independientes** + banderas operativas + condición de facturación (§7.1) | Columnas/enum separados; ningún estado se deduce de otro |
| H8 | Clientes: **WS CF es el único maestro**; no hay CRUD local (§5.1) | Solo `com_cf_client_ref` (referencia + snapshot). Sin endpoints de escritura de clientes |
| H9 | Identidad solo Keycloak; roles combinables con alcance que **no debe ampliarse por la combinación** (§7.2) | El alcance cuelga de **cada concesión rol-usuario** (`acc_role_grant` → `acc_scope_grant`), no del usuario |
| H10 | Clasificación **por ítem y por componente**: Endémico (Departamento + Clasificación auxiliar) / No endémico (Sector) (§5.2) | Columnas en la línea con CHECK de exclusión mutua; historial en tabla inmutable |
| H11 | Dinero exacto, UTC, sin borrado físico, revisión optimista (§4.1) | `NUMERIC(19,4)` + `currency`, `timestamptz`, `@Version`, `status`/`active` en vez de DELETE |
| H12 | Rangos de fecha: **pendiente P-07** | Supuesto adoptado: inclusivos `[desde, hasta]` en negocio; en BD `daterange(desde, hasta, '[]')` canónico `[desde, hasta+1)` |
| H13 | Plan operativo único por campaña con revisiones; confirmar crea plan idempotente (§7.3, DEV-11) | `ops_plan` UNIQUE(campaign_id); `ops_plan_revision` inmutable |
| H14 | Facturación y pago independientes; adjuntar factura no cambia condición (§8, AC-18) | `fin_financial_reference` append-only; condición en campaña solo la cambia el comando financiero |
| H15 | Python/IA sin SQL libre; funciones autorizadas (§10.2) | No se modela acceso de IA a tablas; solo auditoría de interacción (`itg_ai_interaction`) |

### 1.3 Contradicciones / ambigüedades del documento detectadas
1. §4 exige "un plan lógico por campaña" pero §6.2 permite cambios por versión → resuelto: 1 `ops_plan` + N `ops_plan_revision`.
2. «Reserva consume capacidad solo confirmada» pero «retención técnica breve» durante confirmar → resuelto **sin tabla**: la retención es el bloqueo de fila/transacción (no es un bloqueo comercial).
3. Capacidad «por periodos» vs. consumo «por rango» → la capacidad es por periodo; la validación suma asignaciones **solapadas** (ver §8.3). Si CF necesita capacidad variable por día se añade un libro diario (ADR-04).
4. Dos lugares para distribuir el paquete (componentes del paquete y líneas de campaña) → resuelto: el **catálogo** guarda solo `referenceWeight`; la distribución monetaria se guarda en la **línea de versión** (snapshot).
5. El nombre "Finanzas" no es un rol de identidad (§7.2) → modelado como **capacidad** `FINANCIAL_REFERENCE_EDIT` asignable explícitamente.

---

## 2. Arquitectura de código

### 2.1 Estructura de paquetes (hexagonal por módulo)
```
com.bkroot.backend
├── shared
│   ├── domain        BaseEntity, AuditableEntity, Money, DateRange, Quantity, DomainException, Clock
│   ├── infrastructure  UuidV7Generator, JpaConfig, JsonConverters, CorrelationIdFilter
│   └── security      CurrentUser, ScopeResolver, SecurityConfig
├── access            domain | application | infrastructure | api
├── organization      domain | application | infrastructure | api
├── inventory         ...
├── pricing
├── commercial
├── reservation
├── document
├── operation
├── finance
├── notification
├── reporting
├── integration       (adaptadores Keycloak, WS CF, correo, Flux, almacenamiento, IA)
└── audit
```
Reglas (verificadas con **ArchUnit**):
- `api` → `application` → `domain`; `infrastructure` implementa puertos del dominio. `domain` no importa Spring Web ni JPA repositories.
- Un módulo **no** accede a repositorios/entidades de otro: usa su `application` (puerto/fachada) o referencia por `UUID` (sin `@ManyToOne` cross-módulo; solo FK en BD). Solo se permiten asociaciones JPA **dentro** del mismo agregado/módulo.
- Las entidades JPA **nunca** se exponen en la API: DTOs (`record`) + MapStruct (mitiga *mass assignment*, OWASP API3).

### 2.2 Convenciones de persistencia
| Tema | Decisión |
|---|---|
| PK | `UUID` v7 (ordenable en tiempo) generado en aplicación con `uuid-creator` (`UuidCreator.getTimeOrderedEpoch()`). Sin `GenerationType.AUTO` |
| Clave de negocio | Columna `code`/`sku`/`number` con `UNIQUE`, inmutable tras creación |
| Concurrencia optimista | `@Version long version` en toda entidad mutable (expuesto como `revision` en API; 409 si no coincide) |
| Auditoría técnica | `created_at`, `updated_at` (`timestamptz`, UTC), `created_by`, `updated_by` (`keycloak_subject`) vía Spring Data Auditing |
| Borrado | Sin `DELETE` sobre datos contractuales. `status`/`active` + revisión de dependencias. Tablas inmutables: trigger `BEFORE UPDATE OR DELETE → RAISE EXCEPTION` |
| Dinero | `NUMERIC(19,4)` + `currency CHAR(3)`; `Money` (`BigDecimal` + `Currency`), nunca `double`; redondeo `HALF_EVEN` a 2 decimales en el borde contractual (ADR-03) |
| Cantidad | `NUMERIC(18,4)`; `Quantity(value, unit)`; validación de unidad indivisible (scale 0) en dominio y CHECK |
| Fechas de servicio | `DATE` + zona de negocio `America/Guayaquil`; instantes `timestamptz` UTC |
| Vigencia | Dos columnas `valid_from DATE`, `valid_to DATE NULL` (inclusivo) + columna generada `valid_during daterange GENERATED ALWAYS AS (daterange(valid_from, valid_to, '[]')) STORED` para `EXCLUDE`/`&&`. JPA solo mapea las dos fechas |
| Enums | `@Enumerated(EnumType.STRING)` + `CHECK (col IN (...))` (no ordinales) |
| Datos semiestructurados | `jsonb` solo para parámetros de regla y snapshots; nunca para claves, estado ni importes consultables |
| Relaciones | `FetchType.LAZY` siempre; `equals/hashCode` por `id` (UUID asignado al construir); sin `CascadeType.REMOVE`; `@BatchSize`/`@EntityGraph` para N+1 |
| Naming | Tablas `modulo_entidad` en snake_case singular (`inv_asset`); FK `<ref>_id`; índices `ix_<tabla>_<cols>`; únicos `uq_`; checks `ck_`; exclusiones `ex_` |
| Extensiones PG | `btree_gist` (EXCLUDE con `=` y `&&`), `pgcrypto` no requerido |
| Migraciones | Flyway versionado (`V001__…`), sin `ddl-auto` distinto de `validate` |

### 2.3 Clases base

```java
package com.bkroot.backend.shared.domain;

@MappedSuperclass
public abstract class BaseEntity {

    @Id
    @Column(nullable = false, updatable = false)
    private UUID id = UuidCreator.getTimeOrderedEpoch();

    @Version
    @Column(nullable = false)
    private long version;

    public UUID getId() { return id; }
    public long getVersion() { return version; }

    @Override
    public final boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof BaseEntity other)) return false;
        return Hibernate.getClass(this) == Hibernate.getClass(other) && id.equals(other.id);
    }

    @Override
    public final int hashCode() { return Hibernate.getClass(this).hashCode(); }
}

@MappedSuperclass
@EntityListeners(AuditingEntityListener.class)
public abstract class AuditableEntity extends BaseEntity {
    @CreatedDate  @Column(nullable = false, updatable = false) private Instant createdAt;
    @LastModifiedDate @Column(nullable = false)                private Instant updatedAt;
    @CreatedBy    @Column(nullable = false, updatable = false) private String createdBy;
    @LastModifiedBy @Column(nullable = false)                  private String updatedBy;
}

/** Hecho histórico: sin UPDATE ni DELETE (Hibernate @Immutable + trigger en BD). */
@MappedSuperclass
@Immutable
public abstract class ImmutableRecord {
    @Id @Column(nullable = false, updatable = false) private UUID id = UuidCreator.getTimeOrderedEpoch();
    @Column(nullable = false, updatable = false) private Instant occurredAt;
    @Column(nullable = false, updatable = false) private String actor;
}
```

Value objects (`record`, con validación en constructor compacto):
```java
@Embeddable
public record Money(
        @Column(name = "amount", precision = 19, scale = 4) BigDecimal amount,
        @Column(name = "currency", length = 3) String currency) {
    public Money {
        Objects.requireNonNull(amount); Objects.requireNonNull(currency);
        if (amount.signum() < 0) throw new DomainException("MONEY_NEGATIVE");
    }
    public Money add(Money o) { requireSameCurrency(o); return new Money(amount.add(o.amount), currency); }
    private void requireSameCurrency(Money o) {
        if (!currency.equals(o.currency)) throw new DomainException("CURRENCY_MISMATCH");
    }
}

public record DateRange(LocalDate from, LocalDate to) {           // inclusivo [from, to]
    public DateRange { if (to != null && to.isBefore(from)) throw new DomainException("RANGE_INVALID"); }
    public boolean overlaps(DateRange o) { /* normaliza a [from, to+1) */ }
}
```

---

## 3. Modelo de datos por módulo

**Leyenda:** PK = UUID v7. Todas las tablas mutables incluyen `version`, `created_at`, `updated_at`, `created_by`, `updated_by` (no se repiten abajo). 🔒 = inmutable (append-only). `FK→` = clave foránea. `UQ` = único. `CK` = check.

### 3.1 Módulo `access` (prefijo `acc_`) — Identidad y permisos (DEV-02)

Sin identidad local alternativa: no hay contraseñas, solo espejo mínimo del `sub` de Keycloak.

| Tabla | Columnas principales | Restricciones |
|---|---|---|
| `acc_user_account` | `id`, `keycloak_subject` (UQ), `username`, `email`, `display_name`, `status` (ACTIVE/DISABLED), `last_login_at` | UQ(keycloak_subject); índice por email normalizado (lower) |
| `acc_role` | `id`, `code` (UQ), `name` | Valores: ADMINISTRADOR, GESTOR_INVENTARIO, EJECUTIVO_COMERCIAL, GESTOR_UBICACION, RESPONSABLE_OPERACIONES, ASISTENTE_OPERACIONES, GERENCIA, VICEPRESIDENCIA, PARTNER |
| `acc_capability` | `id`, `code` (UQ), `description` | Ej.: `CAMPAIGN_CONFIRM`, `PRICING_EDIT`, `FINANCIAL_REFERENCE_EDIT`, `INVENTORY_EDIT`, `OPERATION_ASSIGN`… |
| `acc_role_capability` | `role_id` FK→acc_role, `capability_id` FK→acc_capability | PK compuesta |
| `acc_role_grant` | `id`, `user_id` FK→acc_user_account, `role_id` FK→acc_role, `valid_from`, `valid_to`, `granted_by`, `reason` | UQ(user_id, role_id, valid_from) |
| `acc_scope_grant` | `id`, `role_grant_id` FK→acc_role_grant, `company_id` FK→org_company, `subsidiary_id` FK→org_subsidiary NULL, `territory_id` FK→org_territory NULL, `all_authorized` bool | CK: `all_authorized` excluye los demás campos. El alcance pertenece a **la concesión del rol**, así la unión de roles **no amplía** el alcance de otro rol (H9) |

Regla de composición (a probar): permiso efectivo = ⋃ (capacidades del rol **sobre el alcance de esa concesión**). Se evalúa como pares `(capability, scope)`; nunca capacidades × alcances cruzados.

### 3.2 Módulo `organization` (prefijo `org_`) — DEV-03

Jerarquía: **País → Empresa → Filial → Formato → Local**.

| Tabla | Columnas principales | Restricciones |
|---|---|---|
| `org_country` | `id`, `code` (UQ, ISO-3166 alpha-2), `name`, `active` | |
| `org_company` | `id`, `country_id` FK, `code` (UQ), `name`, `active` | |
| `org_subsidiary` | `id`, `company_id` FK, `code` (UQ), `name`, `active` | |
| `org_format` | `id`, `subsidiary_id` FK, `code` (UQ), `name`, `active` | |
| `org_territory` | `id`, `parent_id` FK→org_territory NULL, `type` (PROVINCE/CITY/ZONE/REGION), `code` (UQ), `name`, `is_galapagos` bool | Árbol de geografía |
| `org_context` | `id`, `type` (LOCAL/EMPLACEMENT/PLATFORM), `code` (UQ), `name`, `format_id` FK NULL, `subsidiary_id` FK NULL, `valid_from`, `valid_to`, `status` | CK: `type='LOCAL'` ⇒ `format_id NOT NULL`; PLATFORM/EMPLACEMENT no exigen local (H2). |
| `org_location` | `context_id` PK/FK→org_context (1:1), `address`, `province_id` FK, `city_id` FK, `zone_id` FK NULL, `latitude numeric(9,6)`, `longitude numeric(9,6)`, `reputation` (enum/NULL), `mobility` | CK latitud −90..90, longitud −180..180; ambos NULL o ambos informados. **Reputación solo aquí** |
| `org_platform` | `context_id` PK/FK→org_context (1:1), `platform_kind` (PUBLICATION/ACCOUNT/SITE/RADIO/CRM/OTHER), `account_ref`, `site_url` | URL validada en dominio (esquema https) |
| `org_context_manager` | `id`, `context_id` FK, `user_id` FK→acc_user_account, `manager_type` (LOCATION_MANAGER/OPERATIONS) , `valid_from`, `valid_to` | UQ(context, user, manager_type, valid_from) — base para "responsables compatibles" |

### 3.3 Módulo `inventory` (prefijo `inv_`) — DEV-04/05

| Tabla | Columnas principales | Restricciones |
|---|---|---|
| `inv_unit` | `id`, `code` (UQ), `name`, `indivisible` bool, `scale smallint` | CK scale 0..4; `indivisible ⇒ scale=0`. También unidades temporales de cobro (día, semana, edición, publicación…) con `kind` (QUANTITY/BILLING_TIME) |
| `inv_channel` | `id`, `code` (UQ), `name`, `status` | Solo taxonomía (H1) |
| `inv_channel_tag` | `channel_id` FK, `tag` | PK compuesta; etiquetas / compatibilidad |
| `inv_media` | `id`, `channel_id` FK, `code` (UQ), `name`, `scope` (enum alcance), `inventory_model` (ASSET/CAPACITY/HYBRID), `status` | Cambio de `inventory_model` bloqueado si existen dependencias (regla de aplicación) |
| `inv_media_context_type` | `media_id` FK, `context_type` | PK compuesta; contextos admitidos (LOCAL/EMPLACEMENT/PLATFORM) |
| `inv_variant` | `id`, `media_id` FK **NOT NULL**, `code`, `name`, `unit_id` FK→inv_unit, `width_mm`, `height_mm`, `requirements jsonb`, `defaults jsonb`, `status` | UQ(media_id, code); CK medidas > 0 |
| `inv_variant_context_type` | `variant_id` FK, `context_type` | **Solo restringe** el conjunto heredado: validación de aplicación + trigger ⊆ `inv_media_context_type` |
| `inv_asset` | `id`, `sku` (UQ), `variant_id` FK, `ownership` (OWN/THIRD_PARTY), `mobility` (FIXED/MOBILE), `condition` , `status` (ACTIVE/INACTIVE/RETIRED), `third_party_removal_days` NULL | CK `ownership='THIRD_PARTY'` ⇒ plazo informado. Sin clasificación endémica (H10) |
| `inv_asset_context_validity` | `id`, `asset_id` FK, `context_id` FK→org_context, `valid_from`, `valid_to`, `valid_during` (generada), `reason` | `EXCLUDE USING gist (asset_id WITH =, valid_during WITH &&)` → un contexto efectivo por vigencia; conserva movimientos |
| `inv_period` | `id`, `media_id` FK, `context_id` FK, `type` (EDITION/PROGRAM/MONTH/CUSTOM), `code`, `valid_from`, `valid_to`, `valid_during`, `status` | UQ(media, context, code); CK to ≥ from |
| `inv_period_closure` | `id`, `period_id` FK, `closed_from`, `closed_to`, `reason` | Cierres (p. ej. fecha de cierre de edición) |
| `inv_capacity` | `id`, `period_id` FK, `variant_id` FK, `unit_id` FK, `published_qty numeric(18,4)` | UQ(period_id, variant_id); CK `published_qty >= 0`; unidad coherente con la variante; no suma unidades incompatibles |
| `inv_operational_block` | `id`, `asset_id` FK NULL, `capacity_id` FK NULL, `valid_from`, `valid_to`, `valid_during`, `qty numeric(18,4)`, `reason`, `reduces_availability` bool, `status` | CK **exactamente uno** de (asset_id, capacity_id); CK qty > 0 |
| `inv_package` | `id`, `code` (UQ), `name`, `status` | |
| `inv_package_version` 🔒* | `id`, `package_id` FK, `version_no`, `valid_from`, `valid_to`, `tariff_type`, `final_price`, `currency`, `status` (DRAFT/PUBLISHED/RETIRED) | UQ(package_id, version_no). *Inmutable una vez PUBLISHED |
| `inv_package_component` | `id`, `package_version_id` FK, `variant_id` FK, `asset_id` FK NULL, `context_id` FK NULL, `quantity`, `unit_id` FK, `reference_weight numeric(19,4)` | CK qty > 0. **No crea recursos ni cupo** (H4). El componente referencia recurso existente |

Ocupación unificada de activos (necesaria porque `EXCLUDE` no cruza tablas): ver `res_asset_occupancy` en §3.6.

### 3.4 Módulo `pricing` (prefijo `prc_`) — DEV-06

| Tabla | Columnas principales | Restricciones |
|---|---|---|
| `prc_reference_price` | `id`, `variant_id` FK, `asset_id` FK NULL, `context_id` FK NULL, `billing_unit_id` FK→inv_unit, `amount`, `currency`, `valid_from`, `valid_to`, `valid_during` | EXCLUDE por (variant, asset, context, billing_unit) y `&&`; CK amount ≥ 0. Herencia: asset → variant → medio |
| `prc_rule` | `id`, `code` (UQ), `scope_type` (CHANNEL/MEDIA/VARIANT/ASSET/CONTEXT/PARTNER), `scope_ref_id`, `priority int`, `kind` (PERCENT/FIXED/MULTIPLIER…), `valid_from`, `valid_to`, `status`, `current_version_no` | Precedencia: ADR-05 (pendiente P-04) |
| `prc_rule_version` 🔒 | `id`, `rule_id` FK, `version_no`, `params jsonb`, `created_at`, `created_by` | UQ(rule_id, version_no). El cálculo guarda versión usada |
| `prc_discount_policy` | `id`, `scope_type`, `scope_ref_id`, `max_discount_pct numeric(7,4)`, `valid_from`, `valid_to` | CK 0..100. Regla: advertencia solo si descuento **>** máximo (AC-08) |
| `prc_partner` | `id`, `client_ref_id` FK→com_cf_client_ref, `user_id` FK→acc_user_account NULL, `status` | Partner requiere entidad comercial (§5.1) |
| `prc_partner_commission_rule` | `id`, `partner_id` FK, `scope_type`, `scope_ref_id`, `percentage numeric(7,4)`, `valid_from`, `valid_to` | **Nunca expuesto en DTO de cliente/documento** |
| `prc_partner_commission_history` 🔒 | `id`, `partner_id`, `rule_snapshot jsonb`, `changed_by`, `changed_at` | Historial |

El cálculo (`POST /pricing/evaluate`) **no persiste**; retorna `PricingExplanation` (base → reglas aplicadas → sugerida → moneda → unidad). El resultado se **congela** en la línea de versión (§3.5).

### 3.5 Módulo `commercial` (prefijo `com_`) — DEV-07/09

| Tabla | Columnas principales | Restricciones |
|---|---|---|
| `com_cf_client_ref` | `id`, `external_id` (UQ, id WS CF), `cf_code` NULL, `name_snapshot`, `tax_id_snapshot` NULL, `last_synced_at`, `status` | Solo referencia. Si `cf_code IS NULL` la UI muestra «Código CF no disponible». No confundir con RUC |
| `com_department` | `id`, `code` (UQ), `name`, `active` | Catálogo endémico (P-03) |
| `com_aux_classification` | `id`, `code` (UQ), `name`, `active` | Clasificación auxiliar |
| `com_sector` | `id`, `code` (UQ), `name`, `active` | 21 sectores iniciales (a validar) |
| `com_campaign` | `id`, `code` (UQ), `client_ref_id` FK **NOT NULL** (cliente único), `brand`, `product`, `purpose`, `executive_user_id` FK, `period_from`, `period_to`, `commercial_status`, `billing_condition` NULL, `current_version_id` FK NULL | `commercial_status` ∈ {DRAFT, QUOTATION, CONFIRMED, IN_EXECUTION, FINISHED, CANCELLED}; `billing_condition` ∈ {NOT_BILLED, PARTIALLY_BILLED, BILLED}, NULL mientras DRAFT/QUOTATION y se crea NOT_BILLED al confirmar. `@Version` = `revision` esperada |
| `com_campaign_party` | `id`, `campaign_id` FK, `client_ref_id` FK, `role` (ADVERTISER/INTERMEDIARY/BILLED_ENTITY) | UQ(campaign, client_ref, role): roles distintos |
| `com_campaign_contact` | `id`, `campaign_id` FK, `name`, `email`, `phone`, `is_quotation_recipient` bool | Email validado; no se loguea |
| `com_campaign_participant` | `id`, `campaign_id` FK, `user_id` FK, `participant_role` | UQ(campaign, user) |
| `com_campaign_item` | `id`, `campaign_id` FK, `parent_item_id` FK→self NULL, `kind` (LINE/PACKAGE/COMPONENT), `variant_id`, `asset_id` NULL, `context_id` NULL, `package_version_id` NULL, `package_component_id` NULL, `unit_id`, `quantity`, `tariff_type` (NORMAL/CORPORATE/BONUS), `is_endemic` bool, `department_id` NULL, `aux_classification_id` NULL, `sector_id` NULL, `reference_price`, `suggested_price`, `final_price`, `currency`, `justification` NULL, `position` | **CK clasificación:** `is_endemic ⇒ department_id & aux_classification_id NOT NULL & sector_id NULL`; `NOT is_endemic ⇒ sector_id NOT NULL & department/aux NULL` (AC-10). CK `tariff_type<>'NORMAL' ⇒ final_price = 0`. CK `kind='PACKAGE' ⇒ reference/suggested NULL` (H4). Estado editable: solo en DRAFT/QUOTATION |
| `com_item_range` | `id`, `item_id` FK, `service_from`, `service_to`, `service_during` (gen.), `qty` | Rangos del ítem. CK to ≥ from. Rango inclusivo (supuesto P-07) |
| `com_item_classification_history` 🔒 | `id`, `item_id`, `before jsonb`, `after jsonb`, `changed_by`, `changed_at` | Preserva historia al cambiar de rama |
| `com_campaign_version` 🔒* | `id`, `campaign_id` FK, `version_no`, `kind` (QUOTATION/CONFIRMED), `parent_version_id` FK NULL, `currency`, `total_amount`, `valid_until` NULL, `conditions text`, `content_hash char(64)`, `created_by`, `created_at` | UQ(campaign_id, version_no). **Inmutable** tras creación (trigger). Restaurar = nueva versión (§4.1). Una reserva directa también genera versión (§5.4) |
| `com_version_line` 🔒 | `id`, `version_id` FK, `source_item_id` NULL, `parent_line_id` NULL, `kind`, `variant_id`, `asset_id`, `context_id`, `unit_id`, `quantity`, `service_from`, `service_to`, `tariff_type`, `reference_price`, `suggested_price`, `final_price`, `distributed_price`, `classification jsonb`, `pricing_explanation jsonb`, `position` | Fotografía económica íntegra. Suma de distribuidos = total del paquete (verificada en dominio y por `CHECK` diferido/trigger) |
| `com_quotation` | `id`, `campaign_id` FK, `version_id` FK UQ, `number` (UQ), `status` (ISSUED/SENT/EXPIRED), `document_version_id` FK NULL | Cotización = versión + metadatos; no bloquea inventario |
| `com_quotation_dispatch` 🔒 | `id`, `quotation_id` FK, `recipient_email`, `actor`, `sent_at`, `result` (SENT/FAILED/PENDING), `attempts`, `idempotency_key` (UQ), `error_code` NULL | Evita duplicados por doble clic/reintento (AC-13) |

### 3.6 Módulo `reservation` (prefijo `res_`) — DEV-10

| Tabla | Columnas principales | Restricciones |
|---|---|---|
| `res_reservation` | `id`, `campaign_id` FK, `accepted_version_id` FK, `status` (ACTIVE/PARTIALLY_CANCELLED/CANCELLED), `confirmed_at`, `confirmed_by`, `confirmation_key` | UQ(campaign_id, accepted_version_id) |
| `res_allocation` | `id`, `reservation_id` FK, `version_line_id` FK, `asset_id` FK NULL, `capacity_id` FK NULL, `quantity numeric(18,4)`, `allocated_from`, `allocated_to`, `allocated_during` (gen.), `status` (ACTIVE/RELEASED), `released_from` NULL, `release_reason` NULL | CK exactamente uno de (asset_id, capacity_id); CK qty>0; activo exclusivo ⇒ qty=1 |
| `res_asset_occupancy` | `id`, `asset_id` FK, `occupied_during daterange`, `source_type` (ALLOCATION/BLOCK), `source_id`, `active` bool | **`EXCLUDE USING gist (asset_id WITH =, occupied_during WITH &&) WHERE (active)`** — garantiza AC-01 a nivel de BD, incluso con bloqueos operativos. Mantenida en la misma transacción que la asignación |
| `res_change` 🔒 | `id`, `reservation_id`, `from_version_id`, `to_version_id`, `delta jsonb`, `status`, `requested_by`, `applied_at` | Cambio = nueva versión + delta; si falla no se pierde la reserva anterior |
| `res_cancellation` 🔒 | `id`, `reservation_id`, `scope` (TOTAL/PARTIAL), `requester`, `reason`, `effective_date`, `impact jsonb`, `performed_by`, `performed_at` | No genera devolución ni anula facturas (§6.2) |
| `res_cancellation_line` 🔒 | `id`, `cancellation_id`, `allocation_id`, `released_from`, `released_to` | Libera **solo futuro** ≥ `effective_date`; conserva histórico |

Consumo de capacidad (modelo CAPACITY): se valida bajo `SELECT … FOR UPDATE` sobre las filas `inv_capacity` implicadas **en orden estable por `id`** (§8.3). No requiere tabla adicional salvo ADR-04.

### 3.7 Módulo `document` (prefijo `doc_`) — DEV-09

| Tabla | Columnas principales | Restricciones |
|---|---|---|
| `doc_stored_file` | `id`, `storage_key` (UQ), `original_name`, `content_type`, `size_bytes`, `sha256`, `scan_status` (PENDING/CLEAN/INFECTED), `uploaded_by`, `uploaded_at` | Metadatos en PG; binario en almacenamiento privado (proveedor por decidir). CK size > 0 y ≤ límite configurable. El nombre original **nunca** se usa como ruta |
| `doc_document` | `id`, `campaign_id` FK, `type` (QUOTATION/INVOICE/CONTRACT/OTHER…), `status` (ACTIVE/ARCHIVED), `current_version_no` | |
| `doc_document_version` 🔒 | `id`, `document_id` FK, `version_no`, `file_id` FK→doc_stored_file, `author`, `created_at`, `confirmed_context` bool | UQ(document_id, version_no). Históricos confirmados **no se sobrescriben** |

### 3.8 Módulo `operation` (prefijo `ops_`) — DEV-11/12

| Tabla | Columnas principales | Restricciones |
|---|---|---|
| `ops_plan` | `id`, `campaign_id` FK **UQ**, `status`, `without_responsible` bool, `blocked` bool, `has_incident` bool, `at_risk` bool, `current_revision_no` | `status` ∈ {PENDING_PLANNING, PLANNED, READY, IMPLEMENTING, RUNNING, CLOSING, FINISHED, CANCELLED}; banderas **no** reemplazan estado (H7). UQ(campaign_id) ⇒ un plan lógico y confirmación idempotente (AC-04) |
| `ops_plan_revision` 🔒 | `id`, `plan_id` FK, `revision_no`, `source_version_id` FK, `snapshot jsonb`, `created_at`, `reason` | UQ(plan_id, revision_no) |
| `ops_plan_component` | `id`, `revision_id` FK, `version_line_id` FK, `context_id` FK, `window_from`, `window_to`, `status` | Fotografía de componentes/ventanas |
| `ops_template` | `id`, `code`, `channel_id` / `media_id` / `variant_id` (alcance), `version_no`, `status` | Plantillas versionadas por Canal/Medio/Variante |
| `ops_template_task` | `id`, `template_id` FK, `title`, `default_offset_days`, `required_evidence` bool, `checklist jsonb` | |
| `ops_work_front` | `id`, `plan_id` FK, `component_id` FK, `context_id` FK, `name`, `status`, `responsible_user_id` FK NULL | Un frente = local/emplazamiento/plataforma |
| `ops_task` | `id`, `front_id` FK, `title`, `description`, `priority`, `status` (DRAFT/ASSIGNED/IN_PROGRESS/DONE/CANCELLED), `start_date`, `due_date`, `blocked` bool, `requires_evidence` bool | CK due ≥ start salvo DRAFT; estado ≠ DRAFT ⇒ responsable asignado (compuerta) |
| `ops_task_assignee` | `task_id` FK, `user_id` FK | PK compuesta; compatibilidad de alcance verificada en servicio |
| `ops_task_dependency` | `task_id`, `depends_on_task_id` | CK distintos; sin ciclos (validado en dominio) |
| `ops_task_checklist_item` | `id`, `task_id` FK, `label`, `required` bool, `done` bool, `done_by`, `done_at` | Completar tarea exige checklist (AC-16) |
| `ops_evidence` | `id`, `task_id` FK, `author`, `status` (SUBMITTED/APPROVED/OBSERVED/REJECTED), `reviewed_by` NULL, `review_note` NULL, `reviewed_at` NULL | Trazabilidad de revisión; la IA solo asiste |
| `ops_evidence_file` | `evidence_id` FK, `file_id` FK→doc_stored_file | PK compuesta |
| `ops_incident` | `id`, `task_id` NULL, `component_id` NULL, `severity`, `status` (OPEN/IN_RESOLUTION/RESOLVED/REOPENED), `description`, `resolution`, `opened_by`, `resolved_by` | No cierra campaña ni facturación |
| `ops_removal` | `id`, `component_id` FK, `third_party` bool, `deadline_date`, `actual_removal_date` NULL, `daily_fine_amount` NULL, `currency` | La multa es configurable y **no** es cobro confirmado |
| `ops_closure` | `id`, `plan_id` FK UQ, `status`, `exception_authorized_by` NULL, `exception_reason` NULL, `closed_at` | Cierre exige cumplimiento/evidencias/retiros/incidencias, o excepción auditada |

### 3.9 Módulo `finance` (prefijo `fin_`) — DEV-14

| Tabla | Columnas principales | Restricciones |
|---|---|---|
| `fin_financial_reference` 🔒 | `id`, `campaign_id` FK, `source` (MANUAL/EXTERNAL), `reference_no`, `condition` (NOT_BILLED/PARTIALLY_BILLED/BILLED), `amount` NULL, `currency` NULL, `document_version_id` FK NULL, `actor`, `occurred_at`, `note` | `reference_no` NOT NULL si `condition<>'NOT_BILLED'`. Soporta múltiples referencias, parciales, notas de crédito, anulaciones y sustituciones (`kind` ampliable) |

Permiso: capacidad `FINANCIAL_REFERENCE_EDIT`. Adjuntar una factura (`doc_document_version`) **no** escribe aquí (AC-18).

### 3.10 Módulo `notification` (prefijo `ntf_`) — DEV-13

| Tabla | Columnas principales | Restricciones |
|---|---|---|
| `ntf_template` | `id`, `code`, `channel`, `subject`, `body`, `version_no` | Plantillas sin datos sensibles |
| `ntf_rule` | `id`, `event_type`, `severity`, `channels` , `escalation_threshold_minutes`, `status` | Alertas críticas conservan ≥ 1 canal |
| `ntf_preference` | `id`, `user_id`, `event_type`, `channel`, `enabled` | UQ(user, event_type, channel) |
| `ntf_notification` | `id`, `event_id`, `user_id`, `severity`, `deep_link`, `read_at` NULL, `dedup_key` | **UQ(user_id, dedup_key)** deduplicación por usuario/evento/canal |
| `ntf_delivery` | `id`, `notification_id` FK, `channel` (IN_APP/EMAIL/FLUX), `status` (PENDING/SENT/DELIVERED/READ/ERROR), `attempts`, `last_error_code`, `external_ref` | No modifica el registro de origen; no afirma "entregado/leído" sin confirmación del canal |

### 3.11 Módulo `audit` y transversal (`aud_`, `sys_`)

| Tabla | Columnas principales | Restricciones |
|---|---|---|
| `aud_audit_event` 🔒 | `id`, `occurred_at`, `actor`, `origin` (UI/API/JOB/INTEGRATION), `reason` NULL, `entity_type`, `entity_id`, `action`, `old_values jsonb`, `new_values jsonb`, `entity_version`, `correlation_id` | Particionable por mes; trigger anti UPDATE/DELETE. **Sin** secretos ni datos personales innecesarios |
| `aud_activity_note` | `id`, `entity_type`, `entity_id`, `author`, `body`, `created_at` | Observación colaborativa, separada de evidencia técnica (§4) |
| `sys_outbox_event` | `id`, `aggregate_type`, `aggregate_id`, `event_type`, `payload jsonb`, `correlation_id`, `status` (NEW/PROCESSING/DONE/FAILED), `attempts`, `next_attempt_at`, `created_at` | Escrita en la **misma transacción** que el cambio. Workers con `FOR UPDATE SKIP LOCKED`; fallos de correo/Flux no revierten reserva (AC-26) |
| `sys_idempotency_key` | `id`, `scope` (p. ej. CONFIRM), `idem_key`, `request_hash char(64)`, `status` (IN_PROGRESS/COMPLETED), `response_ref`, `created_at`, `expires_at` | **UQ(scope, idem_key)**. Mismo hash ⇒ resultado original; otro hash ⇒ 409 (AC-04) |

### 3.12 Módulo `reporting` e `integration` (`rpt_`, `itg_`) — DEV-15/16

| Tabla | Columnas principales | Restricciones |
|---|---|---|
| `rpt_export_job` | `id`, `requested_by`, `type`, `filters jsonb`, `scope_snapshot jsonb`, `cutoff_at`, `status` (QUEUED/RUNNING/DONE/FAILED/EXPIRED), `file_id` FK NULL, `expires_at` | Exporta **todo** el filtrado autorizado con corte consistente (AC-21). Descarga autorizada por `requested_by` y alcance |
| `itg_integration_health` | `id`, `integration` (KEYCLOAK/WS_CF/EMAIL/FLUX/STORAGE/AI), `status`, `checked_at`, `latency_ms`, `detail` | No guarda secretos |
| `itg_ai_interaction` | `id`, `user_id`, `question_hash`, `interpreted_filters jsonb`, `outcome` (ACCEPTED/EDITED/DISCARDED/NONE), `model_version` NULL, `created_at` | Minimización: no persistir texto libre sensible; retención por definir |

> Los reportes (ocupación, valor contratado, etc.) se calculan por consultas/vistas sobre `res_allocation`, `com_version_line` y `inv_*`; **no** tienen tablas propias hasta cerrar fórmulas con CF (§10.1 del documento).

---

## 4. Diagrama ERD (núcleo)

```mermaid
erDiagram
  ORG_COUNTRY ||--o{ ORG_COMPANY : has
  ORG_COMPANY ||--o{ ORG_SUBSIDIARY : has
  ORG_SUBSIDIARY ||--o{ ORG_FORMAT : has
  ORG_FORMAT ||--o{ ORG_CONTEXT : "local de"
  ORG_CONTEXT ||--o| ORG_LOCATION : is
  ORG_CONTEXT ||--o| ORG_PLATFORM : is

  INV_CHANNEL ||--o{ INV_MEDIA : classifies
  INV_MEDIA ||--o{ INV_VARIANT : has
  INV_VARIANT ||--o{ INV_ASSET : instances
  INV_ASSET ||--o{ INV_ASSET_CONTEXT_VALIDITY : located
  ORG_CONTEXT ||--o{ INV_ASSET_CONTEXT_VALIDITY : hosts
  INV_MEDIA ||--o{ INV_PERIOD : schedules
  INV_PERIOD ||--o{ INV_CAPACITY : publishes
  INV_VARIANT ||--o{ INV_CAPACITY : of
  INV_PACKAGE ||--o{ INV_PACKAGE_VERSION : versions
  INV_PACKAGE_VERSION ||--o{ INV_PACKAGE_COMPONENT : references

  COM_CF_CLIENT_REF ||--o{ COM_CAMPAIGN : "cliente unico"
  COM_CAMPAIGN ||--o{ COM_CAMPAIGN_ITEM : has
  COM_CAMPAIGN_ITEM ||--o{ COM_ITEM_RANGE : ranges
  COM_CAMPAIGN ||--o{ COM_CAMPAIGN_VERSION : snapshots
  COM_CAMPAIGN_VERSION ||--o{ COM_VERSION_LINE : lines
  COM_CAMPAIGN_VERSION ||--o| COM_QUOTATION : quoted
  COM_QUOTATION ||--o{ COM_QUOTATION_DISPATCH : sent

  COM_CAMPAIGN ||--o{ RES_RESERVATION : confirms
  COM_CAMPAIGN_VERSION ||--o{ RES_RESERVATION : accepted
  RES_RESERVATION ||--o{ RES_ALLOCATION : consumes
  INV_ASSET ||--o{ RES_ASSET_OCCUPANCY : occupied
  INV_CAPACITY ||--o{ RES_ALLOCATION : consumed

  COM_CAMPAIGN ||--|| OPS_PLAN : plan
  OPS_PLAN ||--o{ OPS_PLAN_REVISION : revisions
  OPS_PLAN ||--o{ OPS_WORK_FRONT : fronts
  OPS_WORK_FRONT ||--o{ OPS_TASK : tasks
  OPS_TASK ||--o{ OPS_EVIDENCE : evidence
  COM_CAMPAIGN ||--o{ DOC_DOCUMENT : documents
  DOC_DOCUMENT ||--o{ DOC_DOCUMENT_VERSION : versions
  COM_CAMPAIGN ||--o{ FIN_FINANCIAL_REFERENCE : finance

  ACC_USER_ACCOUNT ||--o{ ACC_ROLE_GRANT : has
  ACC_ROLE_GRANT ||--o{ ACC_SCOPE_GRANT : scoped
```

### 4.1 Cardinalidades clave
| Relación | Cardinalidad | Nota |
|---|---|---|
| Campaña → Cliente CF | N:1 obligatoria | Cliente único; otros actores vía `com_campaign_party` |
| Campaña → Versión | 1:N inmutables | `current_version_id` apunta a la vigente |
| Versión → Línea | 1:N | Paquete = línea padre + componentes hijos (`parent_line_id`) |
| Versión → Reserva | 1:1 (aceptada) | UQ(campaign, accepted_version) |
| Reserva → Asignación | 1:N | Activo **o** capacidad, nunca ambos |
| Campaña → Plan operativo | 1:1 | Revisiones 1:N |
| Medio → Variante | 1:N (obligatorio) | Variante siempre con Medio |
| Activo → Contexto | N:M temporal | Sin solape por activo |
| Paquete versión → Componentes | 1:N | Referencian, no crean |

---

## 5. Entidades JPA — diseño por agregado

Convención: `@Entity @Table(name=…)`, constructor protegido sin args para JPA, constructor/fábrica con invariantes, **sin setters públicos** (métodos de dominio), colecciones `private final Set<>` con acceso de solo lectura.

### 5.1 Resumen de entidades y mapeo

| Módulo | Entidad (clase) | Tabla | Raíz de agregado | Asociaciones JPA (dentro del módulo) |
|---|---|---|---|---|
| access | `UserAccount` | `acc_user_account` | ✔ | `@OneToMany RoleGrant` |
| access | `RoleGrant` | `acc_role_grant` | | `@ManyToOne Role`, `@OneToMany ScopeGrant` |
| access | `ScopeGrant`, `Role`, `Capability` | `acc_*` | | `Role` `@ManyToMany Capability` |
| organization | `Country`, `Company`, `Subsidiary`, `Format` | `org_*` | ✔ c/u | `@ManyToOne` hacia el padre |
| organization | `Context` (abstract, `JOINED`) → `Location`, `Platform` | `org_context`, `org_location`, `org_platform` | ✔ | Herencia `@Inheritance(JOINED)` + `@DiscriminatorColumn(type)` |
| inventory | `Channel`, `Media`, `Variant`, `Unit` | `inv_*` | ✔ | `Media` 1:N `Variant` (`@ManyToOne` desde Variant) |
| inventory | `Asset` | `inv_asset` | ✔ | `@OneToMany AssetContextValidity` |
| inventory | `InventoryPeriod` | `inv_period` | ✔ | `@OneToMany PeriodClosure`, `@OneToMany Capacity` |
| inventory | `OperationalBlock` | `inv_operational_block` | ✔ | refs por `UUID` |
| inventory | `CommercialPackage` → `PackageVersion` → `PackageComponent` | `inv_package*` | ✔ | 1:N en cascada `PERSIST/MERGE` solo mientras DRAFT |
| pricing | `ReferencePrice`, `PricingRule` (+`PricingRuleVersion`), `DiscountPolicy`, `Partner`, `PartnerCommissionRule` | `prc_*` | ✔ | |
| commercial | `CfClientRef`, `Campaign` | `com_*` | ✔ | `Campaign` 1:N `CampaignItem` (+`ItemRange`), `Party`, `Contact`, `Participant` |
| commercial | `CampaignVersion` (+`VersionLine`), `Quotation` (+`QuotationDispatch`) | `com_*` | ✔ | `@Immutable` |
| reservation | `Reservation` | `res_reservation` | ✔ | 1:N `Allocation` |
| reservation | `AssetOccupancy`, `Cancellation`, `ReservationChange` | `res_*` | | |
| document | `Document` (+`DocumentVersion`), `StoredFile` | `doc_*` | ✔ | |
| operation | `OperationalPlan` (+`PlanRevision`, `PlanComponent`) | `ops_plan*` | ✔ | |
| operation | `WorkFront`, `Task` (+`Assignee`, `ChecklistItem`, `Dependency`), `Evidence`, `Incident`, `Removal`, `Closure`, `OperationalTemplate` | `ops_*` | ✔ | |
| finance | `FinancialReference` | `fin_financial_reference` | ✔ | `@Immutable` |
| notification | `Notification` (+`Delivery`), `NotificationRule`, `NotificationPreference`, `NotificationTemplate` | `ntf_*` | ✔ | |
| audit/shared | `AuditEvent`, `ActivityNote`, `OutboxEvent`, `IdempotencyKey` | `aud_*`, `sys_*` | ✔ | `@Immutable` salvo estado de procesamiento |
| reporting/integration | `ExportJob`, `IntegrationHealth`, `AiInteraction` | `rpt_*`, `itg_*` | ✔ | |

### 5.2 Ejemplos representativos

**Activo (ejemplo de agregado con invariantes y asociación LAZY):**
```java
@Entity
@Table(name = "inv_asset")
public class Asset extends AuditableEntity {

    @Column(nullable = false, updatable = false, unique = true, length = 40)
    private String sku;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "variant_id", nullable = false, updatable = false)
    private Variant variant;

    @Enumerated(EnumType.STRING) @Column(nullable = false) private Ownership ownership;
    @Enumerated(EnumType.STRING) @Column(nullable = false) private Mobility mobility;
    @Enumerated(EnumType.STRING) @Column(nullable = false) private AssetStatus status = AssetStatus.ACTIVE;

    @OneToMany(mappedBy = "asset", cascade = {CascadeType.PERSIST, CascadeType.MERGE})
    private final Set<AssetContextValidity> contexts = new HashSet<>();

    protected Asset() { /* JPA */ }

    public static Asset create(String sku, Variant variant, Ownership ownership, Mobility mobility) {
        Asset a = new Asset();
        a.sku = requireSku(sku);
        a.variant = Objects.requireNonNull(variant);
        a.ownership = ownership;
        a.mobility = mobility;
        return a;
    }

    /** Cierra la vigencia anterior y abre una nueva: conserva movimientos (H3). */
    public void relocate(Context target, LocalDate from, String reason) { /* valida no solape */ }

    public void deactivate() { /* revisa dependencias en servicio; status = INACTIVE */ }
}
```

**Línea de campaña con CHECK de clasificación reflejado en dominio:**
```java
@Entity @Table(name = "com_campaign_item")
public class CampaignItem extends AuditableEntity {
    @Column(nullable = false) private boolean endemic;
    @Column(name = "department_id")  private UUID departmentId;
    @Column(name = "aux_classification_id") private UUID auxClassificationId;
    @Column(name = "sector_id")      private UUID sectorId;

    @Embedded @AttributeOverrides({
        @AttributeOverride(name = "amount",   column = @Column(name = "final_price")),
        @AttributeOverride(name = "currency", column = @Column(name = "currency"))})
    private Money finalPrice;

    public void classifyAsEndemic(UUID departmentId, UUID auxId) {
        if (departmentId == null || auxId == null) throw new DomainException("ENDEMIC_REQUIRES_DEPT_AUX");
        this.endemic = true; this.departmentId = departmentId; this.auxClassificationId = auxId; this.sectorId = null;
    }
    public void classifyAsNonEndemic(UUID sectorId) {
        if (sectorId == null) throw new DomainException("SECTOR_REQUIRED");
        this.endemic = false; this.sectorId = sectorId; this.departmentId = null; this.auxClassificationId = null;
    }
}
```

**Asignación y repositorio con bloqueo ordenado:**
```java
public interface CapacityRepository extends JpaRepository<Capacity, UUID> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @QueryHints(@QueryHint(name = "jakarta.persistence.lock.timeout", value = "3000"))
    @Query("select c from Capacity c where c.id in :ids order by c.id")
    List<Capacity> lockAllOrdered(@Param("ids") Collection<UUID> ids);
}
```

**Vigencias con columna generada (JPA solo ve fechas):**
```sql
valid_from   date NOT NULL,
valid_to     date,
valid_during daterange GENERATED ALWAYS AS (daterange(valid_from, valid_to, '[]')) STORED,
CONSTRAINT ex_asset_ctx_no_overlap EXCLUDE USING gist (asset_id WITH =, valid_during WITH &&)
```

---

## 6. Restricciones clave en SQL (migraciones Flyway)

```sql
-- V001__extensions.sql
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- Clasificación por ítem (AC-10)
ALTER TABLE com_campaign_item ADD CONSTRAINT ck_item_classification CHECK (
  (is_endemic AND department_id IS NOT NULL AND aux_classification_id IS NOT NULL AND sector_id IS NULL) OR
  (NOT is_endemic AND sector_id IS NOT NULL AND department_id IS NULL AND aux_classification_id IS NULL));

-- Cero contractual en Corporativo/Bonificación (AC-09)
ALTER TABLE com_campaign_item ADD CONSTRAINT ck_item_zero_tariff CHECK (
  tariff_type = 'NORMAL' OR final_price = 0);

-- Sin sobreventa de activos exclusivos, incluyendo bloqueos (AC-01)
ALTER TABLE res_asset_occupancy ADD CONSTRAINT ex_asset_occupancy
  EXCLUDE USING gist (asset_id WITH =, occupied_during WITH &&) WHERE (active);

-- Asignación: activo XOR capacidad
ALTER TABLE res_allocation ADD CONSTRAINT ck_alloc_target CHECK (
  (asset_id IS NOT NULL AND capacity_id IS NULL) OR (asset_id IS NULL AND capacity_id IS NOT NULL));

-- Un plan por campaña (AC-04)
ALTER TABLE ops_plan ADD CONSTRAINT uq_ops_plan_campaign UNIQUE (campaign_id);

-- Idempotencia
ALTER TABLE sys_idempotency_key ADD CONSTRAINT uq_idem UNIQUE (scope, idem_key);

-- Inmutabilidad
CREATE FUNCTION fn_forbid_mutation() RETURNS trigger AS $$
BEGIN RAISE EXCEPTION 'Tabla inmutable: %', TG_TABLE_NAME; END $$ LANGUAGE plpgsql;
CREATE TRIGGER tr_immutable BEFORE UPDATE OR DELETE ON com_version_line
  FOR EACH ROW EXECUTE FUNCTION fn_forbid_mutation();   -- idem para todas las tablas 🔒
```
Orden Flyway sugerido: `V001` extensiones · `V010` org · `V020` acc · `V030` inv · `V040` prc · `V050` com · `V060` res · `V070` doc · `V080` ops · `V090` fin · `V100` ntf · `V110` aud/sys/rpt/itg · `V900` datos semilla **ficticios** (solo perfil `dev/test`, `R__`/`afterMigrate` no en prod).

---

## 7. Flujo transaccional de confirmación (§6.1) — diseño

```java
@Transactional(isolation = Isolation.READ_COMMITTED)
public ConfirmationResult confirm(ConfirmCommand cmd) {
    var idem = idempotency.begin("CONFIRM", cmd.key(), cmd.hash());          // 1. UQ(scope,key); mismo hash => resultado previo
    if (idem.completed()) return idem.previousResult();
    authz.require(CAMPAIGN_CONFIRM, campaign.scope());                        // 1. permiso + alcance (backend)
    var campaign = campaigns.getForUpdateWithRevision(cmd.campaignId(), cmd.expectedRevision()); // optimista => 409
    var version  = versions.get(cmd.economicVersionId());                     // 2. precios SOLO de la versión, no del cliente
    var demand   = DemandAggregator.aggregate(version.lines());               // 3. agrega paquete + línea individual (AC-06)
    capacityRepo.lockAllOrdered(demand.capacityIds());                         // 4. bloqueo estable (evita deadlocks)
    var conflicts = availability.check(demand);                               // revalida dentro de la transacción
    if (!conflicts.isEmpty()) throw new CapacityConflictException(conflicts);  // 5. sin confirmación parcial silenciosa
    var reservation = reservations.persist(campaign, version, demand);         // 6. reserva + occupancy (EXCLUDE = red de seguridad)
    campaign.markConfirmed(); finance.initNotBilled(campaign);
    operations.createInitialPlan(reservation);                                // plan UQ(campaign)
    outbox.add(new ReservationConfirmed(reservation.getId()));                // 7. efectos externos DESPUÉS del commit
    return idem.complete(ConfirmationResult.of(reservation));                 // 8.
}
```
- Activo exclusivo: la aplicación valida y **además** `EXCLUDE` rechaza el insert concurrente; el `ExclusionViolation` se traduce a `409` con `conflicts` (AC-01).
- Capacidad: bloqueo `FOR UPDATE` ordenado por `id` + suma de asignaciones solapadas (AC-02).
- Paquete indivisible: la demanda se evalúa como unidad; cualquier componente en conflicto aborta toda la transacción (AC-05).
- Worker de outbox: `SELECT … FOR UPDATE SKIP LOCKED`, reintento con backoff, deduplicación en `ntf_notification (user, dedup_key)` (AC-26).

---

## 8. Seguridad (OWASP) aplicada al diseño

| OWASP | Riesgo | Medida concreta |
|---|---|---|
| A01 Broken Access Control / API1 BOLA | IDOR por UUID, agregados, exportación e IA | `ScopeResolver` aplica alcance **antes** de la consulta (Specification/filtro Hibernate `@Filter` por org). Los repositorios de lectura reciben `Scope`. Respuesta 404 (no 403) para recursos fuera de alcance. Pruebas AC-20 |
| A01 / API3 | Mass assignment | DTO `record` explícitos; entidades sin setters; MapStruct con `unmappedTargetPolicy=ERROR` |
| A02 Cryptographic failures | Datos en tránsito/reposo | TLS obligatorio (`ssl=verify-full` en PostgreSQL), secretos en gestor (no en repo/`application.yml`), hash SHA-256 de archivos |
| A03 Injection | SQL/JPQL | Solo consultas parametrizadas (Spring Data/JPA Criteria); **prohibido** SQL libre; filtros AND/OR validados contra lista blanca de campos y orden. IA sin SQL |
| A04 Insecure design | Sobreventa, doble envío, escalada de permisos | EXCLUDE, idempotencia, outbox, composición rol×alcance |
| A05 Misconfiguration | Cabeceras, actuator | `spring.jpa.hibernate.ddl-auto=validate`; actuator solo `health`/`info` con auth; CORS por lista blanca; `server.error.include-stacktrace=never`; HSTS/CSP en gateway |
| A06 Vulnerable components | Dependencias | `dependency-check-maven` (OWASP) + Dependabot/Renovate; build falla con CVSS ≥ 7 |
| A07 Auth failures | Sesión/identidad | Spring Security **OAuth2 Resource Server** (JWT Keycloak): validar `iss`, `aud`, `exp`; sin identidad local; mapear `sub`→`acc_user_account` |
| A08 Integrity | Archivos y versiones | Hash `sha256`, tipo MIME real (Tika) + lista blanca de extensiones, `scan_status` (antivirus) antes de servir; versiones inmutables con `content_hash` |
| A09 Logging/Monitoring | Fuga o falta de trazas | `correlationId` en MDC; no registrar tokens/emails/importes; `aud_audit_event` inmutable |
| A10 SSRF | Adaptador WS CF/correo/Flux | URLs desde configuración (no del usuario), timeouts, `WebClient` con lista blanca de hosts, sin seguimiento de redirecciones |
| Upload / path traversal | `storage_key` generado (UUID), nunca nombre del usuario; descarga por ID con autorización |
| Rate limiting / DoS | Límites de página (`size ≤ 200`), timeouts de consulta, exportación asíncrona, Bucket4j en endpoints sensibles |
| Datos de comisión | `PartnerCommissionRule` jamás en DTOs de cliente/documento; test de contrato lo valida |

Errores estructurados (`code`, `message`, `fieldErrors`, `conflicts`, `correlationId`) mediante `@RestControllerAdvice` con `ProblemDetail`; no filtran existencia de recursos fuera de alcance.

---

## 9. Clean Code y SonarQube

**Reglas de equipo**
- Clases ≤ 300 líneas; métodos ≤ 20–25 líneas; complejidad cognitiva ≤ 15; ≤ 4 parámetros (usar `record` comando).
- Sin números/strings mágicos (enums y constantes); sin `null` retornado en colecciones; `Optional` solo en retornos.
- Inyección por constructor (`final`), sin `@Autowired` en campos; `@Transactional` solo en la capa `application`.
- Excepciones de dominio tipadas (`DomainException` con `code`); nunca capturar `Exception` genérica ni `printStackTrace`.
- `Clock` inyectable (sin `Instant.now()` directo) para pruebas deterministas.
- Lombok limitado a `@Getter`/`@RequiredArgsConstructor`; **evitar** `@Data`/`@EqualsAndHashCode` en entidades JPA.
- Formato: Spotless (google-java-format) + Checkstyle en `verify`.

**Quality Gate propuesto (SonarQube, "Clean as You Code")**
| Métrica (código nuevo) | Umbral |
|---|---|
| Cobertura | ≥ 80 % (dominio/aplicación ≥ 90 %) — JaCoCo |
| Duplicación | ≤ 3 % |
| Bugs / Vulnerabilidades / Hotspots revisados | 0 / 0 / 100 % |
| Code smells | Rating A; deuda técnica ≤ 5 % |
| Maintainability / Reliability / Security | A / A / A |

`pom.xml` (fragmento): `jacoco-maven-plugin` (`prepare-agent` + `report`), `sonar-maven-plugin`, `maven-enforcer-plugin` (Java 21, convergencia de dependencias), `spotless-maven-plugin`, `dependency-check-maven`, `maven-failsafe-plugin` para integración. Excluir de cobertura: `*Application`, DTOs `record`, configuración.

---

## 10. Estrategia de pruebas

| Nivel | Herramienta | Qué cubre |
|---|---|---|
| Unitarias de dominio | JUnit 5, AssertJ, Mockito | `Money`, `DateRange` (inclusivo, solape), clasificación, redistribución de paquete (mayor resto, suma exacta al centavo), compuertas de estado, tarifas Normal/Corporativo/Bonificación |
| Arquitectura | **ArchUnit** | Sin dependencias cíclicas entre módulos, `domain` sin Spring Web, controladores sin acceso a repositorios, entidades no en `api` |
| Persistencia | **Testcontainers PostgreSQL** (misma versión que prod) + Flyway | Migraciones, CHECK/EXCLUDE/UQ, triggers de inmutabilidad, `@DataJpaTest` con `replace=NONE` |
| Concurrencia | Testcontainers + `ExecutorService`/`CountDownLatch` | AC-01, AC-02, AC-04, AC-26 con transacciones reales (no mocks) |
| API / seguridad | `@SpringBootTest` + MockMvc + `spring-security-test` + Keycloak Testcontainer (o JWT firmado de prueba) | Permisos, alcance, IDOR, 401/403/404/409, AC-15, AC-20 |
| Contrato | Spring Cloud Contract / WireMock | WS CF, correo, Flux (AC-12) |
| Mutación | PIT en dominio | Calidad de aserciones |

**Ejemplo de test de concurrencia (AC-02, capacidad 5, 3+3):**
```java
@Test
void neverCommitsMoreThanPublishedCapacity() throws Exception {
    var capacity = fixtures.capacity(5);
    var results = runConcurrently(
        () -> confirmation.confirm(cmdFor(campaignA, capacity, 3)),
        () -> confirmation.confirm(cmdFor(campaignB, capacity, 3)));
    assertThat(results).filteredOn(Result::isSuccess).hasSize(1);
    assertThat(allocations.sumActive(capacity)).isLessThanOrEqualTo(BigDecimal.valueOf(5));
}
```

### 10.1 Trazabilidad AC → diseño
| AC | Mecanismo en el modelo | Prueba |
|---|---|---|
| AC-01 | `ex_asset_occupancy` + validación | Concurrencia + BD |
| AC-02 | Bloqueo ordenado de `inv_capacity` | Concurrencia |
| AC-03 | Búsqueda/cotización no escriben `res_*` | Integración (conteo constante) |
| AC-04 | `sys_idempotency_key`, `uq_ops_plan_campaign` | Concurrencia/reintento |
| AC-05/06 | `DemandAggregator`, demanda agregada | Unitaria + integración |
| AC-07 | Distribución por mayor resto (`com_version_line.distributed_price`) | Unitaria (property-based con jqwik) |
| AC-08/09 | `prc_discount_policy`, `ck_item_zero_tariff` | Unitaria + BD |
| AC-10 | `ck_item_classification` + `com_item_classification_history` | BD + dominio |
| AC-11 | Consulta de campañas por ítem (mismo `item_id` en todos los criterios) | Integración |
| AC-12 | `com_cf_client_ref` sin alta local | Contrato WS |
| AC-13 | `com_quotation_dispatch` (UQ idempotency) | API |
| AC-14 | `ops_plan.without_responsible` + evento admin | Integración |
| AC-15/20 | `ScopeResolver` + capacidades | Seguridad |
| AC-16 | Compuertas en `Task`/`Closure` | Dominio |
| AC-17 | `ops_plan_revision` + `res_change` | Integración |
| AC-18 | `fin_financial_reference` separada de `doc_*` | Integración |
| AC-19 | `res_cancellation_line` (solo futuro) | Integración |
| AC-21/24 | `rpt_export_job.cutoff_at`, atribución por distribuido | Integración |
| AC-23 | Indicadores devuelven `NOT_APPLICABLE` | Unitaria |
| AC-25 | IA sin credenciales de escritura; solo `itg_ai_interaction` | Seguridad |
| AC-26 | Outbox + `ntf_delivery` con reintentos | Concurrencia/fallo simulado |

---

## 11. Dependencias Maven recomendadas (versiones a validar al iniciar — §3.2 las deja "por decidir")
`spring-boot-starter-web`, `-data-jpa`, `-validation`, `-security`, `-oauth2-resource-server`, `-actuator`, `-json`; `flyway-core` + `flyway-database-postgresql`; `postgresql`; `uuid-creator`; `mapstruct`; `springdoc-openapi`; (test) `spring-boot-starter-test`, `spring-security-test`, `testcontainers` (`postgresql`, `junit-jupiter`), `archunit-junit5`, `wiremock`, `jqwik`.

---

## 12. Orden de implementación (alineado a DEV-01…17)
1. **DEV-01:** esqueleto Maven, CI, Flyway, Testcontainers, ArchUnit, Sonar, `shared`.
2. **DEV-02:** `access` + Resource Server + `ScopeResolver` (probar roles combinados y dos organizaciones).
3. **DEV-03/04/05:** `organization` → `inventory` (activos, periodos, capacidad, paquetes).
4. **DEV-06:** `pricing` (explicación de tarifa, distribución exacta).
5. **DEV-07/09:** `commercial` (cliente WS, campañas, versiones, cotización, documentos).
6. **DEV-10:** `reservation` (concurrencia, idempotencia, outbox) — primer recorrido verificable.
7. **DEV-11/12/13/14:** `operation`, `notification`, `finance`.
8. **DEV-15/16/17:** `reporting`, `integration`/IA, aceptación.

---

## 13. Resumen de inventario (conteo)
- **Módulos:** 12 funcionales + `audit` + `shared`.
- **Tablas propuestas:** ~95 (access 5, org 10, inventory 17, pricing 7, commercial 17, reservation 6, document 3, operation 18, finance 1, notification 5, audit/sys 4, rpt/itg 3 — conteo orientativo hasta cerrar ERD final).
- **Tablas inmutables 🔒:** versión de paquete publicada, `com_campaign_version`, `com_version_line`, `com_quotation_dispatch`, `com_item_classification_history`, `res_change`, `res_cancellation(_line)`, `doc_document_version`, `ops_plan_revision`, `fin_financial_reference`, `prc_rule_version`, `prc_partner_commission_history`, `aud_audit_event`.

---

## 14. Supuestos y decisiones pendientes (del documento §15 y del diseño)

| ID | Tema | Supuesto adoptado en este diseño | Impacto si cambia |
|---|---|---|---|
| P-07 | Rangos inclusivos / zona | Inclusivos `[desde, hasta]`, `daterange '[]'`; zona `America/Guayaquil` | Columnas generadas `valid_during`/`*_during` y servicios de solape |
| P-04 | Precedencia de reglas, redondeo, sugerida=0, impuestos | `priority` numérico, `HALF_EVEN` a centavos, mayor resto para distribución; impuestos excluidos | `prc_rule`, motor de tarifas |
| P-03 | Catálogos de endémicos/sectores | Tablas de catálogo editables | Datos semilla |
| P-06 | Claims Keycloak y composición | Alcance por concesión de rol | `acc_scope_grant` |
| P-08 | Matriz de transiciones | Enums por eje + compuertas en dominio; matriz pendiente | Máquinas de estado |
| P-09 | Cancelación parcial, indivisibilidad | Libera futuro desde `effective_date`; paquete indivisible no admite cancelación parcial de componentes | `res_cancellation_line` |
| ADR-04 | Capacidad por día | Capacidad por periodo y suma de asignaciones solapadas | Posible libro diario `inv_capacity_day` |
| ADR-06 | Almacenamiento binario y antivirus | Interfaz `FileStoragePort`; proveedor pendiente | `doc_stored_file` |
| — | Versiones Java/Spring/PG | Java 21, Boot 3.5.x (confirmado por el equipo); validar soporte/licencias | |
| — | Nombre de paquete | `com.bkroot.backend` | Renombrar en `groupId` y paquetes |

### Entregables técnicos que siguen a este documento (§13.1)
ERD formal y `V001…` ejecutable · OpenAPI · matriz de permisos/transiciones · ADRs (concurrencia, rangos, dinero, precedencia) · contrato de eventos/reintentos · catálogo de errores · datos semilla ficticios.
