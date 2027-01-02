# 08-document-upload Specification

## Purpose

Flujo de subida de extractos bancarios PDF desde `saldare-front`: control en
la página de la company, validaciones, subida al bucket `documents` con ruta
canónica, inserción de la fila `documents` que dispara el procesamiento y
devolución de resultados al usuario.

## Requirements

### Requirement: Control de subida en la página de la company

La página `/empresas/[companyId]` SHALL incluir un control de subida que
permita al usuario seleccionar un archivo PDF, elegir el banco del extracto
entre `Macro`, `Galicia`, `Santander` y `Frances`, y confirmar la subida. El
control SHALL mostrarse solo en companies del usuario (las ajenas ya muestran
el estado de no disponible de `06-company-documents`).

#### Scenario: Usuario sube un extracto

- **WHEN** un usuario autenticado abre la página de una de sus companies
- **THEN** ve el control de subida con selector de archivo, selector de banco y acción de confirmar

#### Scenario: Company no disponible

- **WHEN** el `companyId` de la ruta no corresponde a una company del usuario
- **THEN** la página muestra el estado de no disponible y no se muestra ningún control de subida

### Requirement: Validación del archivo y el banco

Antes de subir, el sistema SHALL validar que el archivo sea PDF (tipo
`application/pdf` o extensión `.pdf`), que su tamaño no supere 5 MiB y que
haya un banco seleccionado; ante cualquier violación SHALL mostrar un error
descriptivo y MUST NOT subir nada a Supabase.

#### Scenario: Archivo que no es PDF

- **WHEN** el usuario selecciona un archivo que no es PDF
- **THEN** se muestra un error indicando que solo se aceptan PDF y no se realiza ninguna subida

#### Scenario: Archivo demasiado grande

- **WHEN** el archivo seleccionado supera 5 MiB
- **THEN** se muestra un error indicando el tamaño máximo y no se realiza ninguna subida

#### Scenario: Banco sin seleccionar

- **WHEN** el usuario confirma la subida sin haber elegido banco
- **THEN** se muestra un error pidiendo elegir el banco y no se realiza ninguna subida

### Requirement: Subida a la ruta canónica e inserción del documento

Al confirmar una subida válida, el sistema SHALL generar un `document_id`
UUID en el cliente, subir el PDF al bucket `documents` en la ruta
`<company_id>/<document_id>/<archivo>` y, solo si la subida tiene éxito,
insertar la fila en `documents` con `name` (nombre del archivo), `path` (la
ruta subida), `bank` (banco elegido) y `company_id` (la company de la ruta),
dejando `status` en su default `PENDING`. La inserción MUST NOT incluir
`status` ni `step` explícitos.

#### Scenario: Subida e inserción exitosas

- **WHEN** el usuario confirma una subida válida en una company suya
- **THEN** el PDF queda en `documents` en la ruta canónica y existe una fila en `documents` con `name`, `path`, `bank`, `company_id` y `status = 'PENDING'`

#### Scenario: Fallo la subida del archivo

- **WHEN** la subida del PDF al bucket falla (error de Storage)
- **THEN** se muestra el error al usuario y no se inserta ninguna fila en `documents`

#### Scenario: Fallo la inserción tras subir

- **WHEN** el PDF se subió pero la inserción de la fila falla (p. ej. RLS)
- **THEN** se muestra el error al usuario; el objeto huérfano en Storage se acepta en v1

### Requirement: Refresco del listado tras subir

Tras una subida exitosa, el sistema SHALL actualizar la vista para que el
nuevo documento aparezca en el listado de la company con estado `PENDING`, y
SHALL informar al usuario que la subida fue correcta.

#### Scenario: Documento nuevo visible

- **WHEN** la subida y la inserción terminaron correctamente
- **THEN** el listado de la company incluye el documento nuevo con estado `PENDING` y se muestra una confirmación de subida