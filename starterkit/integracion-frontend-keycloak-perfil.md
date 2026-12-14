# Integración frontend: Keycloak y perfil de usuario

**Estado:** guía para pruebas locales, basada en el código actual. El flujo con Angular y un token real aún requiere validación de extremo a extremo. La asignación de roles locales y la evaluación de permisos y alcances todavía no están implementadas.

## 1. Responsabilidades y alcance

- Keycloak administra las credenciales y autentica al usuario.
- Angular obtiene el access token y lo envía al backend.
- El backend valida el token, reconoce al usuario por su `sub` y consulta o crea el perfil en PostgreSQL.
- PostgreSQL conserva el UUID interno, el perfil y el vínculo con la identidad de Keycloak.
- Durante esta etapa, `ADMIN` de Keycloak permite administrar los endpoints de roles existentes. Los roles de negocio se guardan en PostgreSQL; todavía no se asignan a usuarios ni conceden permisos.

El backend deberá verificar los permisos de cada operación cuando se implemente la autorización local. La interfaz puede usar permisos para presentar opciones, pero no es la fuente de autorización.

## 2. Configuración local

| Dato | Valor |
|---|---|
| Frontend | `http://localhost:4200/starter` |
| Keycloak | `http://localhost:8082` |
| Realm | `booking` |
| Cliente | `angular-client` |
| Flujo | Authorization Code con PKCE `S256` |
| Base de la API | `http://localhost:8080/bkpServices/api/v1` |
| Endpoint de perfil | `POST /me/profile` |

`angular-client` es público: Angular no debe contener un secreto de cliente. Las direcciones mostradas son para el entorno local y deben configurarse por entorno.

El endpoint de perfil está disponible únicamente con el perfil Spring `CONSOLA` y `bkp.catalog.local-keycloak-enabled=true`. Para otros entornos hay que configurar y validar la seguridad correspondiente.

## 3. Flujo después del login

```mermaid
sequenceDiagram
    actor U as Usuario
    participant F as Angular
    participant K as Keycloak
    participant B as Backend
    participant D as PostgreSQL
    U->>F: Solicita ingreso
    F->>K: Login con PKCE
    K-->>F: Access token
    F->>B: POST /me/profile con Bearer token
    B->>B: Valida token y obtiene sub
    B->>D: Busca por identidad de Keycloak
    alt Perfil nuevo
        B->>D: Crea usuario sin roles internos
        B-->>F: 201 y perfil
    else Perfil activo existente
        B-->>F: 200 y perfil existente
    else Perfil inactivo o conflicto
        B-->>F: Respuesta de error
    end
```

1. Completar la autenticación en Keycloak.
2. Obtener el **access token** y comprobar que la sesión sigue vigente.
3. Llamar a `POST /me/profile` y esperar la respuesta.
4. Con `200` o `201`, guardar el perfil en el estado de la aplicación y continuar.
5. Ante un error, bloquear la inicialización local y mostrar el mensaje apropiado.
6. Al cerrar sesión, limpiar el perfil local y cerrar la sesión con la biblioteca de Keycloak.

No usar `POST /users` para el alta automática después del login. El endpoint administrativo y el endpoint del usuario autenticado tienen propósitos diferentes.

## 4. Contrato del endpoint

```http
POST http://localhost:8080/bkpServices/api/v1/me/profile
Authorization: Bearer <ACCESS_TOKEN>
```

**Cuerpo:** vacío. El frontend no envía `sub`, `identitySubject`, UUID de usuario, roles, `companyCode`, `busy` ni campos de auditoría.

### Respuestas satisfactorias

- `201 Created`: se creó un perfil local nuevo.
- `200 OK`: ya existía un perfil vinculado y activo; el backend lo devuelve sin actualizarlo.

Ambas respuestas tienen la misma estructura. Ejemplo ilustrativo:

```json
{
  "id": "01a23e12-475f-7646-a8c4-2e5c81976880",
  "version": 0,
  "username": "dnaranjo",
  "email": "dnaranjo@test.com",
  "name": "Daniel Naranjo",
  "busy": false,
  "identitySubject": "51e2f7c1-4b00-4552-8a64-5ec1ec651803",
  "audit": {
    "status": true,
    "createdByUser": "51e2f7c1-4b00-4552-8a64-5ec1ec651803",
    "createdDate": "2026-12-04T15:00:00Z",
    "lastModifiedByUser": "51e2f7c1-4b00-4552-8a64-5ec1ec651803",
    "lastModifiedDate": "2026-12-04T15:00:00Z"
  }
}
```

Los UUID y las fechas son de ejemplo. `id` es el UUID interno de PostgreSQL; `identitySubject` es el identificador externo de Keycloak. No son intercambiables.

El perfil no incluye roles ni permisos efectivos. El backend tampoco sincroniza automáticamente nombre o correo en cada login.

### Modelo TypeScript

```typescript
export interface AuditInfo {
  status: boolean;
  createdByUser: string;
  createdDate: string;
  lastModifiedByUser: string | null;
  lastModifiedDate: string | null;
}

export interface UserProfile {
  id: string;
  version: number;
  username: string;
  email: string;
  name: string;
  busy: boolean;
  identitySubject: string | null;
  audit: AuditInfo;
}
```

La identidad es nullable en el DTO compartido porque pueden existir usuarios administrativos antiguos sin vincular. El perfil resuelto mediante el flujo nuevo utiliza un `sub` validado.

## 5. Integración Angular de referencia

Adaptar rutas de importación, inyección y configuración de entorno a la versión y estructura del frontend. El ejemplo presupone que un interceptor ya añade el access token al backend.

```typescript
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserProfile } from './user-profile';

@Injectable({ providedIn: 'root' })
export class CurrentUserService {
  private readonly http = inject(HttpClient);
  private readonly api = 'http://localhost:8080/bkpServices/api/v1';

  resolveProfile(): Observable<HttpResponse<UserProfile>> {
    return this.http.post<UserProfile>(
      `${this.api}/me/profile`,
      null,
      { observe: 'response' }
    );
  }
}
```

Pseudocódigo de inicialización:

```typescript
await loginConKeycloak(); // Adaptar a la biblioteca existente.

const response = await firstValueFrom(currentUserService.resolveProfile());

if (!response.body) {
  throw new Error('El backend no devolvió el perfil');
}

currentUserStore.setProfile(response.body);
continuarALaAplicacion();
```

`loginConKeycloak`, `currentUserStore` y `continuarALaAplicacion` son nombres ilustrativos. No se ha revisado el código del frontend para determinar sus puntos de integración concretos.

### Interceptor y sesión

- Añadir `Authorization: Bearer <access_token>` únicamente a la API configurada.
- Utilizar el **access token**, no el ID token.
- Renovar el token mediante la biblioteca de Keycloak antes de su vencimiento; si no es posible, volver al login.
- No poner tokens en URL, registros ni mensajes; evitar guardarlos manualmente en `localStorage`.
- El frontend no debe crear ni enviar permisos como fuente de autorización.

## 6. Claims que necesita el backend

| Claim del access token | Uso al crear el perfil |
|---|---|
| `sub` | `identitySubject`, máximo 255 caracteres. |
| `preferred_username` | `username`. |
| `email` | `email`. |
| `name` | `name`. |

Los tres datos de perfil deben ser textos no vacíos y de hasta 1024 caracteres para un usuario nuevo. `busy` se establece en `false` en el backend. Para un usuario ya vinculado, la búsqueda por `sub` ocurre antes de validar los demás datos de creación.

Los claims deben estar presentes en el **access token**. En esta etapa un login no actualiza automáticamente un perfil ya existente.

## 7. Errores y comportamiento de interfaz

El cuerpo de error puede ser transformado por los manejadores globales. Estos códigos describen las respuestas previstas en el código; su formato final debe verificarse y formalizarse en OpenAPI. No comparar cadenas literales del mensaje como contrato.

| HTTP | Causa posible | Comportamiento recomendado |
|---|---|---|
| 400 | Dato de identidad o claim requerido ausente o inválido. | Informar perfil incompleto y solicitar revisión administrativa. |
| 401 | Token ausente, inválido o vencido. | Renovar si es posible o volver al login. |
| 403 | Perfil local inactivo u otra denegación de seguridad. | No continuar al área protegida; informar acceso denegado. |
| 409 | Identidad duplicada o coincidencia con nombre/correo de un perfil existente. | Solicitar revisión administrativa; no vincular automáticamente. |
| 503 | Falta el índice único de identidad requerido en la base. | Mostrar indisponibilidad y avisar al equipo backend. |
| 5xx | Fallo del servicio o la base. | Mostrar error temporal y permitir reintento controlado. |

No tratar un `403` necesariamente como perfil inactivo: puede proceder de otra validación de seguridad. No reenviar solicitudes de alta indefinidamente.

## 8. Usuario existente sin vínculo

Si hay un usuario con `identity_subject` vacío y con el mismo nombre o correo que el token, el endpoint devuelve conflicto para revisión. No usa `created_by_user` para inferir la identidad y no enlaza automáticamente por correo o nombre.

La vinculación administrativa segura aún debe definirse e implementarse. Para una prueba con una base preparada sin esa fila, el primer acceso deberá crearla; el frontend no debe eliminar datos de usuario para resolver un conflicto.

## 9. Roles disponibles y pendientes

Los endpoints administrativos actuales de roles son:

```text
GET    /api/v1/roles
GET    /api/v1/roles/{id}
POST   /api/v1/roles
PUT    /api/v1/roles/{id}
DELETE /api/v1/roles/{id}?version=...
```

Todos usan actualmente el control administrativo global del backend, que reconoce `ADMIN` de Keycloak. Ejemplo de creación:

```http
POST /bkpServices/api/v1/roles
Authorization: Bearer <ACCESS_TOKEN>
Content-Type: application/json
```

```json
{
  "roleName": "GESTOR_INVENTARIO",
  "enterpriseId": "UUID-DE-LA-EMPRESA"
}
```

Todavía no existen en este flujo la asignación de roles a usuarios, los permisos efectivos, las capacidades ni los alcances por empresa o filial. Crear un rol local no lo asigna al usuario ni modifica Keycloak. El frontend puede ocultar opciones según su información disponible, pero el backend debe decidir el acceso.

Cuando se implementen permisos, la unión deberá conservar cada par permiso–alcance: un permiso de una concesión no se extiende a una organización habilitada solamente por otra concesión. «Todas» significa todas las organizaciones autorizadas. Estas reglas se aplicarán también a opciones, filtros, conteos, exportaciones, calendarios y notificaciones.

## 10. CORS y verificación desde navegador

Postman no aplica CORS como el navegador. Hay que verificar las solicitudes de Angular desde `http://localhost:4200`, incluido el preflight `OPTIONS`, hacia `http://localhost:8080`. El comportamiento completo de CORS y seguridad para este endpoint todavía no se ha validado con Angular.

Ante un error, proporcionar al backend la URL sin credenciales, el método, el estado HTTP y el mensaje del navegador. No compartir el token ni el encabezado `Authorization`.

## 11. Casos para aceptación conjunta

| Caso | Resultado previsto |
|---|---|
| Primera llamada con token válido y perfil inexistente | `201`, perfil creado sin roles internos. |
| Segunda llamada del mismo usuario | `200`, mismo UUID y auditoría sin cambios. |
| Dos solicitudes simultáneas para el mismo usuario | Un solo perfil; comprobarlo con PostgreSQL real. |
| Token ausente, inválido o expirado | No se crea perfil. |
| Usuario local inactivo | No continuar al área protegida. |
| Nombre o correo de un usuario existente sin vínculo | Conflicto para revisión. |
| Claim requerido ausente | Alta rechazada de forma controlada. |
| Usuario sin `ADMIN` intenta administrar roles | Backend rechaza la operación. |
| Navegador realiza preflight y POST | Validar CORS y respuesta real. |

La implementación fue compilada; estas pruebas y la integración de extremo a extremo siguen pendientes.
