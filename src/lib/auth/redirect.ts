/**
 * Devuelve un destino de redirección interno seguro.
 *
 * Rechaza valores vacíos, rutas sin `/` inicial, redirecciones a host propio
 * (`//host`) y URLs absolutas (`://`), devolviendo `/dashboard` en esos
 * casos. Evita open redirects en las rutas `/auth/*`.
 */
export function safeRedirectPath(next?: string | null): string {
  if (!next) {
    return '/dashboard';
  }
  if (!next.startsWith('/')) {
    return '/dashboard';
  }
  if (next.startsWith('//')) {
    return '/dashboard';
  }
  if (next.includes('://')) {
    return '/dashboard';
  }
  return next;
}
