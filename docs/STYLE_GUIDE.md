# Guía de estilo - Internal Distribution App UI

Esta guía documenta los patrones visuales usados en las pantallas de administración para replicarlos en nuevas vistas.

## Filosofía

- Diseño minimalista y editorial inspirado en el patrón "App Registry" (ver `docs/design/index2.html`, `docs/design/admin_list_application.html`).
- Paleta sobria con acento verde. Evitar gradientes llamativos y usar sombras sutiles.
- Tipografía compacta (más pequeña que la landing genérica), priorizando legibilidad.
- Uso preferente de flexbox; evitar `vh` para alturas, usar `min-height` solo cuando estrictamente necesario.
- Componentes client donde hay interacción, con estilos CSS Modules por feature.

## Tokens y colores

Basado en `src/shared/styles/bootstrap-custom.scss` y las referencias de diseño:

| Token / Uso | Valor | Comentario |
|---|---|---|
| Fondo general | `#f8f9f6` | Usado en páginas de admin/catalogo. |
| Superficie / tarjetas | `#ffffff` | Tarjetas blancas con borde. |
| Borde principal | `#e5e8e1` / `#e7eae3` | Separadores y bordes de tarjeta. |
| Borde tenue | `#edf0eb` / `#f0f2ed` | Filas internas, separadores suaves. |
| Texto primario | `#252824` / `#20241f` / `#2c302b` | Títulos y contenido. |
| Texto secundario | `#697066` / `#6d7569` / `#737c70` | Subtítulos, hints. |
| Texto terciario / meta | `#8a9186` / `#9aa297` | Eyebrow, labels uppercase, metadatos. |
| Acento / primario | `#65a30d` | Punto indicador, iconos activos, check. |
| Primario degradado | `linear-gradient(145deg, #b2e672, #477313)` / `linear-gradient(145deg, #b2e672, #65a30d)` | Icon badges y botones primarios. |
| Fondo acento claro | `#f1f8e6` / `#f7fbf1` / `#dff5b8` | Estados activos / botones secundarios. |
| Peligro / alerta | `#93000a` / `#fff4f2` / `#ffdad6` | Errores. |
| Advertencia | `#775802` / `rgba(252, 210, 118, 0.5)` | QA/Warning. |
| Error/Dev | `#8a1536` / `rgba(255, 201, 207, 0.6)` | Dev. |

## Tipografía

Definida en `src/app/layout.tsx`:

| Fuente | Uso | Notas |
|---|---|---|
| `var(--font-manrope)` | Títulos (`h1`, `h2`) | `font-weight: 800`, `letter-spacing: -0.05em` (compacto). |
| `var(--font-inter)` | Cuerpo, formularios | Fuente principal para UI. |
| `var(--font-geist-mono)` | Códigos, `applicationCode`, `packageName` | Uppercase + tracking. |

Tamaños típicos: título 22-28px, subtítulo 12px, labels 11px, inputs 12px, hints/meta 9-10px.

## Espaciado y layout

- **Página**: `padding: 24px clamp(14px, 2.6vw, 32px) 28px`, `gap: 1.25rem`, `background: #f8f9f6`.
- **Cabecera**: flex wrap, align-items flex-end, `gap: 0.8rem`. Eyebrow con `::before` punto verde 6x6px.
- **Toolbar / filtros**: borde fino, padding compacto (8-9px), filtros con fondo `#f0f2ed` y activo `#fff`.
- **Layout principal**: `display: flex; gap: 14px; align-items: flex-start`. En móvil pasa a columna.
- **Grid/cards lista**: `display: flex; flex-wrap: wrap; gap: 10px`. Tarjetas `flex: 1 1 260px; min-width: 240px; max-width: 320px` (ajustable). Añadir tarjeta "Nueva aplicación" con borde punteado.
- **Sidebar admin**: ancho fijo `230px` (colapsable a `68px`), fondo `#f7f8f5`, borde derecho `#e7eae3`, `overflow: hidden`. Toggle en la cabecera con icono `bi-layout-sidebar-inset` (contraer) / `bi-layout-sidebar` (expandir); en colapsado la cabecera oculta el título y el toggle ocupa una fila centrada del mismo alto que los enlaces. Textos con `white-space: nowrap` y labels ocultos con `width: 0; opacity: 0`; enlaces colapsados con `title`. Estado en `localStorage` (`admin-sidebar-collapsed`). Mostrar solo en rutas `/dashboard/admin/*`. No usar `vh` para alturas; usar `flex: 1 1 auto`.
- **Dashboard layout**: wrapper flex columna con `min-height: 100dvh`, header + body flex con `align-items: stretch`. `.dashboardContent` es flex columna y sus hijos directos (las páginas) tienen `flex: 1 0 auto`, así el fondo llega hasta abajo sin `min-height: calc(100vh - ...)`.

## Componentes

### Tarjeta de aplicación (lista)
- Borde `#e5e8e1`, padding `14px 14px 12px`, sin sombras fuertes.
- Header: icon badge 38x38px con gradiente verde, título 15px Manrope, subtítulo mono uppercase 9px.
- Estado pill: `#dff5b8` activo / `#eceeea` inactivo, tamaño 8px uppercase.
- Tabla de versiones plataforma × branch (filas Android/iOS, columnas QA/Prod): borde `#edf0eb`, fondo `#fbfcf9`, tag mono 10px con color por branch (QA ámbar, Prod verde) que enlaza al explorador de artefactos filtrado. Última versión sin binario: tag con borde punteado y sin fondo.
- Botón "Inspeccionar / Editar": borde `#e7eae3`, fondo `#f7fbf1`, texto `#365600`, radius 6px.
- Tarjeta "Nueva": borde punteado `#d5dbd1`, icono circular.

### Formulario
- Tarjeta principal con header (icono + título + subtítulo mono).
- Secciones con `fieldset`/`legend` uppercase 9px `#8a9186`.
- Campos: label 11px, input/select/textarea 12px, border `#dfe5da`, fondo `#fbfcf9`, focus con borde `#9fc466` y ring `rgba(178,230,114,0.25)`.
- Campos deshabilitados: fondo `#f0f2ed`, color `#6d7569`.
- Hints 10px `#9aa297`, contador mono.
- Switch para `enabled`: track gris `#dfe5da` -> verde `#65a30d`, thumb blanco.
- Acciones: alineadas a la derecha, botón primario gradiente, botón cancelar ghost.
- Sidebar: tarjeta de vista previa con icono, nombre, `applicationCode` mono, pill de estado, lista de meta (packageName, fechas). Card informativo con fondo `#f1f8e6`.

## Accesibilidad y buenas prácticas
- Usar `aria-label`, `aria-expanded`, `aria-controls` donde aplique.
- Formularios con `required`, `pattern`, `minLength`/`maxLength` y mensajes/hints.
- Estado de error con `role="alert"`.
- Botones con iconos accesibles (usar `aria-hidden` en iconos decorativos).
- Mantener contraste adecuado.
- Evitar textos largos en títulos (usar `text-overflow: ellipsis`).

## Cómo replicar
1. Crear feature bajo `src/features/<nombre>/` con `components/`, `hooks/`, `services/`, `models/`, `styles/` (CSS Modules).
2. Definir modelos TypeScript coincidiendo con DTOs del backend (ver `CLAUDE.md`).
3. Crear cliente HTTP usando `authClient` y manejar `ResponseDTO<T>` (desempaquetar con chequeo `error`).
4. Páginas en `src/app/...` finas, delegando a componentes feature.
5. Aplicar estilos compactos: copiar patrones de `admin-application-form.module.css` y `admin-applications-cards.module.css`.
6. Para listas: tarjetas flex-wrap, filtros compactos, sidebar opcional.
7. Para formularios: layout flex con aside de preview, secciones, validación HTML + hints.
8. Sidebar admin: usar `AdminSidebar` con toggle y persistir en localStorage.
9. Type-check con `npx tsc --noEmit` antes de build.

## Archivos de referencia
- Diseño general: `docs/design/index2.html`
- Lista admin: `docs/design/admin_list_application.html`
- Vista detalle admin: `docs/design/admin_view_application.html`
- Estilos dashboard: `src/shared/styles/dashboard/*.module.css`
- Admin apps (cards): `src/features/admin-applications/styles/admin-applications-cards.module.css`
- Admin form: `src/features/admin-applications/styles/admin-application-form.module.css`
