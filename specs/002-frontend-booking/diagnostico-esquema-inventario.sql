-- Diagnóstico de metadatos PostgreSQL para T190. No lee filas de negocio ni modifica el esquema.
-- Ejecutar con psql y ON_ERROR_STOP en la conexión y esquema autorizados.
-- La comparación de resultados con las entidades y el ERD es una revisión separada.

BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY;

SELECT current_database() AS base_inspeccionada,
       current_schema() AS esquema_inspeccionado,
       current_setting('server_version') AS version_postgresql,
       current_timestamp AS inicio_diagnostico;

-- Presencia de tablas mapeadas para el recorrido de inventario y campaña.
WITH esperadas(nombre) AS (VALUES
    ('ssbkptunidad'), ('ssbkptcanal'), ('ssbkptmedio'), ('ssbkptmediocontexto'),
    ('ssbkptvariante'), ('ssbkptactivo'), ('ssbkptcontexto'), ('ssbkptactivocontexto'),
    ('ssbkptperiodo'), ('ssbkptcierreperiodo'), ('ssbkptcapacidadinventario'), ('ssbkptbloqueo'),
    ('ssbkptpaquete'), ('ssbkptversionpaquete'), ('ssbkptcomponentepaquete'),
    ('ssbkptcampania')
)
SELECT esperadas.nombre AS tabla_esperada,
       CASE WHEN c.oid IS NULL THEN 'NO ENCONTRADA' ELSE 'ENCONTRADA' END AS estado,
       CASE c.relkind WHEN 'r' THEN 'tabla' WHEN 'p' THEN 'tabla particionada' ELSE NULL END AS tipo
FROM esperadas
LEFT JOIN pg_catalog.pg_namespace n ON n.nspname = current_schema()
LEFT JOIN pg_catalog.pg_class c ON c.relnamespace = n.oid AND c.relname = esperadas.nombre AND c.relkind IN ('r', 'p')
ORDER BY esperadas.nombre;

-- Columnas físicas, tipos, nulabilidad y expresiones por defecto.
SELECT c.relname AS tabla, a.attnum AS posicion, a.attname AS columna,
       pg_catalog.format_type(a.atttypid, a.atttypmod) AS tipo,
       NOT a.attnotnull AS permite_nulo,
       pg_catalog.pg_get_expr(d.adbin, d.adrelid) AS valor_por_defecto
FROM pg_catalog.pg_class c
JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
JOIN pg_catalog.pg_attribute a ON a.attrelid = c.oid AND a.attnum > 0 AND NOT a.attisdropped
LEFT JOIN pg_catalog.pg_attrdef d ON d.adrelid = c.oid AND d.adnum = a.attnum
WHERE n.nspname = current_schema() AND c.relkind IN ('r', 'p')
  AND c.relname IN ('ssbkptunidad', 'ssbkptcanal', 'ssbkptmedio', 'ssbkptmediocontexto',
      'ssbkptvariante', 'ssbkptactivo', 'ssbkptcontexto', 'ssbkptactivocontexto',
      'ssbkptperiodo', 'ssbkptcierreperiodo', 'ssbkptcapacidadinventario', 'ssbkptbloqueo',
      'ssbkptpaquete', 'ssbkptversionpaquete', 'ssbkptcomponentepaquete', 'ssbkptcampania')
ORDER BY c.relname, a.attnum;

-- Claves, restricciones de unicidad, checks y exclusiones, incluyendo validación y diferibilidad.
SELECT c.relname AS tabla, k.conname AS restriccion, k.contype AS tipo,
       k.convalidated AS validada, k.condeferrable AS diferible,
       pg_catalog.pg_get_constraintdef(k.oid, true) AS definicion
FROM pg_catalog.pg_constraint k
JOIN pg_catalog.pg_class c ON c.oid = k.conrelid
JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = current_schema()
  AND c.relname IN ('ssbkptunidad', 'ssbkptcanal', 'ssbkptmedio', 'ssbkptmediocontexto',
      'ssbkptvariante', 'ssbkptactivo', 'ssbkptcontexto', 'ssbkptactivocontexto',
      'ssbkptperiodo', 'ssbkptcierreperiodo', 'ssbkptcapacidadinventario', 'ssbkptbloqueo',
      'ssbkptpaquete', 'ssbkptversionpaquete', 'ssbkptcomponentepaquete', 'ssbkptcampania')
ORDER BY c.relname, k.conname;

-- Índices, incluidos los que no provienen de restricciones.
SELECT c.relname AS tabla, i.relname AS indice, x.indisunique AS unico,
       x.indisvalid AS valido, x.indisready AS disponible,
       pg_catalog.pg_get_indexdef(i.oid) AS definicion
FROM pg_catalog.pg_index x
JOIN pg_catalog.pg_class c ON c.oid = x.indrelid
JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
JOIN pg_catalog.pg_class i ON i.oid = x.indexrelid
WHERE n.nspname = current_schema()
  AND c.relname IN ('ssbkptunidad', 'ssbkptcanal', 'ssbkptmedio', 'ssbkptmediocontexto',
      'ssbkptvariante', 'ssbkptactivo', 'ssbkptcontexto', 'ssbkptactivocontexto',
      'ssbkptperiodo', 'ssbkptcierreperiodo', 'ssbkptcapacidadinventario', 'ssbkptbloqueo',
      'ssbkptpaquete', 'ssbkptversionpaquete', 'ssbkptcomponentepaquete', 'ssbkptcampania')
ORDER BY c.relname, i.relname;

COMMIT;
