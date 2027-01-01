/**
 * Configuración de servidor para las exportaciones CSV de `saldare-mastra`.
 *
 * Variables de entorno (de servidor, no `NEXT_PUBLIC_`: solo las consume el
 * Server Component del detalle del documento):
 *
 * - `CSV_EXPORT_BUCKET`: bucket de Storage donde mastra sube
 *   `<documentId>.csv`. Default `statement-exports` (el mismo default de
 *   código de mastra). Debe coincidir con `SUPABASE_STORAGE_BUCKET` del
 *   entorno desplegado de mastra (hoy `stemdev`).
 * - `CSV_PREVIEW_MAX_ROWS`: tope de filas mostradas en la previsualización
 *   del CSV. Default `360`. Si está definida y no es un entero positivo, se
 *   falla con un mensaje que nombra la variable.
 *
 * La validación es diferida (se ejecuta al llamar a la función) para que
 * `npm run build` y los tests no requieran las variables definidas, siguiendo
 * el patrón de `src/lib/supabase/env.ts`.
 */

const CSV_PREVIEW_MAX_ROWS_ENV = 'CSV_PREVIEW_MAX_ROWS';

/** Default de código del bucket de exportación (coincide con mastra). */
export const DEFAULT_CSV_EXPORT_BUCKET = 'statement-exports';

/** Default de código del tope de filas del preview. */
export const DEFAULT_CSV_PREVIEW_MAX_ROWS = 360;

export interface CsvExportConfig {
  /** Bucket de Storage que contiene los `<documentId>.csv` de mastra. */
  bucket: string;
  /** Cantidad máxima de filas mostradas en la previsualización. */
  previewMaxRows: number;
}

/**
 * Lee y valida la configuración de exportación CSV. Las variables son
 * opcionales: si faltan, se usan los defaults documentados arriba.
 */
export function getCsvExportConfig(): CsvExportConfig {
  const bucket = process.env.CSV_EXPORT_BUCKET?.trim() ?? '';
  const rawMaxRows = process.env.CSV_PREVIEW_MAX_ROWS?.trim() ?? '';

  let previewMaxRows = DEFAULT_CSV_PREVIEW_MAX_ROWS;
  if (rawMaxRows) {
    const parsed = Number(rawMaxRows);
    if (!Number.isInteger(parsed) || parsed <= 0) {
      throw new Error(
        `${CSV_PREVIEW_MAX_ROWS_ENV} debe ser un entero positivo`,
      );
    }
    previewMaxRows = parsed;
  }

  return {
    bucket: bucket || DEFAULT_CSV_EXPORT_BUCKET,
    previewMaxRows,
  };
}
