# Design

## Context

Ver proposal.md (Why). Estado verificado en este repo (rama `develop`
recién actualizada):

- `/empresas/[companyId]` es un server component que lista documentos con
  `listDocuments` (RLS por sesión; capability `06-company-documents`).
- `src/lib/supabase/storage.ts` ya expone `buildDocumentPath` (ruta canónica
  `<company_id>/<document_id>/<archivo>` con validación de segmentos) y
  `uploadObject` (recibe el cliente, no lo instancia).
- `src/lib/supabase/queries.ts` hoy tiene solo consultas de lectura; el RLS
  ya permite `INSERT` de `authenticated` en `documents` y en el bucket
  `documents` por pertenencia (migración `init_schema`).
- Convenciones de AGENTS.md: lógica pura y testeable en `src/lib/`,
  componentes delgados, clientes Supabase solo en `src/lib/supabase/`,
  tests junto al código.
- Next.js con docs en `node_modules/next/dist/docs/` (leer la guía
  relevante antes de implementar; ver AGENTS.md).

## Goals / Non-Goals

**Goals:**

- Subida directa del navegador al bucket `documents` (sin pasar el archivo
  por el servidor Next.js) e inserción de la fila con la sesión del usuario.
- Validaciones y armado de la fila como lógica pura testeable en `src/lib/`.

**Non-Goals:**

- Progreso de subida, subida múltiple, borrado de documentos.
- Cambiar listados, detalle o CSV (capabilities existentes).
- Tocar Supabase (bucket, políticas y columna `bank` son de
  `saldare-supabase`).

## Decisions

### 1. Subida directa del navegador, no Server Action

Las Server Actions de App Router tienen límite de body (~1 MiB por default,
configurable) y los PDF llegan hasta 5 MiB; además el RLS de Storage ya
autoriza el INSERT del objeto por pertenencia a la empresa. El componente
cliente usa el cliente Supabase del navegador (patrón de auth existente) con
`uploadObject`/`buildDocumentPath`. Alternativa descartada: Server Action que
reciba el FormData (límite de body, doble salto del archivo).

### 2. Orden: upload → insert

La fila se inserta después de que el objeto existe en Storage, para que el
trigger de Supabase (que dispara con el INSERT) nunca apunte a un archivo
inexistente cuando mastra lo descargue. El objeto huérfano si falla la
inserción se acepta en v1 (riesgo bajo, documentado en el spec).

### 3. `document_id` generado en el cliente

Se genera un UUID v4 en el cliente antes de subir: la ruta canónica necesita
el id (el `id` de la fila lo genera la BD; el id del cliente solo se usa en
la ruta del objeto). Se usa `crypto.randomUUID()` cuando está disponible,
pero solo existe en contextos seguros (HTTPS o `localhost`), así que en
contextos no seguros —como el dev por IP de red local
(`http://192.168.1.x:3000`)— un fallback arma el UUID v4 con
`crypto.getRandomValues` (disponible en todos los contextos). La generación
vive en un módulo puro (`src/lib/documents/document-id.ts`) para testear
ambos caminos. Alternativa descartada: insertar la fila primero para que la
BD genere el id (rompería el orden upload → insert y el contrato con el
trigger).

### 4. Lista de bancos y límite de tamaño en `src/lib/documents/`

Nuevo módulo puro (`banks.ts` / validación en `upload.ts`): bancos
`Macro`, `Galicia`, `Santander`, `Frances` y máximo 5 MiB (alineado con
`MAX_PDF_SIZE_BYTES` de mastra). La lista se duplica respecto de mastra a
propósito: la alternativa (consultar a mastra) acopla el front a un servicio
que puede estar caído, justo cuando se sube.

### 5. Inserción mínima

La inserción envía solo `name`, `path`, `bank`, `company_id`; `status`
queda en default `PENDING` y `step` en `NULL` (default de la BD). No se
envía `markdown` ni `pages`. Errores de Supabase se muestran con mensaje
legible (patrón de `queries.ts`).

### 6. Punto de entrada y refresco

Componente cliente nuevo (`src/components/documents/document-upload-form.tsx`
o similar) renderizado por la server component de la company page; tras el
éxito, `router.refresh()` muestra la fila nueva (la página es server
component con datos por sesión). Confirmación de subida con feedback
visible (snackbar/mensaje), siguiendo el theme MUI existente.

## Risks / Trade-offs

- [Objeto huérfano en Storage si falla la inserción] → Aceptado v1; el
  usuario puede reintentar la subida (otro `document_id`, otro objeto).
- [Lista de bancos duplicada en tres places (BD no valida, mastra, front)] →
  Aceptado; si cambia la lista, se actualiza mastra y front en cambios
  coordinados (la BD no bloquea valores nuevos).
- [El usuario puede subir un PDF que mastra rechace por contenido] → El
  workflow marca `ERROR` y el detalle ya lo muestra; fuera del alcance del
  front validarlo.
- [Dependencia de la migración `bank` aplicada en el remoto] → Regenerar
  `database.types.ts` después de aplicar `01-document-upload-trigger`; hasta
  entonces el tipo de la columna no existe y el insert con `bank` no compila.

## Migration Plan

1. Regenerar `database.types.ts` cuando la migración de `saldare-supabase`
   esté aplicada en el remoto (preparar el change para implementarse después
   de ese push).
2. Implementar helper de validación + componente + punto de entrada, con
   tests; `npm test` y `next build` en verde.
3. Prueba manual contra el remoto: subir un PDF real en una company de
   prueba y verificar la fila `PENDING` y el avance posterior del workflow.
4. Rollback: retirar el componente de la página (el resto queda inofensivo).

## Open Questions

(Ninguna.)
