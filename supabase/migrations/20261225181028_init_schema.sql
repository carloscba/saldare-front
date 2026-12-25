-- ============================================================================
-- Migración inicial del esquema de Saldare.
--
-- Basada en `docs/schema.sql` del repositorio de planificación (saldare-factory),
-- con dos correcciones acordadas en el diseño del cambio
-- `init-nextjs-supabase-front`:
--
--   1. Las columnas de clave foránea NO llevan `DEFAULT gen_random_uuid()`:
--      ese default en el dump ocultaba violaciones de FK. Las FK son reales
--      (`NOT NULL` + `REFERENCES`) y la inserción sin organization_id/company_id/
--      document_id válidos falla.
--   2. Se agrega `documents.step` (varchar nullable), columna que exige el spec
--      `07-document-status` y que usa `saldare-mastra`
--      (`SupabaseDocumentStatusAdapter.markStep`), pero que falta en el dump.
--
-- Incluye además:
--   - RLS multi-tenant en las cinco tablas (acceso por pertenencia a
--     organización, vía funciones `security definer`).
--   - Bucket privado `documents` en Storage con políticas por empresa,
--     usando la convención de ruta `<company_id>/<document_id>/<archivo>`.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Tablas de negocio
-- ----------------------------------------------------------------------------

create table public.organizations (
  id uuid not null default gen_random_uuid(),
  created_at timestamp with time zone not null default now(),
  name character varying not null,
  constraint organizations_pkey primary key (id),
  constraint organizations_name_key unique (name)
);

create table public.organization_members (
  id uuid not null default gen_random_uuid(),
  created_at timestamp with time zone not null default now(),
  organization_id uuid not null,
  user_id uuid not null default auth.uid(),
  constraint organization_members_pkey primary key (id),
  constraint organization_members_organization_id_fkey
    foreign key (organization_id) references public.organizations (id) on delete cascade,
  constraint organization_members_user_id_fkey
    foreign key (user_id) references auth.users (id) on delete cascade,
  constraint organization_members_organization_id_user_id_key
    unique (organization_id, user_id)
);

create table public.companies (
  id uuid not null default gen_random_uuid(),
  created_at timestamp with time zone not null default now(),
  name character varying not null,
  phone character varying,
  address character varying,
  email character varying,
  organization_id uuid not null,
  constraint companies_pkey primary key (id),
  constraint companies_name_key unique (name),
  constraint companies_organization_id_fkey
    foreign key (organization_id) references public.organizations (id) on delete cascade
);

create table public.documents (
  id uuid not null default gen_random_uuid(),
  created_at timestamp with time zone not null default now(),
  name character varying not null,
  path character varying not null,
  status character varying not null default 'PENDING',
  -- Paso actual del workflow `bank-statement-parsing` (spec 07-document-status).
  step character varying,
  company_id uuid not null,
  pages numeric not null default 0,
  markdown text,
  constraint documents_pkey primary key (id),
  constraint documents_company_id_fkey
    foreign key (company_id) references public.companies (id) on delete cascade,
  constraint documents_status_check
    check (status in ('PENDING', 'RUNNING', 'SUCCESS', 'ERROR'))
);

create table public.movements (
  id uuid not null default gen_random_uuid(),
  created_at timestamp with time zone not null default now(),
  document_id uuid not null,
  company_id uuid not null,
  account character varying,
  date date not null,
  description character varying not null,
  reference character varying,
  debit real not null,
  credit real not null,
  balance real not null,
  category character varying,
  constraint movements_pkey primary key (id),
  constraint movements_document_id_fkey
    foreign key (document_id) references public.documents (id) on delete cascade,
  constraint movements_company_id_fkey
    foreign key (company_id) references public.companies (id) on delete cascade
);

-- ----------------------------------------------------------------------------
-- Índices en columnas de clave foránea
-- ----------------------------------------------------------------------------

create index organization_members_user_id_idx
  on public.organization_members (user_id);

create index companies_organization_id_idx
  on public.companies (organization_id);

create index documents_company_id_idx
  on public.documents (company_id);

create index movements_document_id_idx
  on public.movements (document_id);

create index movements_company_id_idx
  on public.movements (company_id);

-- ----------------------------------------------------------------------------
-- Funciones auxiliares de pertenencia (security definer para evitar recursión
-- de RLS; search_path vacío para mitigar búsqueda de objetos maliciosa)
-- ----------------------------------------------------------------------------

create or replace function public.is_organization_member(org_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.organization_members om
    where om.organization_id = org_id
      and om.user_id = (select auth.uid())
  );
$$;

create or replace function public.is_company_member(company_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.companies c
    where c.id = company_id
      and public.is_organization_member(c.organization_id)
  );
$$;

-- La ruta esperada de un objeto del bucket `documents` es
-- `<company_id>/<document_id>/<archivo>`; el primer segmento identifica la
-- empresa. Se compara como texto para evitar errores de cast con rutas
-- arbitrarias.
create or replace function public.is_storage_object_in_user_company(object_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.companies c
    where c.id::text = split_part(object_name, '/', 1)
      and public.is_organization_member(c.organization_id)
  );
$$;

revoke all on function public.is_organization_member(uuid) from public;
revoke all on function public.is_company_member(uuid) from public;
revoke all on function public.is_storage_object_in_user_company(text) from public;

grant execute on function public.is_organization_member(uuid) to authenticated;
grant execute on function public.is_company_member(uuid) to authenticated;
grant execute on function public.is_storage_object_in_user_company(text) to authenticated;

-- ----------------------------------------------------------------------------
-- Row Level Security (multi-tenant por organización)
-- ----------------------------------------------------------------------------

alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.companies enable row level security;
alter table public.documents enable row level security;
alter table public.movements enable row level security;

-- organizations: lectura y edición solo para miembros de la organización.
-- Sin políticas de INSERT/DELETE desde el cliente: el alta de organizaciones
-- y su borrado son operaciones administrativas.
create policy organizations_select on public.organizations
  for select to authenticated
  using (public.is_organization_member(id));

create policy organizations_update on public.organizations
  for update to authenticated
  using (public.is_organization_member(id))
  with check (public.is_organization_member(id));

-- organization_members: lectura de las propias y de las de organizaciones
-- ajenas donde se es miembro. Sin INSERT/UPDATE/DELETE desde el cliente:
-- permitir el auto-alta sería una escalada de privilegios.
create policy organization_members_select on public.organization_members
  for select to authenticated
  using (
    user_id = (select auth.uid())
    or public.is_organization_member(organization_id)
  );

-- companies: CRUD completo para miembros de la organización dueña.
create policy companies_select on public.companies
  for select to authenticated
  using (public.is_organization_member(organization_id));

create policy companies_insert on public.companies
  for insert to authenticated
  with check (public.is_organization_member(organization_id));

create policy companies_update on public.companies
  for update to authenticated
  using (public.is_organization_member(organization_id))
  with check (public.is_organization_member(organization_id));

create policy companies_delete on public.companies
  for delete to authenticated
  using (public.is_organization_member(organization_id));

-- documents: CRUD completo para miembros de la organización de la empresa.
create policy documents_select on public.documents
  for select to authenticated
  using (public.is_company_member(company_id));

create policy documents_insert on public.documents
  for insert to authenticated
  with check (public.is_company_member(company_id));

create policy documents_update on public.documents
  for update to authenticated
  using (public.is_company_member(company_id))
  with check (public.is_company_member(company_id));

create policy documents_delete on public.documents
  for delete to authenticated
  using (public.is_company_member(company_id));

-- movements: CRUD completo para miembros de la organización de la empresa.
create policy movements_select on public.movements
  for select to authenticated
  using (public.is_company_member(company_id));

create policy movements_insert on public.movements
  for insert to authenticated
  with check (public.is_company_member(company_id));

create policy movements_update on public.movements
  for update to authenticated
  using (public.is_company_member(company_id))
  with check (public.is_company_member(company_id));

create policy movements_delete on public.movements
  for delete to authenticated
  using (public.is_company_member(company_id));

-- Privilegios: `anon` no accede a las tablas de negocio; `authenticated`
-- recibe los privilegios de DML (RLS sigue siendo la barrera definitiva).
-- `service_role` conserva sus privilegios por defecto de Supabase (BYPASSRLS).
revoke all on all tables in schema public from anon;
grant select, insert, update, delete on all tables in schema public to authenticated;

-- ----------------------------------------------------------------------------
-- Storage: bucket privado `documents` y políticas por empresa
-- ----------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('documents', 'documents', false)
on conflict (id) do nothing;

create policy documents_objects_select on storage.objects
  for select to authenticated
  using (
    bucket_id = 'documents'
    and public.is_storage_object_in_user_company(name)
  );

create policy documents_objects_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'documents'
    and public.is_storage_object_in_user_company(name)
  );

create policy documents_objects_update on storage.objects
  for update to authenticated
  using (
    bucket_id = 'documents'
    and public.is_storage_object_in_user_company(name)
  )
  with check (
    bucket_id = 'documents'
    and public.is_storage_object_in_user_company(name)
  );

create policy documents_objects_delete on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'documents'
    and public.is_storage_object_in_user_company(name)
  );
