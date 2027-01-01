# Proposal

## Why

El usuario autenticado necesita ver las companies de su organización, los
documentos de cada una con el estado de su procesamiento y el CSV generado al
procesar cada extracto. Hoy el menú es plano (placeholders sin datos) y los CSV
que produce `saldare-mastra` viven en un bucket de Storage sin ninguna política
de lectura válida para usuarios finales (la política que trajo mastra referencia
una tabla `company_members` inexistente en el esquema real), así que el front
no puede leerlos.

## What Changes

- **BREAKING** Menú lateral jerárquico: la entrada `Empresas` se expande con las
  companies del usuario (tráidas en el layout del shell; la organización nunca
  se lista ni se muestra) y se conserva `Configuración`. Se eliminan los
  placeholders `/documentos`, `/movimientos` y `/exportaciones` (sus rutas dejan
  de existir; los documentos pasan a vivir bajo cada company y el CSV en el
  detalle del documento).
- Nuevas rutas de solo lectura dentro del shell: `/empresas` (lista de
  companies), `/empresas/[companyId]` (documentos de la company con su estado)
  y `/empresas/[companyId]/documentos/[docId]` (detalle de procesamiento +
  preview y descarga del CSV).
- Nueva migración en `saldare-front` que crea el bucket de exportaciones de CSV
  (si no existe) y su política SELECT usando el join real del esquema
  (`documents` → `companies` → `is_company_member`). `saldare-mastra` no se
  toca: sigue escribiendo `<documentId>.csv` con service-role.
- Preview del CSV renderizado en el servidor (tabla MUI con las columnas
  normalizadas), con tope de filas configurable por env
  (`CSV_PREVIEW_MAX_ROWS`, default 360) y aviso cuando se trunca; descarga vía
  signed URL. Ambos solo disponibles con `documents.status = SUCCESS`.
- Nuevas variables de entorno de servidor: bucket de exportaciones (default
  `statement-exports`) y tope de filas del preview; `.env.example` actualizado.
- Fuera de alcance: UI de carga de documentos y CRUD de companies (cambios
  futuros), motivo de error en documentos `ERROR` (pediría esquema + mastra),
  persistencia/vista de movimientos y visualización del `markdown` parseado.

## Capabilities

### New Capabilities

- `06-company-documents`: navegación y lectura de las companies del usuario
  (organización invisible, filtrado por RLS), lista de documentos por company y
  detalle de procesamiento (estado, paso, páginas, fecha de creación), en las
  rutas `/empresas...` del shell.
- `07-statement-csv`: acceso de lectura al bucket de exportaciones de CSV
  (migración idempotente con política por compañía dueña del documento),
  previsualización server-side con tope configurable y descarga con signed URL,
  disponibles solo tras un procesamiento exitoso.

### Modified Capabilities

- `03-app-shell`: la navegación lateral deja de ser un array plano de
  placeholders: `Empresas` es una entrada expandible que renderiza las companies
  del usuario (datos del servidor) con resaltado de la sección activa dentro de
  sus rutas, y las secciones `/documentos`, `/movimientos` y `/exportaciones`
  se eliminan del menú y de las rutas del shell.

## Impact

- **Código**:
  - Nuevas rutas `src/app/(shell)/empresas/...` (páginas + layout de grupo);
    se eliminan `src/app/(shell)/documentos|movimientos|exportaciones/`.
  - Shell: `src/lib/theme/config.ts` (`SECTIONS` pasa a soportar la jerarquía
    Empresas + companies), `src/components/shell/app-shell.tsx`,
    `src/app/(shell)/layout.tsx` (trae las companies del usuario y las pasa al
    shell).
  - Nuevo módulo de dominio puro en `src/lib/` para el parseo de CSV y la
    configuración del preview (tope de filas); acceso a datos de companies y
    documentos a través de `src/lib/supabase/`.
  - Nueva migración en `supabase/migrations/` (bucket + política SELECT de
    Storage; no cambia el esquema de tablas, no requiere regenerar
    `database.types.ts`).
  - Env: `src/lib/` con lectura/validación diferida de las nuevas variables
    (patrón de `src/lib/supabase/env.ts`); `.env.example` y `.env` locales.
- **APIs HTTP**: sin cambios; `saldare-mastra` queda intacto (su migración de
  bucket/plantilla sigue siendo la dueña de la escritura con service-role).
- **Dependencias**: ninguna nueva (parseo de CSV propio, sin librerías).
- **Specs**: se crean `06-company-documents` y `07-statement-csv`; se modifica
  `03-app-shell`. `02-route-protection` y `05-supabase-access` no cambian: las
  nuevas rutas caen bajo el guard genérico de `(shell)` y las operaciones de
  Storage ya son agnósticas del bucket.
