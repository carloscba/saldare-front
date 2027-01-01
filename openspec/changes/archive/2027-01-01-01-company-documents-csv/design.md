# Design

## Context

La motivación está en `proposal.md` (Why). Estado actual relevante:

- **Shell**: `SECTIONS` es un array plano en `src/lib/theme/config.ts`;
  `NavSections` (en `src/components/shell/app-shell.tsx`, `'use client'`) lo
  lee directamente. El layout de `(shell)` solo obtiene el usuario y pasa su
  email a `AppShell`. Las rutas `/documentos`, `/movimientos` y
  `/exportaciones` son placeholders.
- **Esquema** (migración `20261225181028_init_schema`): `companies` y
  `documents` con RLS por organización; existen las funciones
  `is_organization_member` y `is_company_member` (`security definer`).
- **Mastra**: el step final `export-to-storage` sube `<documentId>.csv`
  (content-type `text/csv`, upsert) al bucket `SUPABASE_STORAGE_BUCKET`
  (default `statement-exports`) con service-role. La política SELECT de su
  plantilla de migración asumía una tabla `company_members` inexistente, así
  que hoy los CSV no son legibles por usuarios finales.
- **Front**: `src/lib/supabase/storage.ts` ya provee `downloadObject` y
  `createSignedUrl` (agnósticos del bucket, cliente inyectado); el patrón de
  env con validación diferida vive en `src/lib/supabase/env.ts`.
- **Formato del CSV** (spec `05-result-csv-export` de saldare-factory):
  encabezado `cuenta,fecha,descripcion,referencia,debito,credito,saldo,
categoria`; valores de texto entrecomillados cuando contienen coma, comilla
  doble o salto de línea, con comillas internas duplicadas.
- **Next.js 16.5.3**: en este framework `params` de una page es una
  `Promise` (`const { companyId } = await params`); las guías viven en
  `node_modules/next/dist/docs/` (leerlas antes de implementar, per AGENTS.md).

## Goals / Non-Goals

**Goals:**

- Navegación de solo lectura companies → documentos → detalle, con la
  organización invisible y el multi-organización resuelto por RLS.
- Lectura válida de los CSV de exportación con UNA migración idempotente en
  este repo, sin tocar `saldare-mastra`.
- Previsualización server-side con tope configurable y descarga por signed
  URL, solo con `status = SUCCESS`.
- Menú jerárquico reutilizando el patrón rail/Drawer existente.

**Non-Goals:**

- Carga de documentos, CRUD de companies, motivo de error, movimientos,
  vista del `markdown`: cambios futuros.
- Cambiar mastra ni la convención de path de sus CSVs (unificación = cambio
  futuro, opción B del explore).
- Cambios de esquema de tablas: no se regenera `database.types.ts`.

## Decisions

### 1. Política de lectura en el front (opción A), mastra intacto

Migración nueva en `supabase/migrations/` (creada con
`npx supabase migration new csv_export_read_policy`), idempotente:

- Bucket privado: `insert into storage.buckets ... on conflict (id) do nothing`.
- Política SELECT única: `drop policy if exists` + `create policy`, usando el
  join REAL del esquema vía la función ya existente `is_company_member`:

```sql
create policy "Lectura de CSV de exportación"
on storage.objects
for select to authenticated
using (
  bucket_id = 'stemdev'
  and exists (
    select 1
    from public.documents d
    where d.id::text || '.csv' = storage.objects.name
      and public.is_company_member(d.company_id)
  )
);
```

El bucket real del entorno es `stemdev`: así lo fija el `.env` de
`saldare-mastra` (`SUPABASE_STORAGE_BUCKET=stemdev`) y su migración renderizada
(`20270101043811_create_statement_exports_bucket.sql`). La migración del front
por lo tanto fija `stemdev` en el SQL (el SQL no puede leer env). El default de
código de ambos repos sigue siendo `statement-exports` (coinciden entre sí); el
valor real viaja por `.env`: el front debe fijar `CSV_EXPORT_BUCKET=stemdev`
para apuntar al mismo bucket que mastra. Alternativa rechazada: cambiar mastra
para escribir en el bucket `documents` con `<company_id>/<document_id>/<archivo>`
— exige pasar `company_id` por la API de subida y el workflow (cambio
cross-repo); queda como unificación futura.

### 2. Previsualización server-side + parser CSV puro

El detalle del documento es un Server Component que:

1. baja el objeto con `downloadObject(clienteServer, { bucket, path: '<docId>.csv' })`;
2. parsea el texto con un helper **puro** nuevo en `src/lib/csv/`
   (`parseCsv(texto) → { header: string[]; rows: string[][] }`), que maneja
   comillas, comillas dobles escapadas, comas y saltos de línea dentro de
   valores, y CRLF; sin librerías (el formato está spec'eado y es simple);
3. renderiza la tabla MUI con las primeras `tope` filas.

Se descarta el fetch en el cliente (más bundle y estado, y la URL firmada
viajaría al navegador antes de tiempo). El parseo puro es testeable con
fixtures sin I/O, per la arquitectura hexagonal.

### 3. Config de servidor con defaults: `CSV_EXPORT_BUCKET` y `CSV_PREVIEW_MAX_ROWS`

Reader puro/diferido nuevo en `src/lib/csv/config.ts` (patrón de
`getSupabaseEnv`, pero las variables son opcionales):

- `CSV_EXPORT_BUCKET`: default `statement-exports`.
- `CSV_PREVIEW_MAX_ROWS`: default `360`; si está definida y no es un entero
  positivo, falla con mensaje que nombra la variable (validación diferida:
  build y tests no la requieren).

Ambas son de **servidor** (no `NEXT_PUBLIC_`): solo las consume el Server
Component del detalle. `.env.example` documenta ambas; el `.env` local arranca
con `CSV_PREVIEW_MAX_ROWS=360`.

### 4. Jerarquía del nav: `SECTIONS` estático + companies del servidor

- `ShellSection` gana `children?: ShellSection[]` opcional (render recursivo
  de un nivel basta).
- La entrada estática `empresas` (`/empresas`) reemplaza a `documentos` en
  `SECTIONS`; se eliminan `movimientos` y `exportaciones`.
- `AppShell` recibe un prop nuevo `companies: { id: string; name: string }[]`
  desde el layout (que ya tiene el cliente server): una sola query
  `companies.select('id, name')` ordenada por nombre; RLS filtra por sesión.
  `NavSections` inyecta las companies como hijos de `empresas` en render
  (no se hornean en la constante: son datos por sesión).
- Estado activo: el matching por prefijo de ruta existente cubre los ítems de
  company; `Empresas` se resalta/expande cuando la ruta actual está dentro de
  alguna company. La expansión es estado de `AppShell` (abierta si hay company
  activa; el usuario puede plegar/plegar). El Drawer mobile reutiliza el mismo
  `NavSections`.
- Alternativa rechazada: traer las companies dentro de un Client Component
  (round-trip extra y manejo de sesión en cliente).

### 5. Acceso a datos en `src/lib/supabase/`

Módulo nuevo (ej. `src/lib/supabase/queries.ts`) con funciones que reciben el
cliente por parámetro (D): `listCompanies`, `getCompany`, `listDocuments`,
`getDocument`. Las páginas (capa interface) hacen `await params`, llaman estas
funciones y delegan la presentación a componentes. Un `companyId`/`docId`
ajeno o inexistente devuelve cero filas (RLS) → la página muestra un estado
"no disponible" idéntico en ambos casos (no se filtra información).

### 6. Etiquetas legibles de `step` (mapa puro)

Módulo puro en `src/lib/documents/` con el mapa de los steps conocidos del
workflow de mastra (`upload`, `cleanup`, `parse`, `macro-agent`,
`galicia-agent`, `santander-agent`, `frances`, `combine-movements`,
`embed-descriptions`, `categorize`, `export-csv`, `export-to-storage`) →
etiquetas en español (ej. `parse` → "Parseando PDF", `categorize` →
"Categorizando movimientos"). Step desconocido o nulo: se muestra el valor
crudo o un guión. Testeable sin I/O; la spec solo exige "etiqueta legible".

### 7. Rutas y descarga

```
src/app/(shell)/empresas/page.tsx                              -> lista de companies
src/app/(shell)/empresas/[companyId]/page.tsx                  -> documentos de la company
src/app/(shell)/empresas/[companyId]/documentos/[docId]/page.tsx -> detalle + preview + descarga
```

Se eliminan los directorios de las tres rutas placeholder y se actualiza el
mapeo `PAGES` de `sections.test.tsx`. La descarga se genera en el servidor al
renderizar (`createSignedUrl`, vencimiento por defecto de 1 h) y se pinta como
enlace `<a href={signedUrl} download>`; no requiere Server Action ni estado en
cliente. Si la obtención del CSV falla (objeto ausente), el detalle renderiza
igual con un mensaje de error en la sección del CSV.

## Risks / Trade-offs

- **Divergencia del nombre del bucket** (la migración del front fija el SQL a
  `stemdev`, el valor real del `.env` de mastra; el default de código de ambos
  repos es `statement-exports`) → el `.env` del front debe fijar
  `CSV_EXPORT_BUCKET=stemdev` (acoplamiento documentado en `.env.example` y en
  este design). Si `SUPABASE_STORAGE_BUCKET` de mastra cambia (p. ej. un
  bucket distinto por entorno), hay que actualizar la env del front y la
  política con una nueva migración (las migraciones no se editan una vez
  aplicadas). La unificación (opción B) es el remedio a largo plazo.
- **CSV completo en memoria para el preview** → el tope trunca el render, no
  la descarga. Los CSV de extractos son chicos (KB–MB); aceptable. Si crecen,
  se revisita (ranges o descarga diferida).
- **Documento `SUCCESS` con CSV ausente** (intervención manual, bucket
  equivocado) → el detalle renderiza con mensaje de error en la sección CSV;
  no rompe la página.
- **Política con subquery por objeto** → volumen insignificante;
  `is_company_member` es `security definer` + `stable`.
- **`params` como Promise (Next 16)** → todas las páginas dinámicas hacen
  `await params`; cualquier convención anterior del training data es inválida
  (leer `node_modules/next/dist/docs/` antes de implementar).

## Migration Plan

1. Crear la migración con `npx supabase migration new csv_export_read_policy`
   y completarla (bucket + política, idempotente).
2. Aplicarla al proyecto Supabase vinculado (`npx supabase db push` o SQL
   editor del dashboard). Reaplicable sin efecto.
3. Orden de despliegue: la migración antes que el deploy de la UI (sin
   política, el preview/descarga muestran su mensaje de error; el resto de la
   UI funciona). Rollback: `drop policy` de la política nueva (el bucket
   puede quedar: lo necesita mastra si ya subió CSV).
4. Sin seeds ni regeneración de tipos (no cambian tablas).
5. **Nota de aplicación (consolidación)**: durante la implementación, la
   propiedad de la infraestructura Supabase se consolidó en el repositorio
   `saldare-supabase` (fuente de verdad única; proyecto `saldare`, ref
   `yoioewhruvtomnsabbuu`). La migración `20270101155116_csv_export_read_policy`
   quedó allí en versión idéntica, fue aplicada al remoto (registrada en
   `supabase_migrations.schema_migrations`; idempotencia verificada re-ejecutando
   el SQL) y el directorio `supabase/` de `saldare-front` se eliminó junto con
   los scripts `db:start/stop/reset/push/push:dry-run` de `package.json`
   (`db:types` ahora genera contra el remoto con `--remote=<ref>`). `AGENTS.md`
   documenta la nueva regla de propiedad.
