# Saldare Front

Aplicación web de Saldare (Next.js) para la gestión de extractos bancarios. Se
integra con Supabase para autenticación, base de datos y Storage.

## Requisitos

- Node.js `>=22.13.0` (ver `.nvmrc`; se recomienda `nvm use`).
- npm `>=10`.
- Docker (solo para el stack local de Supabase; `supabase start` lo requiere).

## Instalación

```bash
npm install
cp .env.example .env.local
# Completar .env.local con los valores del dashboard de tu proyecto Supabase:
#  NEXT_PUBLIC_SUPABASE_URL: URL del proyecto (Settings → API).
#  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: publishable key (Settings → API Keys).
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000).

Las variables se validan en runtime (`src/lib/supabase/env.ts`): si falta una,
la aplicación falla con un mensaje que nombra la variable. `npm run build`
funciona sin credenciales.

## Scripts

| Script                    | Descripción                                                         |
| ------------------------- | ------------------------------------------------------------------- |
| `npm run dev`             | Servidor de desarrollo (Turbopack).                                 |
| `npm run build`           | Build de producción.                                                |
| `npm start`               | Servir el build de producción.                                      |
| `npm run lint`            | ESLint.                                                             |
| `npm run format`          | Formatear con Prettier.                                             |
| `npm run format:check`    | Verificar formato con Prettier.                                     |
| `npm run typecheck`       | `tsc --noEmit`.                                                     |
| `npm test`                | Tests unitarios (Vitest, una sola corrida).                         |
| `npm run test:watch`      | Tests en modo watch.                                                |
| `npm run db:start`        | Levantar el stack local de Supabase (requiere Docker).              |
| `npm run db:stop`         | Detener el stack local.                                             |
| `npm run db:reset`        | Resetear la base local y aplicar migraciones + seed.                |
| `npm run db:push`         | Aplicar migraciones pendientes al proyecto remoto enlazado.         |
| `npm run db:push:dry-run` | Simular el push al remoto.                                          |
| `npm run db:types`        | Regenerar `src/lib/supabase/database.types.ts` desde la base local. |

## Estructura

```text
src/
├── app/                    # App Router (páginas, route handlers, actions)
│   ├── actions/auth.ts     # Server Actions: signIn, signUp, signOut
│   ├── auth/confirm/       # GET: verificación de OTP por email
│   ├── auth/callback/      # GET: intercambio de código PKCE por sesión
│   ├── dashboard/          # Página protegida de verificación de sesión
│   ├── login/              # Inicio de sesión
│   └── signup/             # Registro
├── components/
│   ├── auth/               # Formularios de autenticación
│   └── ui/                 # Componentes shadcn/ui
├── lib/
│   ├── auth/redirect.ts    # Redirecciones internas seguras (anti open-redirect)
│   └── supabase/
│       ├── env.ts          # Validación de variables de entorno
│       ├── client.ts       # Cliente de navegador (createBrowserClient)
│       ├── server.ts       # Cliente de servidor (createServerClient + cookies)
│       ├── proxy.ts        # Refresco de sesión y protección de rutas
│       ├── storage.ts      # Helpers del bucket `documents`
│       └── database.types.ts # Tipos del esquema (regenerar con db:types)
├── proxy.ts                # Entrypoint del proxy (Next.js 16)
└── test/                   # Setup y helpers de tests
supabase/
├── config.jsonc            # Configuración del CLI local
└── migrations/             # Migraciones SQL versionadas
```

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

### Base de datos y migraciones

- La migración inicial (`supabase/migrations/*_init_schema.sql`) crea
  `organizations`, `organization_members`, `companies`, `documents` y
  `movements`, con RLS multi-tenant por organización y el bucket `documents`.
- **`documents.step`**: la migración incluye la columna `step` (varchar
  nullable) que usa el workflow de `saldare-mastra` para registrar el paso
  actual del procesamiento (spec `07-document-status`); no figura en el dump
  de referencia `docs/schema.sql`.
- Las claves foráneas no tienen `DEFAULT gen_random_uuid()`: insertar sin un
  `organization_id`/`company_id`/`document_id` válido falla.
- **Nota**: la validación de la migración contra un Postgres real (RLS, Storage
  y restricciones) queda pendiente en este entorno por falta de Docker. Ejecutar
  `npm run db:reset` cuando Docker esté disponible y probar el acceso con dos
  usuarios de organizaciones distintas antes de aplicar cambios al remoto.

### Stack local y remoto

```bash
npm run db:start          # levanta Supabase local (requiere Docker)
npm run db:reset          # recrea la base local con las migraciones
npm run db:types          # regenera los tipos de base de datos

# Proyecto remoto (una sola vez):
npx supabase login
npx supabase link --project-ref <project-ref>
npm run db:push:dry-run   # revisar qué se aplicaría
npm run db:push           # aplicar migraciones al remoto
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
