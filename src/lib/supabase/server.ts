import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import type { Database } from './database.types';
import { getSupabaseEnv } from './env';

/**
 * Crea el cliente de Supabase para el servidor (Server Components, Server
 * Actions y Route Handlers). Se crea un cliente nuevo por invocación: no debe
 * guardarse en una variable global (recomendación de Supabase para Fluid
 * compute).
 */
export async function createClient() {
  const cookieStore = await cookies();
  const { url, key } = getSupabaseEnv();

  return createServerClient<Database>(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // `setAll` se llamó desde un Server Component, donde no se pueden
          // escribir cookies. Se ignora: el refresco de sesión ocurre en el
          // proxy (`src/proxy.ts`).
        }
      },
    },
  });
}
