-- Complementa las columnas generadas por Hibernate exclusivamente en la base de demostración vacía de capacidades.
BEGIN;
DO $$
BEGIN
    IF current_database() <> 'booking_demo_20261222' THEN
        RAISE EXCEPTION 'Esta operación solo se permite en booking_demo_20261222';
    END IF;
    IF EXISTS (SELECT 1 FROM public.ssbkptcapacidadinventario) THEN
        RAISE EXCEPTION 'Existen capacidades; revisar duplicados y estado antes de instalar las restricciones';
    END IF;
END $$;
ALTER TABLE public.ssbkptcapacidadinventario
    ADD CONSTRAINT uk_capacity_period_request UNIQUE (periodo_uuid, request_key),
    ADD CONSTRAINT uk_capacity_period_variant_unit UNIQUE (periodo_uuid, variante_uuid, unit_uuid);
COMMIT;
