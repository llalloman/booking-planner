-- Inventario de solo lectura para el catálogo inicial de unidades.
-- Ejecutar en la base y el esquema utilizados por el perfil local.
-- No crea ni modifica objetos y no comprueba datos de otras bases.

SELECT table_name, column_name, data_type, udt_name, is_nullable, column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name IN ('ssbkptunidad', 'ssbkptrolcapacidad')
ORDER BY table_name, ordinal_position;

SELECT t.relname AS tabla, c.conname AS restriccion, c.contype AS tipo,
       pg_catalog.pg_get_constraintdef(c.oid) AS definicion
FROM pg_catalog.pg_constraint c
JOIN pg_catalog.pg_class t ON t.oid = c.conrelid
JOIN pg_catalog.pg_namespace n ON n.oid = t.relnamespace
WHERE n.nspname = 'public'
  AND t.relname IN ('ssbkptunidad', 'ssbkptrolcapacidad')
ORDER BY t.relname, c.conname;

SELECT t.relname AS tabla, i.relname AS indice, ix.indisunique AS es_unico,
       ix.indisvalid AS es_valido, pg_catalog.pg_get_indexdef(i.oid) AS definicion
FROM pg_catalog.pg_index ix
JOIN pg_catalog.pg_class t ON t.oid = ix.indrelid
JOIN pg_catalog.pg_namespace n ON n.oid = t.relnamespace
JOIN pg_catalog.pg_class i ON i.oid = ix.indexrelid
WHERE n.nspname = 'public'
  AND t.relname IN ('ssbkptunidad', 'ssbkptrolcapacidad')
ORDER BY t.relname, i.relname;
