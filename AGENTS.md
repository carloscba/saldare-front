<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# AGENTS.md — Saldare Front

Convenciones del proyecto `saldare-front` (Next.js + Supabase). La
documentación y los comentarios de código se escriben en español. Sigue una
**arquitectura hexagonal (ports & adapters)** adaptada a Next.js y los
principios **SOLID**, en línea con `saldare-mastra`.

## Arquitectura hexagonal

Las capas se mapean así sobre la estructura de este repo:

- **Interfaces (framework)**: `src/app/` (páginas, layouts, Server Actions y
  Route Handlers) y `src/components/`. Solo adaptan el protocolo (FormData,
  `redirect`, cookies, render) y delegan la lógica a `src/lib/`.
- **Aplicación y dominio**: `src/lib/` — lógica de negocio, helpers y reglas
  puras (p. ej. `safeRedirectPath` en `src/lib/auth/redirect.ts`,
  `buildDocumentPath` en `src/lib/supabase/storage.ts`).
- **Infraestructura (adapters)**: `src/lib/supabase/` — único punto de acceso
  a Supabase (clientes, Storage, tipos de base de datos).

### Regla de dependencia

Las dependencias apuntan siempre hacia el centro:

- `src/lib/` no importa de `src/app/` ni de `src/components/`.
- La lógica de negocio pura no importa `next/*` ni `@supabase/*`: las
  dependencias externas se reciben por parámetro (ver `uploadObject`, que
  recibe el `SupabaseClient` en vez de instanciarlo).
- Los clientes de Supabase se instancian **solo** en `src/lib/supabase/`
  (ver sección Supabase).
- `src/components/` no contiene lógica de negocio: presentación y delegación
  en Server Actions y helpers.

Cuando un módulo necesite una abstracción sobre un servicio externo, usar las
convenciones de nombres de la arquitectura:

| Tipo                             | Convención                                     | Ejemplo                       |
| -------------------------------- | ---------------------------------------------- | ----------------------------- |
| Ports (interfaces de aplicación) | `<Nombre>Port.ts`                              | `FileStoragePort.ts`          |
| Adapters de infraestructura      | `<Nombre>Adapter.ts`                           | `DocumentsStorageAdapter.ts`  |
| Casos de uso                     | `<verbo>-<sustantivo>.use-case.ts`             | `upload-document.use-case.ts` |
| Tests                            | mismo nombre con `.test.ts(x)` junto al código | `redirect.test.ts`            |

## Principios SOLID

- **S — Responsabilidad única**: cada archivo tiene una sola razón de cambiar.
  Server Actions y Route Handlers solo adaptan el protocolo; los helpers de
  `src/lib/` solo contienen lógica de negocio; los componentes solo
  presentación.
- **O — Abierto/Cerrado**: extender el comportamiento agregando
  implementaciones nuevas (helpers, adapters, ports) sin modificar el código
  que ya funciona.
- **L — Sustitución de Liskov**: las implementaciones de un mismo contrato
  deben ser intercambiables; por eso los tests reemplazan los adapters reales
  con mocks de `@supabase/ssr`, `next/headers` y `next/navigation`.
- **I — Segregación de interfaces**: los contratos son pequeños y específicos;
  cada helper expone solo lo que sus llamadores necesitan.
- **D — Inversión de dependencias**: la lógica de negocio depende de
  abstracciones, no de implementaciones concretas: los clientes de Supabase
  se reciben por parámetro en lugar de instanciarse dentro del módulo.

## Cómo agregar una funcionalidad

1. Escribir la lógica de negocio en `src/lib/` como módulo puro (sin I/O;
   dependencias externas por parámetro).
2. Si necesita un servicio externo, encapsular el acceso en
   `src/lib/supabase/` (o definir un port y su adapter si se introduce una
   abstracción nueva).
3. Exponer la mutación vía Server Action en `src/app/actions/` o Route Handler
   en `src/app/*/route.ts`; solo adaptan el protocolo y delegan en `src/lib/`.
4. Construir la UI en `src/components/` llamando a las actions y helpers, sin
   lógica de negocio propia.
5. Agregar tests unitarios junto al código, mockeando las dependencias
   externas (ver Testing y verificación).

## Supabase

- Crear clientes **siempre** a través de `src/lib/supabase/`:
  - `client.ts` (navegador, solo componentes `'use client'`),
  - `server.ts` (Server Components, Server Actions y Route Handlers),
  - `proxy.ts` (refresco de sesión en `src/proxy.ts`).
    No instanciar `createBrowserClient`/`createServerClient` en otro lugar.
- Nunca exponer secret keys ni service role keys en el frontend; el cliente usa
  únicamente `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
  (validadas en `src/lib/supabase/env.ts`). Las operaciones privilegiadas viven
  en `saldare-mastra` o en administración fuera de esta app.
- Los archivos de Storage usan la ruta `<company_id>/<document_id>/<archivo>`
  construida con `buildDocumentPath` en `src/lib/supabase/storage.ts`; el
  bucket es `documents` (privado). Los CSV de exportación que produce
  `saldare-mastra` viven en su propio bucket (`CSV_EXPORT_BUCKET`, default
  `statement-exports`, hoy `stemdev`) con path plano `<documentId>.csv`; el
  front solo los lee (la política de lectura vive en `saldare-supabase`).
- **La infraestructura de Supabase no es de este repo**: la fuente de verdad
  única de migraciones, RLS, buckets y configuración de la CLI es el
  repositorio `saldare-supabase` (proyecto remoto `saldare`, ref
  `yoioewhruvtomnsabbuu`). No crear ni editar migraciones aquí: todo cambio
  de esquema, política o bucket se hace en `saldare-supabase` siguiendo sus
  convenciones (migraciones idempotentes, nunca editar las ya aplicadas).
- Tras aplicar un cambio de esquema desde `saldare-supabase`, regenerar los
  tipos de este repo con `npm run db:types` (genera contra el proyecto
  remoto; requiere `SUPABASE_ACCESS_TOKEN` exportado) y mantener
  `src/lib/supabase/database.types.ts` coherente.
- RLS (referencial — las políticas se gestionan en `saldare-supabase`): las
  cinco tablas de negocio son multi-tenant por organización y el acceso se
  resuelve con las funciones `is_organization_member`/`is_company_member`;
  ninguna política debe filtrar solo por `authenticated`.

## Autenticación

- Mutaciones de sesión solo vía Server Actions en `src/app/actions/auth.ts`.
- Las redirecciones post-auth pasan por `safeRedirectPath`
  (`src/lib/auth/redirect.ts`) para evitar open redirects.

## Testing y verificación

- Tests unitarios con Vitest (`*.test.ts`/`*.test.tsx` junto al código, en
  `src/`). Mockear `@supabase/ssr`, `next/headers` y `next/navigation` en lugar
  de depender de una instancia real.
- Antes de dar por terminada una tarea, ejecutar en orden:

```bash
npm run lint
npm run format:check
npm run typecheck
npm test
npm run build
```

## Flujo de trabajo con OpenSpec

El comportamiento del sistema está versionado en `openspec/specs/` (una spec
por capability). Antes de implementar un cambio de comportamiento:

1. **Propón** el cambio con el skill `openspec-propose` (crea
   `openspec/changes/<nombre>/` con proposal, specs delta, design y tasks en
   español).
2. **Implementa** las tasks con `openspec-apply-change`, manteniendo los tests
   existentes en verde.
3. **Archiva** con `openspec-archive-change` cuando el cambio esté verificado;
   el archivado sincroniza las specs principales.

Reglas:

- Los cambios de comportamiento (nueva sección o página, Server Action, Route
  Handler, formato de datos, persistencia en Storage) requieren un change de
  OpenSpec; los refactorings internos sin cambio observable no.
- No dupliques en este archivo lo que ya describe una spec: aquí van las reglas
  de *cómo trabajar* (arquitectura, nombres, secretos), en `openspec/specs/` el
  *qué* hace el sistema.
- Usa `openspec validate --all` tras editar specs y `openspec list` para ver el
  estado.
