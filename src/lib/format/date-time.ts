/**
 * Formateo de fechas de la interfaz (módulo puro, sin dependencias).
 */

/**
 * Formatea una fecha ISO (p. ej. `created_at` de Supabase) con formato
 * local español: fecha corta + hora corta (ej. `1/1/2027, 10:30`).
 *
 * `timeZone` permite fijar la zona de presentación (los tests lo usan para
 * ser determinísticos); por defecto usa la zona del runtime.
 */
export function formatDateTime(iso: string, timeZone?: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return new Intl.DateTimeFormat('es', {
    dateStyle: 'short',
    timeStyle: 'short',
    ...(timeZone ? { timeZone } : {}),
  }).format(date);
}
