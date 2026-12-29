-- A03: diagnóstico de solo lectura. No ejecuta altas, bajas ni migraciones.
-- Ejecutar contra el entorno elegido y revisar únicamente resultados agregados.
-- Requiere las tablas y columnas presentes en el modelo de Booking.
BEGIN READ ONLY;

-- Formatos con filial ausente, inactiva o perteneciente a otra empresa.
SELECT 'formatos' AS conjunto, count(*) AS total,
       count(*) FILTER (WHERE f.subsidiary_uuid IS NULL) AS sin_filial,
       count(*) FILTER (WHERE f.subsidiary_uuid IS NOT NULL AND s.subsidiary_uuid IS NULL) AS filial_inexistente,
       count(*) FILTER (WHERE s.subsidiary_uuid IS NOT NULL AND s.status = false) AS filial_inactiva,
       count(*) FILTER (WHERE s.subsidiary_uuid IS NOT NULL AND s.enterprise_uuid IS DISTINCT FROM f.enterprise_uuid) AS empresa_incoherente
FROM public.ssbkptformato f LEFT JOIN public.ssbkptsucursal s ON s.subsidiary_uuid = f.subsidiary_uuid
WHERE f.status = true;

-- Locales cuya organización no puede deducirse o no coincide con el formato.
SELECT 'locales' AS conjunto, count(*) AS total,
       count(*) FILTER (WHERE f.format_uuid IS NULL) AS formato_inexistente,
       count(*) FILTER (WHERE f.format_uuid IS NOT NULL AND f.status = false) AS formato_inactivo,
       count(*) FILTER (WHERE f.format_uuid IS NOT NULL AND f.enterprise_uuid IS DISTINCT FROM l.enterprise_uuid) AS empresa_incoherente,
       count(*) FILTER (WHERE f.format_uuid IS NOT NULL AND f.subsidiary_uuid IS NULL) AS formato_sin_filial
FROM public.ssbkptestablecimiento l LEFT JOIN public.ssbkptformato f ON f.format_uuid = l.format_uuid
WHERE l.status = true;

-- Los contextos LOCAL actuales no contienen referencia directa al establecimiento.
SELECT 'contextos_locales' AS conjunto, count(*) AS total,
       count(*) FILTER (WHERE c.format_uuid IS NULL) AS sin_formato,
       count(*) FILTER (WHERE c.subsidiary_uuid IS NULL) AS sin_filial_directa,
       count(*) FILTER (WHERE c.format_uuid IS NOT NULL AND f.format_uuid IS NULL) AS formato_inexistente,
       count(*) FILTER (WHERE f.format_uuid IS NOT NULL AND c.subsidiary_uuid IS NOT NULL
                         AND f.subsidiary_uuid IS DISTINCT FROM c.subsidiary_uuid) AS filial_incoherente
FROM public.ssbkptcontexto c LEFT JOIN public.ssbkptformato f ON f.format_uuid = c.format_uuid
WHERE c.status = true AND c.type = 'LOCAL';

-- Asignaciones que requieren revisión de sus referencias o estado.
SELECT 'asignaciones_locales' AS conjunto, count(*) AS total,
       count(*) FILTER (WHERE a.activo_uuid IS NULL OR ac.activo_uuid IS NULL) AS sin_activo,
       count(*) FILTER (WHERE ac.activo_uuid IS NOT NULL AND ac.status = false) AS activo_inactivo,
       count(*) FILTER (WHERE a.valid_from IS NULL OR a.valid_to IS NULL OR a.valid_to < a.valid_from) AS vigencia_invalida
FROM public.ssbkptactivocontexto a
JOIN public.ssbkptcontexto c ON c.contexto_uuid = a.contexto_uuid
LEFT JOIN public.ssbkptactivo ac ON ac.activo_uuid = a.activo_uuid
WHERE a.status = true AND c.status = true AND c.type = 'LOCAL';

-- No se emparejan locales y contextos por nombre. Las referencias ambiguas
-- requieren análisis y una decisión explícita antes de cualquier migración.
COMMIT;
