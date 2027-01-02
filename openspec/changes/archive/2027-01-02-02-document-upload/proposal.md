# Proposal

## Why

Hoy `/empresas/[companyId]` es solo lectura: no hay forma de subir un
extracto bancario desde la aplicación. El flujo acordado (changes
`01-document-upload-trigger` de `saldare-supabase` y `03-document-webhook` de
`saldare-mastra`) necesita que el front suba el PDF al bucket `documents` de
Supabase e inserte la fila correspondiente en `documents` con el banco
elegido; el trigger de Supabase se encarga después de disparar el workflow de
procesamiento.

## What Changes

- Control de subida en la página `/empresas/[companyId]`: selección de
  archivo PDF, selector de banco (`Macro`, `Galicia`, `Santander`, `Frances`)
  y confirmación.
- Validación en el cliente antes de subir: solo PDF (tipo/ extensión),
  tamaño máximo 5 MiB (alineado con `MAX_PDF_SIZE_BYTES` de mastra), banco
  requerido.
- Flujo de subida ordenado: generar `document_id` (UUID) en el cliente →
  subir el PDF al bucket `documents` en la ruta canónica
  `<company_id>/<document_id>/<archivo>` (helpers existentes `buildDocumentPath`
  y `uploadObject`) → insertar la fila `documents` con `name`, `path`,
  `bank` y `company_id` (estado `PENDING` por default de la BD).
- Refresco del listado tras la subida exitosa para que el documento aparezca
  en `PENDING`; mensajes de error claros cuando la subida o la inserción
  fallan.
- Regenerar `src/lib/supabase/database.types.ts` tras aplicarse la migración
  `01-document-upload-trigger` (agrega la columna `bank`).

Queda fuera (v1): progreso de la subida (barra de avance), subida múltiple,
borrado de documentos, y cualquier cambio en las páginas de listado/detalle
existentes más allá del punto de entrada de la subida.

## Capabilities

### New Capabilities

- `08-document-upload`: el flujo de subida de extractos bancarios desde el
  front: control de la company page, validaciones, ruta canónica en Storage,
  inserción de la fila `documents` y refresco del listado.

### Modified Capabilities

(Ninguna a nivel de requisitos: los requisitos de `06-company-documents`
siguen siendo válidos; la subida se agrega como capability nueva. El Purpose
de `06-company-documents` menciona "rutas de solo lectura" y se actualizará
con una edición directa a la spec principal como tarea documental de este
change.)

## Impact

- **Código**: nuevo componente cliente de subida (`src/components/documents/`),
  helper de validación/flujo en `src/lib/documents/` (lógica pura testeable),
  inserción de la fila vía el cliente Supabase del navegador (RLS ya permite
  INSERT de `documents` y de objetos del bucket `documents` por pertenencia a
  la empresa), punto de entrada en
  `src/app/(shell)/empresas/[companyId]/page.tsx`.
- **Dependencia cruzada**: requiere la migración `bank` aplicada en el remoto
  (change `01-document-upload-trigger` de `saldare-supabase`) para la columna
  `bank` y los tipos regenerados.
- **Contrato cruzado**: la fila insertada debe llevar `bank` y `path` (el
  webhook de Supabase y el endpoint de mastra los consumen).
- **Tests**: vitest para el helper de validación/flujo y el componente
  (patrón existente de `*.test.tsx` junto al código).
