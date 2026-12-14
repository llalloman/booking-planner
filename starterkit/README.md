# Spike-Angular-pro
Spike Angular Admin Dashboard

## Entorno local de CF Media

- Repositorio frontend existente de Booking Planner. La configuración de desarrollo está en `src/environments/environment.development.ts`; `environment.ts` corresponde a producción y necesita valores públicos por ambiente aprobados. No colocar secretos en archivos Angular ni en el repositorio.
- Línea base inspeccionada el 2026-12-09: Node `v24.22.1`, npm `11.19.1`; `package.json` declara Angular 22.2.x y TypeScript 6.0.x. La matriz definitiva de Node/npm y su validación en CI siguen pendientes de aprobación.
- Instalar dependencias según `package-lock.json` con `npm ci`; iniciar con `npm start`, ejecutar pruebas con `npm test -- --watch=false` y generar el build con `npm run build`.
- El acceso local utiliza Keycloak y el perfil del backend. Consultar `docs/keycloak-local.md`; las direcciones y roles de otros ambientes requieren confirmación. Las vistas demo y los archivos `docs/sdd-mocks/` no constituyen integración real.
- El proyecto utiliza Jasmine/Karma y conserva la guía local `.agents/skills/angular-developer/SKILL.md`. El entorno de CI y su navegador de pruebas requieren validación.
