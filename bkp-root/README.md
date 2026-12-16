# bkp-root

Base project for Springboot 4 applications.
This project was generated with [Spring boot 4](https://spring.io/projects/spring-boot)

## API migration note for 2.0.0

Country identifiers and the `countryId` references accepted/returned by city, region, and enterprise endpoints use UUIDs. Existing PostgreSQL installations must apply [`docs/migrations/V20261130__country_uuid.sql`](docs/migrations/V20261130__country_uuid.sql) before deploying this release. The migration retains legacy integer keys temporarily for catalog entities that have not yet moved to UUID.

## Prerequisites
To ensure compatibility and prevent runtime errors, the following versions are mandatory:
* **JDK:** version 25
* **Gradle:** version 9.2.1

## Línea base de compilación Booking

Revisión local del 2026-12-09: Java `25` y Gradle Wrapper `9.2.1`. `settings.gradle` declara `bkp-root-services`, `bkp-root-core`, `bkp-root-client` y `bkp-root-vo`. El grafo declarado es `services -> core`, `core -> client, vo` y `client -> vo`. Las dependencias `api` exponen tipos transitivamente y deben revisarse antes de cambiar el grafo.

El build aplica scripts corporativos remotos desde `HEAD` y un BOM con versión `latest`. Las pruebas de la ejecución local del 2026-12-09 registraron Spring Boot `4.1.2` y Spring `7.0.9`; estas versiones observadas no sustituyen la matriz corporativa aprobada ni garantizan reproducibilidad futura. `./gradlew test` ejecutó además la tarea `integrationTest` en los módulos que la configuran; confirmar su política de ejecución en CI con CF. Los secretos y variables por ambiente se suministran fuera del repositorio.

## Getting Started

### Cloning and Setup
1.  **Clone the repository:**
    ```bash
    git clone git@bitbucket.org:corporacionfavorita/bkp-root-root.git
    ```
2.  **Install dependencies:**
    Run the following command from the project root to clean and build:
    ```bash
    ./gradlew clean build
    ```

## Environments and Profiles
The framework supports dynamic configurations via Spring profiles. You can run the application using any of the following methods:

|                          | Command                                            |
|:-------------------------|:---------------------------------------------------|
| **Linux/macOS**          | `export SPRING_PROFILES_ACTIVE='CONSOLA'`          |
| **Windows**              | `set SPRING_PROFILES_ACTIVE='CONSOLA'`             |
| **Environment Variable** | `SPRING_PROFILES_ACTIVE=CONSOLA`                   |
| **Gradle (Dev)**         | `SPRING_PROFILES_ACTIVE=CONSOLA ./gradlew bootRun` |

> **Note:** To set environment variables permanently, use `export SPRING_PROFILES_ACTIVE='CONSOLA'` (Linux/macOS) or `set SPRING_PROFILES_ACTIVE='CONSOLA'` (Windows).

## Security and Client Configuration
To properly integrate security (Keycloak):
1.  **Request:** Manage the creation of your `clientId` by following the guidelines on [this Confluence page](https://favorita.atlassian.net/wiki/spaces/KEY/pages/2556198982/KEY-+Solicitar+creaci+n+client+id).
2.  **Integration:** Include the `clientId` credentials in the corresponding `.yaml` configuration files for your environment.

## Monitoring and Quality
* **Swagger API:** Access the interactive API documentation:
    * [PRE swagger](https://aplpre.favorita.ec/bkpServices/swagger-ui/index.html)
    * [Local swagger](http://localhost:8080/bkpServices/swagger-ui/index.html)


* **Actuator (Health Check):** Verify service health using the following endpoint:
    * [PRE actuator/health](https://aplpre.favorita.ec/bkpServices/actuator/health)
    * [Local actuator/health](http://localhost:8080/bkpServices/actuator/health)


* **Security (OWASP):** To run the dependency vulnerability analysis, use:
    ```bash
    ./gradlew dependencyCheckAnalyze
    ```
