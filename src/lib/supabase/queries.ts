import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

/**
 * Consultas a las tablas de negocio (`companies` y `documents`).
 *
 * Capa de infraestructura: recibe el cliente de Supabase por parámetro
 * (inversión de dependencias, nunca lo instancia). El filtrado multi-tenant
 * lo resuelve el RLS de cada tabla vía la sesión del usuario: las consultas
 * solo devuelven filas de las organizaciones a las que el usuario pertenece,
 * y las inserciones solo las autoriza el RLS por pertenencia a la empresa.
 *
 * Los selectores de `documents` excluyen `markdown` (contenido parseado, no
 * se muestra en la UI ni es necesario para listados ni detalle).
 */

export type SupabaseClientDB = SupabaseClient<Database>;

/** Company mínima para navegación y encabezados (id + nombre). */
export interface CompanyNavItem {
  id: string;
  name: string;
}

export type DocumentRow = Database['public']['Tables']['documents']['Row'];

/**
 * Proyección de `documents` que consumen la UI: excluye `markdown` (contenido
 * parseado, posiblemente enorme) y `path` (ruta del objeto original en el
 * bucket `documents`, irrelevante para el listado y el detalle).
 */
export type DocumentSummary = Pick<
  DocumentRow,
  'id' | 'name' | 'status' | 'step' | 'pages' | 'created_at' | 'company_id'
>;

const COMPANY_COLUMNS = 'id, name';
const DOCUMENT_COLUMNS =
  'id, name, status, step, pages, created_at, company_id';

/**
 * Lista las companies de las organizaciones del usuario autenticado (RLS),
 * ordenadas por nombre. Los nombres de company son globalmente únicos, así
 * que la lista es plana aunque el usuario pertenezca a varias organizaciones.
 */
export async function listCompanies(
  client: SupabaseClientDB,
): Promise<CompanyNavItem[]> {
  const { data, error } = await client
    .from('companies')
    .select(COMPANY_COLUMNS)
    .order('name');
  if (error) {
    throw new Error(`Error al listar las companies: ${error.message}`);
  }
  return data ?? [];
}

/**
 * Devuelve la company solicitada o `null` si no existe o no pertenece a una
 * organización del usuario (RLS devuelve cero filas en ambos casos, sin
 * revelar cuál de los dos ocurrió).
 */
export async function getCompany(
  client: SupabaseClientDB,
  companyId: string,
): Promise<CompanyNavItem | null> {
  const { data, error } = await client
    .from('companies')
    .select(COMPANY_COLUMNS)
    .eq('id', companyId)
    .maybeSingle();
  if (error) {
    throw new Error(`Error al consultar la company: ${error.message}`);
  }
  return data;
}

/**
 * Lista los documentos de una company, del más reciente al más antiguo.
 * Con `companyId` ajeno o inexistente devuelve un array vacío (RLS).
 */
export async function listDocuments(
  client: SupabaseClientDB,
  companyId: string,
): Promise<DocumentSummary[]> {
  const { data, error } = await client
    .from('documents')
    .select(DOCUMENT_COLUMNS)
    .eq('company_id', companyId)
    .order('created_at', { ascending: false });
  if (error) {
    throw new Error(`Error al listar los documentos: ${error.message}`);
  }
  return data ?? [];
}

/**
 * Devuelve el documento solicitado de la company indicada, o `null` si no
 * existe, no pertenece a esa company o la company no es del usuario (RLS).
 */
export async function getDocument(
  client: SupabaseClientDB,
  companyId: string,
  documentId: string,
): Promise<DocumentSummary | null> {
  const { data, error } = await client
    .from('documents')
    .select(DOCUMENT_COLUMNS)
    .eq('company_id', companyId)
    .eq('id', documentId)
    .maybeSingle();
  if (error) {
    throw new Error(`Error al consultar el documento: ${error.message}`);
  }
  return data;
}

/**
 * Inserta la fila de un documento cuyo PDF ya fue subido al bucket
 * `documents` (change `02-document-upload`). Solo envía `name`, `path`,
 * `bank` y `company_id`: `status` queda en su default `PENDING` y `step` en
 * `NULL` (defaults de la BD); el trigger de Supabase dispara el
 * procesamiento con ese INSERT. El RLS autoriza la inserción solo por
 * pertenencia del usuario a la organización de la company.
 */
export async function insertDocument(
  client: SupabaseClientDB,
  {
    name,
    path,
    bank,
    companyId,
  }: {
    name: string;
    path: string;
    bank: string;
    companyId: string;
  },
): Promise<void> {
  const { error } = await client.from('documents').insert({
    name,
    path,
    bank,
    company_id: companyId,
  });
  if (error) {
    throw new Error(`Error al insertar el documento: ${error.message}`);
  }
}
