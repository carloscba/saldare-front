const SUPABASE_URL_ENV = 'NEXT_PUBLIC_SUPABASE_URL';
const SUPABASE_KEY_ENV = 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY';

export interface SupabaseEnv {
  url: string;
  key: string;
}

/**
 * Lee y valida la configuración pública de Supabase.
 *
 * La validación es diferida (se ejecuta al llamar a la función) para que
 * `npm run build` y los tests no requieran credenciales reales: si falta una
 * variable, el error aparece en runtime con un mensaje claro.
 *
 * Las variables se leen con referencias estáticas `process.env.NEXT_PUBLIC_*`
 * porque Next.js solo las reemplaza en el bundle del cliente cuando se
 * escriben literalmente.
 */
export function getSupabaseEnv(): SupabaseEnv {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? '';
  if (!url) {
    throw new Error(`Falta la variable de entorno ${SUPABASE_URL_ENV}`);
  }

  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ?? '';
  if (!key) {
    throw new Error(`Falta la variable de entorno ${SUPABASE_KEY_ENV}`);
  }

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error(`${SUPABASE_URL_ENV} no es una URL válida`);
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error(`${SUPABASE_URL_ENV} no es una URL válida`);
  }

  return { url, key };
}
