# Tasks

## 1. Dominio y configuración puros (`src/lib/`)

- [x] 1.1 Crear `src/lib/csv/config.ts` con lectura diferida de `CSV_EXPORT_BUCKET` (default `statement-exports`) y `CSV_PREVIEW_MAX_ROWS` (default `360`; si está definida y no es entero positivo, error que nombra la variable, patrón de `src/lib/supabase/env.ts`). Verificar con `src/lib/csv/config.test.ts` (defaults, override válido, valor inválido): `npm test` en verde.
- [x] 1.2 Implementar el parser CSV puro en `src/lib/csv/parse.ts` (`parseCsv(texto) → { header, rows }`) con soporte de valores entrecomillados que contienen comas, comillas dobles duplicadas y saltos de línea, y finales de línea CRLF. Verificar con `parse.test.ts` usando fixtures que cubran los escenarios de la spec `07-statement-csv` (encabezado, truncado, sin movimientos, valores con separadores).
- [x] 1.3 Crear `src/lib/documents/step-labels.ts` con el mapa puro de steps del workflow de mastra (`upload`, `cleanup`, `parse`, `macro-agent`, `galicia-agent`, `santander-agent`, `frances`, `combine-movements`, `embed-descriptions`, `categorize`, `export-csv`, `export-to-storage`) a etiquetas en español; step desconocido → valor crudo, nulo → guion. Verificar con `step-labels.test.ts`.
- [x] 1.4 Documentar `CSV_EXPORT_BUCKET` y `CSV_PREVIEW_MAX_ROWS` en `.env.example` (con defaults de código y comentario del acoplamiento con `SUPABASE_STORAGE_BUCKET` de mastra) y fijar en el `.env` local `CSV_PREVIEW_MAX_ROWS=360` y `CSV_EXPORT_BUCKET=stemdev` (el bucket real del `.env` de mastra). Verificar: variables presentes en ambos archivos y `npm run typecheck` en verde.

## 2. Migración y acceso a datos

- [x] 2.1 Crear la migración con `npx supabase migration new csv_export_read_policy` y completarla con el SQL idempotente del design (sección Decisions 1), apuntando al bucket real `stemdev`: bucket privado `on conflict do nothing` + `drop policy if exists` + política SELECT vía `is_company_member` con match `d.id::text || '.csv' = storage.objects.name`. Verificar: `npx supabase db push` la aplica sin error y una re-aplicación también completa (idempotencia). *Verificación efectiva: la migración fue aplicada al remoto durante la normalización del proyecto (fuente de verdad: repo `saldare-supabase`, donde quedó registrada en `supabase_migrations.schema_migrations`); la re-aplicación se verificó ejecutando el SQL otra vez vía Management API (sin errores) y la política se exercise end-to-end con el preview del CSV.*
- [x] 2.2 Crear `src/lib/supabase/queries.ts` con `listCompanies`, `getCompany`, `listDocuments` y `getDocument`, recibiendo el cliente Supabase por parámetro (sin instanciarlo). Verificar con `queries.test.ts` mockeando el cliente: selects correctos y documentos ordenados `created_at` descendente; `npm test` en verde.

## 3. Navegación jerárquica (shell)

- [x] 3.1 Extender `SECTIONS` y `ShellSection` en `src/lib/theme/config.ts`: nueva entrada `empresas` (`/empresas`), eliminación de `documentos`, `movimientos` y `exportaciones`, y `children` opcional en el tipo. Verificar actualizando `src/lib/theme/config.test.ts`: `npm test` en verde.
- [x] 3.2 Adaptar `AppShell`/`NavSections` en `src/components/shell/app-shell.tsx`: prop `companies: { id, name }[]`, companies renderizadas como hijos de `empresas`, expansión del árbol (abierta cuando hay company activa; conmutable por el usuario), `aria-current="page"` en la company activa y en el padre expandido, y el mismo árbol en el Drawer mobile. Verificar actualizando `app-shell.test.tsx` (render de companies, estado activo, drawer): `npm test` en verde.
- [x] 3.3 Obtener las companies en `src/app/(shell)/layout.tsx` con `listCompanies` (cliente server de `src/lib/supabase/`) y pasarlas a `AppShell`. Verificar: tests del layout actualizados y en verde; `npm run typecheck` en verde.

## 4. Rutas y páginas de companies y documentos

- [x] 4.1 Eliminar las rutas placeholder `src/app/(shell)/documentos/`, `movimientos/` y `exportaciones/` y actualizar el mapeo `PAGES` de `src/app/(shell)/sections.test.tsx`. Verificar: `npm test` en verde y las rutas antiguas dejan de existir.
- [x] 4.2 Crear la página `/empresas` (`src/app/(shell)/empresas/page.tsx`): lista de las companies del usuario con enlace a `/empresas/[companyId]` y estado vacío. Verificar con test de página: render de la lista y del estado vacío.
- [x] 4.3 Crear la página `/empresas/[companyId]` (`src/app/(shell)/empresas/[companyId]/page.tsx`): `await params`, documentos de la company (nombre, estado, fecha de creación, orden descendente), estado vacío y estado "no disponible" cuando la company no es del usuario (cero filas por RLS). Verificar con test de página mockeando `queries.ts`: los tres estados.
- [x] 4.4 Crear la página de detalle `/empresas/[companyId]/documentos/[docId]/page.tsx`: datos de procesamiento (chip de estado, step con etiqueta legible, páginas, fecha de creación), sección CSV según estado (`SUCCESS` → preview server-side con `parseCsv` + tope `CSV_PREVIEW_MAX_ROWS` con aviso "Mostrando X de N filas" y enlace de descarga con signed URL generado en el servidor; `PENDING`/`RUNNING` → mensaje de disponibilidad; `ERROR` → mensaje de no generado; fallo de obtención → mensaje de error sin romper la página). Verificar con test de página mockeando `queries.ts`, `storage.ts` y el config CSV: preview completo, truncado, encabezado vacío y los tres estados no-SUCCESS.

## 5. Integración y verificación

- [x] 5.1 Ejecutar en orden `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test` y `npm run build`, corrigiendo cualquier advertencia. Verificar: los cinco comandos terminan en verde. *lint, typecheck, test (199/199) y build en verde. `format:check`: todos los archivos del change en verde; quedan fuera 7 archivos preexistentes en `develop` (`AGENTS.md`, `openspec/config.yaml` y las 5 specs principales) que el usuario decidió no formatear en esta rama (opción "dejarlos", limpieza aparte).*
- [x] 5.2 Ejecutar `openspec validate --all` y `openspec list`. Verificar: validación sin errores ni warnings.
- [x] 5.3 Verificación manual con datos reales: iniciar sesión, navegar Empresas → company → documento, previsualizar el CSV de un documento `SUCCESS` y descargarlo; comprobar que la organización no se muestra en ninguna pantalla. Verificar: el comportamiento observado cumple los escenarios de `06-company-documents` y `07-statement-csv`. *Verificado por el usuario contra el proyecto real (company `protextil`, documento `resumen.pdf` SUCCESS): listado, detalle, previsualización y descarga del CSV; sin nombres de organización en la UI.*

## Workflow follow-up

- Archivar el change con `openspec-archive-change` cuando la implementación esté verificada (el archivado sincroniza las specs principales: crea `06-company-documents` y `07-statement-csv`, aplica el delta a `03-app-shell`).
- Si `saldare-mastra` cambia `SUPABASE_STORAGE_BUCKET` en el futuro, actualizar la env del front y la política con una nueva migración (ver Risks en design.md); la unificación de buckets (opción B) queda como cambio futuro separado.
