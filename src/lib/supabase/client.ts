import { createBrowserClient } from '@supabase/ssr';
import type { Database } from './database.types';
import { getSupabaseEnv } from './env';

/**
 * Crea el cliente de Supabase para componentes cliente ('use client').
 * La sesión se persiste en cookies para que el servidor pueda leerla.
 */
export function createClient() {
  const { url, key } = getSupabaseEnv();
  return createBrowserClient<Database>(url, key);
}
