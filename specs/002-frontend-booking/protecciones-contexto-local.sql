-- Solo complementa el esquema generado por Hibernate en la base de demostracion.
-- No usar en ambientes compartidos: requieren su propio analisis y recuperacion.
BEGIN;
DO $$
BEGIN
    IF current_database() <> 'booking_demo_20261222' THEN
        RAISE EXCEPTION 'Esta operacion solo se permite en booking_demo_20261222';
    END IF;
    IF EXISTS (SELECT 1 FROM public.ssbkptcontexto)
       OR EXISTS (SELECT 1 FROM public.ssbkptactivocontexto) THEN
        RAISE EXCEPTION 'Existen datos de contexto; revisar antes de instalar protecciones';
    END IF;
END $$;

CREATE EXTENSION IF NOT EXISTS btree_gist;
ALTER TABLE public.ssbkptcontexto
    ADD CONSTRAINT uk_context_subsidiary_request UNIQUE (subsidiary_uuid, request_key);
ALTER TABLE public.ssbkptactivocontexto
    ADD CONSTRAINT uk_asset_context_request UNIQUE (activo_uuid, request_key),
    ADD CONSTRAINT ex_asset_context_active_dates
        EXCLUDE USING gist (activo_uuid WITH =, daterange(valid_from, valid_to, '[]') WITH &&)
        WHERE (status = true);
COMMIT;
