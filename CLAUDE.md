# internal_distribution_app_ui

Frontend de la plataforma de distribución interna. Contexto de dominio y del workspace en `../../CLAUDE.md`; contrato de API en `../internal_distribution_app_bff/CLAUDE.md`.

Stack: Next.js 16 (App Router) + React 19 + TypeScript strict, Bootstrap 5.3 (SCSS) + react-bootstrap + bootstrap-icons, CSS Modules, axios, Zustand, Formik.

Funcionalidad:
- Dos vistas como **pestañas en el header** (`src/shared/components/dashboard/header.tsx`): **Admin** (rol `admin`) y **Catálogo** (algún rol `user_*`). Un usuario con ambos roles ve las dos pestañas y cambia entre vistas.
- Admin: gestión de Applications, Artifacts y binarios.
- Catálogo: lista las apps a las que el usuario tiene acceso; en el detalle (`features/catalog/components/applicationDetail.tsx`) solo ofrece los branches permitidos y valida el rol `user_{code}_{branch}` antes de consultar o descargar la última versión. Esta validación es **solo de UX**: la autorización real la hace el BFF contra Keycloak.

La arquitectura por features y buena parte del código la construyó otro agente; su bitácora y convenciones están en `docs/HANDOFF.md` y `docs/AGENTS.md`.

## Comandos

```sh
npm install
npm run dev            # localhost:3000; requiere el BFF en NEXT_PUBLIC_AUTH_BASE_URL (.env, normalmente http://localhost:53400)
npx tsc --noEmit       # type-check
npx next build         # build completo (también valida tipos)
```

No hay lint, formatter ni tests configurados. No ejecutar `npm test`. Verificar siempre con `tsc` y `next build` antes de cerrar cambios.

## Estructura

- `src/app/` — rutas (capa fina, delega en features). Rutas en español:
  - `/login`
  - `/dashboard` → redirige por rol (`getHomePath` en `src/shared/utils/session.ts`)
  - `/dashboard/admin/aplicaciones[/nueva | /{applicationCode}]`
  - `/dashboard/admin/artefactos[?applicationCode&platform&branch]`, `/artefactos/nuevo`, `/artefactos/{resourceApplicationCode}/{artifactId}`
  - `/dashboard/catalogo`, `/dashboard/catalogo/detalle`
- `src/features/<feature>/` — `components/`, `hooks/`, `services/`, `models/`, `validators/`, `styles/`. Features: `auth`, `admin-applications`, `admin-artifacts`, `catalog`.
- `src/shared/` — `api/` (cliente axios, `bff.ts`), componentes del dashboard (header, sidebar, shell), hooks (`useStore` Zustand, `useAlert`), `utils/roles.ts`, estilos globales.
- `src/proxy.ts` — proxy de Next 16 (sucesor de `middleware.ts`): redirige `/dashboard/*` a `/login` si no hay cookie `access_token`.
- Alias `@/*` → `./src/*`.

## Patrones

- **API**: usar `authClient` (`src/shared/api/clients/authClient.ts`, axios con `withCredentials: true`) y envolver las llamadas con `bffRequest()` / `buildQuery()` de `src/shared/api/core/bff.ts`, que desempaquetan `ResponseDTO` y exponen el `message` del backend también en errores no-2xx. Los clientes de cada feature viven en `features/*/services/*Client.ts`.
- **Auth (actual)**: login propio vía API. El formulario de `/login` envía usuario y contraseña a `POST /auth/login` del BFF, que pide el token a Keycloak con credenciales directas (password grant) y lo devuelve como cookies HttpOnly; el front **no lee el JWT**. `AuthHydrator` (en `dashboard/layout.tsx`) llama `GET /auth/me` en cada carga completa y guarda usuario/roles en Zustand (`sessionStatus`: idle → loading → ready | error). El contenido del dashboard solo se renderiza en `ready`.
- **Auth (objetivo)**: migrar a **Authorization Code (con PKCE)**, con el login hospedado y administrado por Keycloak. Mientras tanto, no acoplar más código al formulario de login ni a `/auth/login`: el resto de la app debe depender solo de la sesión (`/auth/me` + store), para que el cambio quede acotado a `features/auth`, `proxy.ts` y los endpoints de auth del BFF.
- **Roles**: `admin` → portal admin. Catálogo con dos niveles: `user_qa` / `user_prd` (basta uno) permiten listar apps en el BFF; `user_{applicationCode}_{qa|prd}` permiten ver el detalle y descargar. Helpers en `src/shared/utils/roles.ts` (`getAccessibleApplicationCodes`, `hasApplicationPermission`, ...): solo interpretan los roles por app (ignoran `user_qa` / `user_prd`), y el catálogo muestra únicamente las apps con rol por app. Guards de cliente en `AdminDashboardShell`; la pestaña Catálogo aparece con cualquier rol `user_*` (`isCatalogUser`).
- **Artefactos**: `POST /api/admin/artifact` no devuelve el id; `useAdminArtifactForm` crea → resuelve el `artifactId` listando por versión → sube el binario (multipart con progreso). `compareVersions` en `features/admin-artifacts/models/artifact.ts` replica `Artifact.compareTo` del BFF.
- **Branch**: en rutas/roles es `qa` | `prd`; el BFF serializa `prod` en algunos JSON y el catálogo normaliza. No mezclar.
- **Estilos**: el estilo visual se aplica de forma consistente en todo el front; toda pantalla nueva debe seguirlo. Fuente original: `docs/design/index2.html` (style guide generado por el usuario); de ahí se derivó `docs/STYLE_GUIDE.md` (paleta verde, tipografía compacta, flexbox, sin `vh`, sin header/sidebar `fixed`). Reutilizar los CSS Modules existentes (`admin-application-form.module.css`, `admin-applications-cards.module.css`) antes de crear estilos nuevos. Bootstrap overrides en `src/shared/styles/bootstrap-custom.scss`.

## Documentación existente

- `docs/design/index2.html` — style guide original (fuente de verdad visual).
- `docs/STYLE_GUIDE.md` — guía visual derivada de `index2.html` con los patrones ya aplicados (leer antes de crear pantallas).
- `docs/design/admin_*.html` — maquetas de pantallas admin.
- `docs/HANDOFF.md` — bitácora del agente anterior: endpoints, DTOs, decisiones y pendientes.
- `docs/AGENTS.md`, `.github/agents/programador-tester.agent.md` — instrucciones para otros agentes; partes están desactualizadas (ver abajo).

## Skills

`.claude/skills/` contiene skills de terceros para Claude Code (`accessibility`, `frontend-design`, `next-best-practices`, `vercel-react-best-practices`, `vercel-composition-patterns`, `nodejs-best-practices`, `typescript-advanced-types`). Usarlas cuando apliquen; si una contradice este archivo o el `STYLE_GUIDE.md` (por ejemplo, `frontend-design` empuja hacia estéticas "distintivas"), **prima el estilo del proyecto**.

Si hay conflicto entre esos documentos y el código, **el código manda**. Discrepancias ya conocidas:
- El BFF ya expone `POST /auth/logout`, pero `authService.logout()` en el front sigue vacío.
- `AuthHydrator` no decodifica el JWT (usa `/auth/me`).
- `proxy.ts` sí está activo (Next 16).

## Pendientes conocidos

- Logout no implementado en el front; `tokenStorage.ts` (`clearTokens()` usa API de servidor) está sin uso.
- Interceptor 401 / refresh automático comentado en `src/shared/api/core/httpClient.ts`.
- Landing `/dashboard/admin` redirige a aplicaciones; la entrada "Permisos" del sidebar apunta a una ruta inexistente.
- Últimas versiones por plataforma × branch en el listado admin se obtienen probando combinaciones fijas (ver `useAdminApplicationArtifacts`).

## Convenciones

- Código en inglés; textos de UI y commits en español.
- Componentes client (`"use client"`) donde hay interacción; páginas finas.
- `AuthService` usa un singleton vía `AuthService.prototype.getInstance()` (poco convencional, mantener mientras no se refactorice).
- La validación de formularios es manual (sin Yup/Zod).
