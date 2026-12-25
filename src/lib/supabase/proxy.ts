import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import type { Database } from './database.types';
import { getSupabaseEnv } from './env';

const PUBLIC_PATHS = ['/', '/login', '/signup'];

function isPublicPath(pathname: string): boolean {
  if (PUBLIC_PATHS.includes(pathname)) {
    return true;
  }
  return pathname.startsWith('/auth/');
}

/**
 * Refresca la sesión de Supabase para la petición y redirige a `/login`
 * cuando no hay sesión y la ruta no es pública.
 *
 * El refresco de sesión en el proxy es obligatorio con `@supabase/ssr`: las
 * páginas renderizadas en servidor no siempre pueden escribir cookies.
 */
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const { url, key } = getSupabaseEnv();

  const supabase = createServerClient<Database>(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options),
        );
      },
    },
  });

  // IMPORTANTE: no ejecutar código entre `createServerClient` y
  // `supabase.auth.getClaims()`; un error podría desconectar usuarios al azar.
  const { data } = await supabase.auth.getClaims();
  const user = data?.claims;

  if (!user && !isPublicPath(request.nextUrl.pathname)) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = '/login';
    return NextResponse.redirect(redirectUrl);
  }

  // Devolver `supabaseResponse` sin recrearlo conserva las cookies renovadas.
  return supabaseResponse;
}
