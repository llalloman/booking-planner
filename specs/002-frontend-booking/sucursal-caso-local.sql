-- Datos de ejemplo para el contexto del caso; Hibernate crea las tablas.
BEGIN;
DO $$
BEGIN
    IF current_database() <> 'booking_demo_20261222' THEN
        RAISE EXCEPTION 'Este archivo solo se permite en booking_demo_20261222';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.ssbkptempresa
                   WHERE enterprise_uuid = '61b795f4-3a51-4602-9b93-349b93d3e815' AND status = true)
       OR EXISTS (SELECT 1 FROM public.ssbkptsucursal
                  WHERE subsidiary_uuid = 'bd738644-a852-4892-bcb6-9542ea766392') THEN
        RAISE EXCEPTION 'Empresa ausente o sucursal ya existente';
    END IF;
END $$;
INSERT INTO public.ssbkptsucursal
    (subsidiary_uuid, enterprise_uuid, code, name, status, version, created_by_user, created_date)
VALUES
    ('bd738644-a852-4892-bcb6-9542ea766392', '61b795f4-3a51-4602-9b93-349b93d3e815',
     'SUC-DEMO', 'Sucursal demostracion', true, 0, 'caso-local', current_timestamp);
COMMIT;
