import { type NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/proxy';

export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Excluye estáticos de Next.js, favicon e imágenes:
     * - _next/static (archivos estáticos)
     * - _next/image (archivos de imagen optimizados)
     * - favicon.ico (favicon)
     * - imágenes .svg, .png, .jpg, .jpeg, .gif, .webp
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
