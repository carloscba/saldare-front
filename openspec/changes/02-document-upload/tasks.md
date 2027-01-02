# Tasks

## 1. Preparación de tipos

- [x] 1.1 Regenerar `src/lib/supabase/database.types.ts` una vez aplicada la migración `01-document-upload-trigger` en el remoto (cambio de `saldare-supabase`); verificar que el tipo de `documents` incluye la columna `bank` (generación vía MCP `generate_typescript_types` o `supabase gen types`)

## 2. Lógica pura en src/lib

- [x] 2.1 Crear el módulo de bancos soportados (`src/lib/documents/banks.ts`) con la lista `Macro`, `Galicia`, `Santander`, `Frances` y su tipo; verificar con test unitario que expone exactamente esos cuatro valores
- [x] 2.2 Crear el helper de validación de la subida (archivo PDF por tipo `application/pdf` o extensión `.pdf`, tamaño máximo 5 MiB, banco requerido) con mensajes de error descriptivos; verificar con tests unitarios que cubren PDF válido, no-PDF, tamaño excedido y banco ausente
- [x] 2.3 Crear el módulo de generación del id del documento en el cliente (`src/lib/documents/document-id.ts`) que use `crypto.randomUUID()` cuando esté disponible y, si no, un fallback que arme un UUID v4 con `crypto.getRandomValues` (contextos no seguros, p. ej. dev por IP de red local); usarlo en el componente de subida en lugar de llamar a `crypto.randomUUID()` directo; verificar con tests unitarios que cubran ambos caminos

## 3. Componente de subida y punto de entrada

- [x] 3.1 Crear el componente cliente de subida (selector de archivo, selector de banco, confirmación) que genere el `document_id` con `crypto.randomUUID()`, arme la ruta con `buildDocumentPath`, suba con `uploadObject` al bucket `documents`, inserte la fila en `documents` (`name`, `path`, `bank`, `company_id`) y maneje los errores de Storage e inserción con mensajes visibles; verificar con test de componente (patrón `*.test.tsx`) que cubre subida exitosa, error de subida y error de inserción (mock del cliente Supabase)
- [x] 3.2 Integrar el componente en `src/app/(shell)/empresas/[companyId]/page.tsx` con refresco del listado (`router.refresh()`) y confirmación de subida visible tras el éxito; verificar con test de página que el control aparece para una company del usuario y no aparece en el estado de no disponible

## 4. Documentación

- [x] 4.1 Actualizar el Purpose de `openspec/specs/06-company-documents/spec.md` (edición directa a la spec principal) para reflejar que las rutas `/empresas...` ya no son solo lectura; verificar que el texto ya no dice "solo lectura"

## 5. Verificación

- [x] 5.1 Ejecutar `npm test` y `next build` en verde
- [ ] 5.2 Prueba manual end-to-end contra el remoto: subir un PDF real en una company de prueba, verificar la fila `PENDING` en el listado y que el workflow la procesa (estado pasa a `RUNNING`/`SUCCESS` vía el webhook de Supabase y mastra)

## Workflow follow-up

- `openspec validate --all --store saldare-front` en verde.
- Commit con mensaje descriptivo en español y push de la rama `02-document-upload`.
- Archivado con `openspec-archive-change` una vez verificado el end-to-end conjunto.
