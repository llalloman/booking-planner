-- Complementa el esquema generado por Hibernate en la base local de demostracion.
BEGIN;
DO $$
BEGIN
    IF current_database() <> 'booking_demo_20261222' THEN
        RAISE EXCEPTION 'Esta operacion solo se permite en booking_demo_20261222';
    END IF;
    IF EXISTS (SELECT 1 FROM public.ssbkptperiodo) THEN
        RAISE EXCEPTION 'Existen periodos; revisar antes de instalar la restriccion';
    END IF;
END $$;
ALTER TABLE public.ssbkptperiodo
    ADD CONSTRAINT uk_period_media_request UNIQUE (medio_uuid, request_key);
COMMIT;
