# Saldare Front

Aplicación web de Saldare (Next.js) para la gestión de extractos bancarios. Se
integra con Supabase para autenticación, base de datos y Storage. La interfaz
usa Material UI con un theme Material Design 3 propio.

## Requisitos

- Node.js `>=22.13.0` (ver `.nvmrc`; se recomienda `nvm use`).
- npm `>=10`.

## Instalación

```bash
npm install
cp .env.example .env.local
# Completar .env.local con los valores del dashboard de tu proyecto Supabase:
#  NEXT_PUBLIC_SUPABASE_URL: URL del proyecto (Settings → API).
#  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: publishable key (Settings → API Keys).
# Variables de la exportación CSV: CSV_EXPORT_BUCKET y CSV_PREVIEW_MAX_ROWS
# deben coincidir con el entorno desplegado de saliare-mastra (ver .env.example).
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000).

Las variables se validan en runtime (`src/lib/supabase/env.ts`): si falta una,
la aplicación falla con un mensaje que nombra la variable. `npm run build`
funciona sin credenciales.

## Scripts

| Script                 | Descripción                                                      |
| ---------------------- | ---------------------------------------------------------------- |
| `npm run dev`          | Servidor de desarrollo (Turbopack).                              |
| `npm run build`        | Build de producción.                                             |
| `npm start`            | Servir el build de producción.                                   |
| `npm run lint`         | ESLint.                                                          |
| `npm run format`       | Formatear con Prettier.                                          |
| `npm run format:check` | Verificar formato con Prettier.                                  |
| `npm run typecheck`    | `tsc --noEmit`.                                                  |
| `npm test`             | Tests unitarios (Vitest, una sola corrida).                      |
| `npm run test:watch`   | Tests en modo watch.                                             |
| `npm run db:types`     | Regenerar `src/lib/supabase/database.types.ts` contra el remoto. |

## Estructura

```text
src/
├── app/                    # App Router (páginas, route handlers, actions)
│   ├── (shell)/            # Route group de rutas autenticadas (layout con shell)
│   │   ├── dashboard/      # Landing post-login
│   │   ├── empresas/       # Companies del usuario, documentos y detalle
│   │   │   ├── page.tsx            # Lista de companies
│   │   │   ├── [companyId]/        # Documentos de la company
│   │   │   └── [companyId]/documentos/[docId]/  # Detalle + CSV
│   │   └── configuracion/  # Sección: preferencias
│   ├── actions/auth.ts     # Server Actions: signIn, signUp, signOut
│   ├── auth/confirm/       # GET: verificación de OTP por email
│   ├── auth/callback/      # GET: intercambio de código PKCE por sesión
│   ├── login/              # Inicio de sesión (pública)
│   └── signup/             # Registro (pública)
├── components/
│   ├── auth/               # Formularios de autenticación (MUI)
│   ├── companies/          # Lista de companies
│   ├── documents/          # Chip de estado y panel de CSV
│   ├── shell/              # AppShell, UserMenu y placeholders de sección
│   └── theme/              # ThemeRegistry (ThemeProvider de MUI + CssBaseline)
├── lib/
│   ├── auth/redirect.ts    # Redirecciones internas seguras (anti open-redirect)
│   ├── csv/                # Config del bucket de exportación y parser CSV
│   ├── documents/          # Etiquetas legibles de steps de procesamiento
│   ├── format/             # Formateo de fechas de la UI
│   ├── theme/              # Sistema de tema (ver sección Interfaz)
│   └── supabase/
│       ├── env.ts          # Validación de variables de entorno
│       ├── client.ts       # Cliente de navegador (createBrowserClient)
│       ├── server.ts       # Cliente de servidor (createServerClient + cookies)
│       ├── proxy.ts        # Refresco de sesión y protección de rutas
│       ├── queries.ts      # Consultas de lectura (companies, documents)
│       ├── storage.ts      # Operaciones de Storage (cliente inyectado)
│       └── database.types.ts # Tipos del esquema (regenerar con db:types)
├── proxy.ts                # Entrypoint del proxy (Next.js 16)
└── test/                   # Setup y helpers de tests
```

## Interfaz (Material UI)

La UI usa **MUI** con Emotion (`@mui/material-nextjs` para el App Router). El
theme se genera con Material Design 3 desde un color semilla:

- `src/lib/theme/config.ts`: única fuente de la paleta, el layout (alto del
  AppBar, ancho del drawer, breakpoint mobile) y las secciones de navegación
  (`SECTIONS`). Cambiar `SEED_COLOR` regenera toda la paleta tonal en modo
  claro y oscuro (vía `@material/material-color-utilities`).
- `src/lib/theme/color-scheme.ts`: modo claro/oscuro/sistema persistido en la
  cookie `saldare-color-scheme`. El layout raíz aplica la clase en `<html>` en
  servidor (sin FOUC) y `ThemeProvider` usa un `storageManager` de cookies
  propio.
- `src/components/shell/app-shell.tsx`: shell autenticado (AppBar y navegación
  lateral responsive); la sección `Empresas` se expande con las companies del
  usuario (obtenidas en el layout del route group `(shell)`, que además
  garantiza la sesión).

## Supabase

### Clientes

- **Navegador** (`src/lib/supabase/client.ts`): `createBrowserClient` tipado con
  `Database`; la sesión se persiste en cookies. Usar solo en componentes
  `'use client'`.
- **Servidor** (`src/lib/supabase/server.ts`): `createServerClient` con cookies
  de `next/headers`; un cliente nuevo por invocación. Usar en Server Components,
  Server Actions y Route Handlers.
- **Proxy** (`src/lib/supabase/proxy.ts` + `src/proxy.ts`): refresca la sesión
  en cada petición y redirige a `/login` cuando no hay sesión y la ruta no es
  pública (`/`, `/login`, `/signup`, `/auth/*`). El refresco en el proxy es
  obligatorio con `@supabase/ssr`.

### Storage

Bucket privado `documents` para extractos y archivos de documentos. La convención
de ruta es `<company_id>/<document_id>/<archivo>` (ver
`buildDocumentPath` en `src/lib/supabase/storage.ts`). Las políticas RLS de
`storage.objects` autorizan a miembros de la organización dueña de la empresa
(primer segmento de la ruta).

Los CSV de exportación que produce `saldare-mastra` viven en su propio bucket
privado (`CSV_EXPORT_BUCKET`, default `statement-exports`, hoy `stemdev`) con
path plano `<documentId>.csv`. El front solo los lee: la política SELECT que
los autoriza a los miembros de la organización dueña del documento se define
en `saldare-supabase`.

### Base de datos y migraciones

- **La fuente de verdad de la infraestructura Supabase es el repositorio
  `saldare-supabase`** (proyecto remoto `saldare`, ref
  `yoioewhruvtomnsabbuu`): allí viven las migraciones, el RLS, los buckets y
  la configuración de la CLI. Este repositorio no es dueño de migraciones ni
  del stack local.
- El esquema incluye `organizations`, `organization_members`, `companies`,
  `documents` y `movements`, con RLS multi-tenant por organización (funciones
  `is_organization_member`/`is_company_member`) y los buckets `documents` y
  de exportación CSV.
- **`documents.step`**: columna que usa el workflow de `saldare-mastra` para
  registrar el paso actual del procesamiento (spec `07-document-status`).
- Las claves foráneas no tienen `DEFAULT gen_random_uuid()`: insertar sin un
  `organization_id`/`company_id`/`document_id` válido falla.
- Tras aplicar un cambio de esquema desde `saldare-supabase`, regenerar los
  tipos de este repo:

```bash
export SUPABASE_ACCESS_TOKEN=<token personal de la cuenta Supabase>
npm run db:types   # genera contra el proyecto remoto
```

En Supabase Auth, configurar las URLs de redirección del entorno:
`/auth/confirm` y `/auth/callback`.

## Verificación

Antes de considerar terminada una tarea, ejecutar:

```bash
npm run lint && npm run format:check && npm run typecheck && npm test && npm run build
```

## Documentación de referencia

- Next.js: la documentación incluida en `node_modules/next/dist/docs/` (ver
  `AGENTS.md`).
- Supabase: https://supabase.com/docs (SSR:
  https://supabase.com/docs/guides/auth/server-side/nextjs).
