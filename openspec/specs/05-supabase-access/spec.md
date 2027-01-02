# 05-supabase-access Specification

## Purpose

Todo acceso a Supabase (credenciales, clientes y Storage) pasa por
`src/lib/supabase/`: las credenciales públicas se validan en runtime, los
clientes de navegador y de servidor se crean únicamente en este módulo, y las
operaciones de Storage trabajan sobre el bucket privado `documents` con rutas
canónicas por compañía y documento, recibiendo el cliente como parámetro.

## Requirements

### Requirement: Validación en runtime de las credenciales públicas

El sistema SHALL leer y validar en runtime las variables
`NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (validación
diferida: `npm run build` y los tests no requieren credenciales); si falta una
variable, o la URL no es http/https válida, SHALL fallar con un mensaje que
nombra la variable. El frontend SHALL usar solo estas credenciales públicas,
nunca secret ni service role keys (las operaciones privilegiadas viven en
`saldare-mastra`).

#### Scenario: URL faltante

- **WHEN** un módulo que requiere Supabase se ejecuta sin `NEXT_PUBLIC_SUPABASE_URL`
- **THEN** falla con el error `Falta la variable de entorno NEXT_PUBLIC_SUPABASE_URL`

#### Scenario: URL inválida

- **WHEN** `NEXT_PUBLIC_SUPABASE_URL` no es una URL http/https válida
- **THEN** falla con el error `NEXT_PUBLIC_SUPABASE_URL no es una URL válida`

#### Scenario: Build sin credenciales

- **WHEN** se ejecuta `npm run build` sin credenciales de Supabase
- **THEN** el build completa (la validación solo ocurre en runtime)

### Requirement: Clientes creados solo en src/lib/supabase/

El sistema SHALL crear los clientes de Supabase únicamente en
`src/lib/supabase/`: el cliente de navegador (`createBrowserClient`, sesión
persistida en cookies, solo para componentes `'use client'`) y el cliente de
servidor (`createServerClient` con cookies de `next/headers`, un cliente nuevo
por invocación). Ningún código fuera de este módulo SHALL instanciar clientes.

#### Scenario: Cliente de navegador

- **WHEN** un componente `'use client'` necesita Supabase
- **THEN** usa `createClient` de `src/lib/supabase/client.ts` y la sesión se persiste en cookies

#### Scenario: Escritura de cookies desde un Server Component

- **WHEN** el `setAll` del cliente de servidor se invoca desde un Server Component donde no se pueden escribir cookies
- **THEN** el error se ignora (el refresco de sesión ocurre en el proxy)

### Requirement: Rutas canónicas en el bucket documents

El sistema SHALL construir las rutas de los objetos de Storage como
`<company_id>/<document_id>/<archivo>` (`buildDocumentPath`), rechazando
segmentos vacíos o que contengan `/`, `\` o `..`. El bucket de destino es
`documents` (privado).

#### Scenario: Ruta válida

- **WHEN** `buildDocumentPath` recibe companyId, documentId y fileName válidos
- **THEN** retorna `<company_id>/<document_id>/<archivo>`

#### Scenario: Segmento inválido

- **WHEN** algún segmento está vacío o contiene `/`, `\` o `..`
- **THEN** falla con el error `Segmento inválido: <label> ...`

### Requirement: Operaciones de Storage con cliente inyectado

El sistema SHALL proveer operaciones de subida, descarga, URL firmada (vencimiento
de una hora por defecto), URL pública y eliminación de objetos que reciben el
cliente de Supabase como parámetro (inversión de dependencias); ante error, cada
operación SHALL lanzar una excepción con un mensaje descriptivo.

#### Scenario: Subida con error

- **WHEN** la subida al Storage falla
- **THEN** se lanza la excepción `Error al subir el archivo: <mensaje>`

#### Scenario: URL firmada por defecto

- **WHEN** se llama a `createSignedUrl` sin indicar `expiresIn`
- **THEN** la URL se crea con vencimiento de 3600 segundos
