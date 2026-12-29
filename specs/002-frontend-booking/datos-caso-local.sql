-- Datos sintéticos para la base local aislada del caso transversal.
-- El esquema lo genera Hibernate; este archivo solo inserta datos de ejemplo.
BEGIN;
DO $$
BEGIN
    IF current_database() <> 'booking_demo_20261222' THEN
        RAISE EXCEPTION 'Este archivo solo puede ejecutarse en booking_demo_20261222';
    END IF;
    IF EXISTS (SELECT 1 FROM public.ssbkptpais WHERE country_uuid = 'b86d9db3-c8f3-4e0e-90af-984ab95c1a21')
       OR EXISTS (SELECT 1 FROM public.ssbkptempresa WHERE enterprise_uuid = '61b795f4-3a51-4602-9b93-349b93d3e815') THEN
        RAISE EXCEPTION 'El caso local ya existe; revisa los datos antes de repetir';
    END IF;
END $$;

INSERT INTO public.ssbkptpais
    (country_uuid, created_by_user, created_date, status, version, code, name, "phoneCode")
VALUES
    ('b86d9db3-c8f3-4e0e-90af-984ab95c1a21', 'caso-local', current_timestamp, true, 0, 'EC-DEMO', 'Ecuador demostración', '+593');

INSERT INTO public.ssbkptempresa
    (enterprise_uuid, created_by_user, created_date, status, version, company_name,
     "complaintsLimitAnswerTime", "goalSurveys", "npsGoalEnterprise", "npsGoalEstablishment", phone, country_uuid)
VALUES
    ('61b795f4-3a51-4602-9b93-349b93d3e815', 'caso-local', current_timestamp, true, 0, 'Empresa demostración',
     0, 0, 0, 0, '0000000000', 'b86d9db3-c8f3-4e0e-90af-984ab95c1a21');
COMMIT;
