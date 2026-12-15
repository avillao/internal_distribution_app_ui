# Handoff — Pantallas de administración de Aplicaciones

Bitácora del trabajo de un agente anterior sobre las pantallas de administración. Se conserva como historial; el contexto vigente está en `CLAUDE.md` y, si algo aquí contradice al código, manda el código.

> Actualizado 2026-12-14: logout, refresh automático, branch `prd` de punta a punta, `artifactId` devuelto al crear, renderizado solo cliente y sidebar sin "Permisos".

## Contexto del proyecto

- Next.js 16 (App Router) + React 19 + TypeScript + Bootstrap 5.3 (SCSS) + CSS Modules.
- Alias `@/*` -> `./src/*`.
- Backend en `http://localhost:53400` (`NEXT_PUBLIC_AUTH_BASE_URL`). Swagger en `/api-docs`.
- Cliente HTTP: `src/shared/api/clients/authClient.ts` (axios con `withCredentials`).
- Respuestas del backend envueltas en `ResponseDTO<T>`: `{ message, status, error: boolean, data }`.
- No hay tests ni linter. Verificación: `npx tsc --noEmit` y `npx next build`.

## Objetivo de la sesión

Crear las pantallas de administración en `/dashboard/admin` para **aplicaciones** (visualización, creación y modificación). Los artefactos quedan para una fase posterior. Priorizar campos que existan realmente en los modelos/DTOs del backend.

## APIs del backend

### Convenciones generales

- Base URL: `NEXT_PUBLIC_AUTH_BASE_URL` (`.env` → `http://localhost:53400`).
- Swagger/OpenAPI: `http://localhost:53400/api-docs` (JSON en la misma URL).
- Todas las respuestas (éxito y error de negocio) vienen envueltas:

```ts
interface ResponseDTO<T> {
  message: string;
  status: number;
  error: boolean;
  data: T;
}
```

- Los clientes deben revisar `error === true` y lanzar `Error(message)`; ver `bffData()` en `src/features/*/services/*Client.ts`.
- Seguridad declarada en OpenAPI: `bearer-key` (HTTP bearer, JWT). El frontend usa cookies (`withCredentials: true`), no adjunta el header manualmente.
- Cliente axios compartido: `src/shared/api/clients/authClient.ts` → `createHttpClient(baseURL)` con `withCredentials: true`.
- `src/shared/api/core/httpClient.ts` tiene un interceptor que ante un 401 llama una vez a `/auth/refresh` y reintenta la petición; si el refresh falla, redirige a `/login`.

### Endpoints de autenticación

| Método | Ruta | Entrada | Salida |
|---|---|---|---|
| `POST` | `/auth/login` | `LoginDTO` (`username`, `password`) | `ResponseDTO<string>` (tokens en cookies) |
| `POST` | `/auth/refresh` | cookie `refresh_token` (opcional) | `ResponseDTO<string>` |
| `GET` | `/auth/me` | — | `ResponseDTO<UserClaimDTO>` |

Notas:
- `authService.login()` envía `URLSearchParams` como body (`application/x-www-form-urlencoded`); el swagger documenta `LoginDTO` como query (`body` in query). Verificar contra el backend real si falla.
- `AuthService` usa un patrón singleton basado en prototipo (`AuthService.prototype.getInstance()`), poco convencional. Instanciarlo así en hooks/servicios.
- `authService.logout()` llama `POST /auth/logout`; el BFF cierra la sesión en Keycloak y borra las cookies. El header tiene el botón "Cerrar sesión".
- `src/proxy.ts` está activo (Next 16 lo usa en lugar de `middleware.ts`): redirige `/dashboard/*` a `/login` sin cookie `access_token`.

### Endpoints de administración de aplicaciones

| Método | Ruta | Parámetros / Body | Respuesta |
|---|---|---|---|
| `GET` | `/api/admin/application` | query `ApplicationFilterDTO`: `name?`, `enabled?`, `packageName?` | `ResponseDTO<Application[]>` |
| `GET` | `/api/admin/application/{applicationCode}` | path `applicationCode` | `ResponseDTO<Application>` |
| `POST` | `/api/admin/application` | body `ApplicationCreateDTO` | `ResponseDTO<string>` |
| `PATCH` | `/api/admin/application/{applicationCode}` | path + body `ApplicationUpdateDTO` | `ResponseDTO<string>` |

Notas:
- El parámetro `inputFilters` del listado es **obligatorio** en swagger; enviar la query aun vacía (`/api/admin/application` sin `?` funcionó vía cliente). `buildQuery()` omite `undefined/null/""`.
- `PATCH` es parcial: solo se envían `name`, `description`, `enabled`. El backend no actualiza `applicationCode` ni `packageName`.

### Endpoints de administración de artefactos

| Método | Ruta | Entrada | Respuesta |
|---|---|---|---|
| `POST` | `/api/admin/artifact` | body `ArtifactCreateDTO` | `ResponseDTO<string>` |
| `GET` | `/api/admin/application/{resourceApplicationCode}/artifact` | path + query `ArtifactFilterDTO` (`enabled?`) | `ResponseDTO<ArtifactInfoDTO[]>` |
| `GET` | `/api/admin/application/{resourceApplicationCode}/artifact/{artifactCode}` | path | `ResponseDTO<ArtifactInfoDTO>` |
| `POST` | `/api/admin/application/{resourceApplicationCode}/artifact/{artifactCode}` | path + `multipart/form-data` campo `file` | `ResponseDTO<string>` |

### Endpoints públicos (catálogo, referencia)

| Método | Ruta | Respuesta |
|---|---|---|
| `GET` | `/api/application` | `ResponseDTO<Application[]>` |
| `GET` | `/api/application/{application_code}/detail` | `ResponseDTO<ApplicationDetail>` |
| `GET` | `/api/application/{resourceApplicationCode}/artifact/latest` | `ResponseDTO<ArtifactInfoDTO>` |

`ApplicationDetail` añade `branches: ("qa"|"prd")[]` y `platforms: ("android"|"ios")[]`. Es la fuente natural para conocer plataformas/branches reales de una app (hoy solo se usa en el catálogo, no en admin).

### Modelos / DTOs usados

`Application`:
```ts
{ applicationCode, name, description?, packageName, enabled, created, updated }
```

`ApplicationCreateDTO` (required: applicationCode, name, description, packageName):
- `applicationCode`: patrón `^[A-Za-z][A-Za-z\d_]*$`
- `name`: patrón `^[\w ]+$`
- `description`: 10–255 caracteres, permite acentos y `. , : - _ ' "`
- `packageName`: patrón `^([A-Za-z][A-Za-z\d_]*\.)+[A-Za-z][A-Za-z\d_]*$`

`ApplicationUpdateDTO` (solo estos campos):
- `name?`, `description?`, `enabled?`

`ApplicationFilterDTO`:
```ts
{ name?: string; enabled?: boolean; packageName?: string }
```

`ArtifactCreateDTO` (required: version, applicationCode, platform, branch):
- `version`: patrón `^(\d+\.){1,2}\d+$`
- `applicationCode`: `^[A-Za-z][A-Za-z\d_]*$`
- `platform`: `android` | `ios`
- `branch`: `qa` | `prd`

`Artifact` / `ArtifactInfoDTO`:
```ts
{ resourceApplicationCode, artifactId, applicationCode, version, branch, platform, enabled, created, updated, binaryDetail? }
```
- `branch`: `qa` | `prd` en todo el contrato (JSON, roles y `resourceApplicationCode`).
- `platform`: `android` | `ios`.
- `resourceApplicationCode` tiene formato `{applicationCode}.{platform}.{branch}` (ej. `gdn_interno.android.qa`).
- `binaryDetail`: `{ filename, type, filesize, keypath, url }`.

## Manejo de roles y autenticación

### Origen de los roles

- El login devuelve JWT en cookies (`access_token`, `refresh_token`).
- El backend expone `GET /auth/me` → `UserClaimDTO`:
  ```ts
  { username: string; name: string; email: string; roles: string[] }
  ```
  El frontend **no decodifica el JWT** para roles en el flujo actual: `useAuth().me()` llama `/auth/me` y usa `user.roles` directamente. (El JWT contiene los roles en `resource_access["<client_id>"].roles`; `AuthToken` en `models/login.ts` lo tipa, pero no se usa en el flujo.)
- Store global Zustand en `src/shared/hooks/useStore.ts`:
  ```ts
  { username?, name?, email?, isAuthenticated, roles: string[], setUserData, setIsAuthenticated, setRoles }
  ```
  Es estado en memoria: se pierde al recargar. No hay persist middleware.

### Flujo de login y redirección

1. `login/body.tsx` (Formik) llama `login(username, password, "/dashboard")`.
2. `useAuth().login()`:
   - Limpia la sesión local previa (`clearSession()`).
   - `authService.login()` → `POST /auth/login`.
   - `setIsAuthenticated(true)`.
   - `router.push("/dashboard")`.
3. `AuthHydrator` (envuelve el contenido en `src/app/dashboard/layout.tsx`) llama `me()` → `GET /auth/me` cuando `sessionStatus === "idle"` (tras login o recarga) y guarda usuario, roles e `isAuthenticated`. Hasta `ready` muestra "Cargando sesión..."; si falla → `/login`.
4. `/dashboard` redirige con `getHomePath(roles)` (`src/shared/utils/session.ts`): `admin` → `/dashboard/admin` (que a su vez redirige a aplicaciones), `user_*` → `/dashboard/catalogo`, si no → `/login`.
5. Guardas de cliente en `AdminDashboardShell`: `/dashboard/admin/*` exige `admin`; `/dashboard/catalogo/*` exige `user_qa` o `user_prd`. Si no, → `/dashboard`.

### Convenciones de roles

- **Administrador**: rol exacto `admin`.
- **Usuario/cliente**: roles con prefijo `user_`.
- Formato de permiso por aplicación: `user_{applicationCode}_{branch}` donde `branch ∈ {qa, prd}`.
  - Ejemplo: `user_gdn_interno_qa`.
- Helpers en `src/shared/utils/roles.ts`:
  - `getApplicationPermissions(roles)` → `{ applicationCode, branch }[]`.
  - `hasApplicationPermission(roles, applicationCode, branch)`.
  - `getAccessibleApplicationCodes(roles)`.
  - `getAccessibleBranches(roles, applicationCode)`.
- El catálogo usa `getAccessibleApplicationCodes` para filtrar `GET /api/application`.

### Roles en el layout de administración

- `AdminDashboardShell` muestra el sidebar en rutas `/dashboard/admin/*` (los roles ya están cargados cuando se renderiza).
- El colapso se persiste en `localStorage` con la clave `admin-sidebar-collapsed`.

## Archivos creados/modificados

### Feature nueva: `src/features/admin-applications/`

- `models/application.ts` — `AdminApplication`, `AdminApplicationCreateDTO`, `AdminApplicationUpdateDTO`, `AdminApplicationFilterDTO`.
- `services/adminApplicationsClient.ts`
  - `fetchAdminApplications(filters)`, `fetchAdminApplication(code)`, `createAdminApplication(payload)`, `updateAdminApplication(code, payload)`.
  - Usa `bffRequest()`/`buildQuery()` de `src/shared/api/core/bff.ts` (desempaqueta `ResponseDTO` y expone el `message` del backend también en respuestas no-2xx).
- `hooks/useAdminApplications.ts` — lista + filtros + loading/error + `refresh`.
- `hooks/useAdminApplicationForm.ts` — `create`, `update`, `submitting`, `error`.
- `hooks/useAdminApplicationArtifacts.ts` — carga artefactos y calcula `latestByBranch`.
- `components/ApplicationsListCards.tsx` — listado en cards con búsqueda, filtros por estado, tarjeta "Nueva aplicación", sidebar de conteo.
- `components/ApplicationForm.tsx` — formulario crear/editar con secciones, validación HTML, switch de `enabled`, contador de caracteres y sidebar de vista previa.
- `styles/admin-applications-cards.module.css` — estilos del listado.
- `styles/admin-application-form.module.css` — estilos del formulario y estados de carga/error.

### Rutas nuevas

- `src/app/dashboard/admin/aplicaciones/page.tsx` — renderiza `ApplicationsListCards` (client).
- `src/app/dashboard/admin/aplicaciones/nueva/page.tsx` — `ApplicationForm mode="create"`.
- `src/app/dashboard/admin/aplicaciones/[applicationCode]/page.tsx` — carga la app con `fetchAdminApplication` y renderiza `ApplicationForm mode="edit"`; tiene estados de carga/error con el mismo estilo.
- `src/app/dashboard/admin/page.tsx` — sin cambios; sigue mostrando "Admin". **Pendiente** enlazar/rediseñar el dashboard raíz de admin.

### Layout / navegación modificados

- `src/app/dashboard/layout.tsx` — wrapper flex columna `minHeight: 100dvh`, header + body flex.
- `src/shared/components/dashboard/adminDashboardShell.tsx`
  - Estado `collapsed` persistido en `localStorage` (`admin-sidebar-collapsed`).
  - Muestra el sidebar en rutas `/dashboard/admin/*` salvo que haya roles cargados y ninguno sea `admin`.
- `src/shared/components/dashboard/adminSidebar.tsx`
  - Botón toggle con `aria-expanded`/`aria-controls`, colapsa a iconos.
  - Se añadió `Styles.sidebarHeaderRow`, `sidebarHeading`, `toggleButton`.
- `src/shared/styles/dashboard/admin-sidebar.module.css` — sidebar 230px, colapsado 76px, responsive móvil horizontal.
- `src/shared/styles/dashboard/dashboard.header.module.css` — se reescribió para el layout actual (header compacto, responsive).
- `docs/STYLE_GUIDE.md` — guía de estilo para replicar el diseño.

### Archivos eliminados

- `src/features/admin-applications/components/ApplicationsList.tsx` (tabla antigua, sin uso).
- `src/features/admin-applications/styles/admin-applications.module.css` (estilos de la tabla antigua).

### Feature `src/features/admin-artifacts/`

- `models/artifact.ts` — tipos, constantes de plataforma/branch, `buildResourceApplicationCode`, `compareVersions` (misma regla que `Artifact.compareTo`). Movido desde `admin-applications`.
- `models/searchParams.ts` — parseo de `applicationCode`/`platform`/`branch`/`upload` en las páginas.
- `services/adminArtifactsClient.ts` — list, detalle, crear y subir binario (multipart con progreso). Extrae `message` del `ResponseDTO` en respuestas no-2xx.
- `hooks/` — `useAdminArtifacts` (lista + `latestVersion`), `useAdminArtifact` (detalle), `useAdminArtifactForm` (crear → resolver id → subir).
- `components/` — `ArtifactsExplorer`, `ArtifactForm` (crear), `ArtifactDetail` (ver + subir/reemplazar binario), `BinaryDropzone`, `ArtifactSelectors`, `routes.ts`, `format.ts`.
- Estilos: reutiliza `admin-application-form.module.css` / `admin-applications-cards.module.css` para el chrome y añade `admin-artifacts.module.css` solo con piezas nuevas.
- Rutas: `/dashboard/admin/artefactos?applicationCode&platform&branch`, `/dashboard/admin/artefactos/nuevo?...`, `/dashboard/admin/artefactos/{resourceApplicationCode}/{artifactId}`.

## Decisiones de diseño

- Estilo basado en `docs/design/admin_list_application.html` y `docs/design/admin_view_application.html`, alineado al tamaño/tono del catálogo (`src/features/catalog/styles/catalog.module.css`).
- Listado en **cards** (no tabla) con últimas versiones por branch.
- Tipografía compacta: títulos 22–28px, cuerpo 11–12px, meta 9–10px.
- Paleta: fondo `#f8f9f6`, tarjetas `#fff`, bordes `#e5e8e1`, texto `#252824`, acento `#65a30d`, badges de estado `#dff5b8`/`#eceeea`.
- Evitar `vh` para alturas; usar flex. `min-height: 100dvh` solo en el wrapper raíz.
- Formulario con layout flex: tarjeta principal + aside de vista previa (240px, visible desde 1000px).
- En edición, `applicationCode` y `packageName` son de solo lectura (el backend no los actualiza).

## Limitaciones conocidas / pendientes

1. **Últimas versiones por branch**: la API de artefactos requiere `resourceApplicationCode` completo (`{code}.{platform}.{branch}`). El hook `useAdminApplicationArtifacts` consulta las 4 combinaciones (`android/ios` × `qa/prd`) con `Promise.allSettled`. Es correcto porque el BFF crea siempre esas 4 combinaciones para cada Application. Notas históricas:
   - No conoce las plataformas/branches reales de cada app (el detalle público `ApplicationDetail` las expone, pero es endpoint no-admin).
   - El listado admin no incluye un "último artefacto" por branch; solo por `resourceApplicationCode`.
   - **Mejorar**: obtener plataformas/branches reales y agrupar por branch + platform (mostrar por branch y, si aplica, separar Android/iOS). El usuario lo mencionó explícitamente como ajuste futuro.
2. **Artefactos**: implementados en `src/features/admin-artifacts/` (ver sección siguiente). Restricciones del BFF:
   - `POST /api/admin/artifact` crea el artefacto con `enabled=false` y devuelve el `artifactId` en `data`.
   - La versión debe ser mayor (comparación numérica por segmento) que la última del mismo `resourceApplicationCode`, incluidas las deshabilitadas.
   - No existe edición de metadatos ni forma de deshabilitar un artefacto. La única modificación es subir/reemplazar el binario, que pone `enabled=true`.
   - Binario: `.apk`/`.ipa` (`application/vnd.android.package-archive`, `application/x-itunes-ipa` u `octet-stream`), máx. 200MB.
3. **Sesión tras recarga**: resuelto. `AuthHydrator` llama a `/auth/me` en cada carga completa y el contenido del dashboard espera a `sessionStatus === "ready"`. Los guards por rol están en `AdminDashboardShell`.
4. **Dashboard raíz `/dashboard/admin`**: redirige a `/dashboard/admin/aplicaciones` mientras no exista una landing.
5. **Sección del sidebar** `Permisos`: se quitó hasta que exista la funcionalidad en el BFF.

## Verificación realizada

- `npx tsc --noEmit` → sin errores (última ejecución).
- `npx next build` → compila y genera rutas correctamente (verificado antes de los últimos retoques de estilos; repetir al continuar).

## Cómo continuar

1. Leer `CLAUDE.md` y `docs/STYLE_GUIDE.md`.
2. Revisar el swagger vivo en `http://localhost:53400/api-docs` (puede cambiar).
3. Para artefactos: implementar `src/app/dashboard/admin/artefactos/` y feature `src/features/admin-artifacts/` siguiendo el patrón de `admin-applications` (models/services/hooks/components/styles).
4. Resolver el agrupamiento de versiones por branch + platform.
5. Diseñar `/dashboard/admin` como landing con accesos y métricas reales (evitar datos inventados).
6. Ejecutar `npx tsc --noEmit` y `npx next build` antes de cerrar cambios.
