# Guía TDD de validación para modularización Booking

Guía para DEV-01 y el método que se repite después. No se ejecutaron pruebas al preparar el plan.

## Prerrequisitos DEV-01
- Acceso a `../bkp-root` y dependencias corporativas.
- JDK según matriz aprobada; repo documenta JDK 25.
- Gradle Wrapper 9.2.1, PostgreSQL de prueba y configuración sin secretos versionados.
- Confirmar tarea Gradle de integración: source set depende parcialmente de script remoto.
- El frontend no necesita cambios para validar límites Java.

## RED → GREEN → REFACTOR
1. Elegir requisito/criterio aprobado del DEV.
2. Escribir primero prueba de regla, contrato o frontera.
3. Ejecutar y confirmar fallo esperado (RED), descartando fallo de entorno.
4. Implementar el cambio mínimo (GREEN).
5. Correr prueba objetivo y regresión del módulo.
6. Refactorizar manteniendo verde.
7. Registrar trazabilidad requisito → prueba → código y estado.

## Niveles de validación
1. Unitarias: reglas puras/casos de uso; denegaciones y capacidad+alcance.
2. Arquitectura: reglas automáticas tras verificar herramienta compatible; capturar excepciones heredadas.
3. Integración: repositorios, mapeos, restricciones y transacciones. H2 puede servir a pruebas rápidas, no sustituye PostgreSQL para semánticas del motor.
4. Contrato: Keycloak, WS CF, archivos, correo/Flux y Gateway conforme a acuerdos aprobados; marcar mocks.
5. Sistema/E2E: recorridos críticos con datos de prueba y denegaciones.

## Comandos de referencia
Desde repo backend:
```powershell
Set-Location ..\bkp-root
.\gradlew.bat test
.\gradlew.bat :bkp-root-core:test
.\gradlew.bat :bkp-root-services:test
```
Confirmar el nombre de tarea de integración antes de fijarlo (candidato `integrationTest`). Reservas/bloqueos/idempotencia requieren PostgreSQL compatible con CI.

## Evidencia esperada
- DEV-01: build reproducible, mapa de módulos, baseline y al menos una frontera testada rojo/verde; CI ejecuta tareas acordadas.
- DEV-02..09: pruebas primero para identidad, catálogo, inventario, precio, campaña y cotización; seleccionar/cotizar no ocupa inventario.
- DEV-10: PostgreSQL real para concurrencia, capacidad, reintento idempotente, cambios/cancelación según reglas aprobadas.
- DEV-11..16: pruebas de plan idempotente, ejecución, efectos externos, finanzas, alcance en reportes e IA si aprobada.
- DEV-17: aceptación, carga y recuperación contra criterios aprobados; mocks no completan integración externa.

No fija reglas pendientes de fechas, zona, precios, cancelación, claims, migraciones o despliegue. El recorrido vertical de §13 es referencia arquitectónica propuesta, no alcance aprobado.

## Control parcial de fronteras de dominio

Desde `bkp-root`, ejecutar `./gradlew.bat :bkp-root-core:test --tests '*ModuleBoundariesTest' --no-daemon`. El control revisa referencias directas a repositorios y paquetes internos entre dominios en `client` y `core`, junto con el grafo Gradle y las comprobaciones de DTO y controladores. El inventario de excepciones est? en `bkp-root-core/src/test/resources/architecture/legacy-boundaries.txt`; mantenerlo no equivale a aprobarlo. Consultar el alcance y las limitaciones en [module-boundaries.md](contracts/module-boundaries.md).
