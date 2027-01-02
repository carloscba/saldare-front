import { SUPPORTED_BANKS } from './banks';

/**
 * Validación de la subida de extractos bancarios (change
 * `02-document-upload`): solo PDF (tipo `application/pdf` o extensión
 * `.pdf`), tamaño máximo 5 MiB (alineado con `MAX_PDF_SIZE_BYTES` de
 * `saldare-mastra`) y banco requerido. Ante cualquier violación se devuelve
 * un mensaje descriptivo y el llamador NO debe subir nada a Supabase.
 *
 * Módulo puro (sin I/O ni dependencias externas): recibe los datos mínimos
 * del archivo (`File` los cumple).
 */

/** Tamaño máximo del PDF de un extracto: 5 MiB. */
export const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024;

/** Datos mínimos de un archivo para validarlo (subconjunto de `File`). */
export interface UploadFile {
  name: string;
  type: string;
  size: number;
}

export type UploadValidation =
  { valid: true } | { valid: false; error: string };

function isPdf(file: UploadFile): boolean {
  return (
    file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
  );
}

/**
 * Valida archivo y banco antes de subir. El orden de los chequeos es
 * formato → tamaño → banco; el primer incumplimiento devuelve su mensaje.
 */
export function validateUpload({
  file,
  bank,
}: {
  file: UploadFile;
  bank: string | null | undefined;
}): UploadValidation {
  if (!isPdf(file)) {
    return { valid: false, error: 'Solo se aceptan archivos PDF.' };
  }

  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    return {
      valid: false,
      error: 'El archivo excede el tamaño máximo permitido de 5 MiB.',
    };
  }

  if (!bank || !(SUPPORTED_BANKS as readonly string[]).includes(bank)) {
    return { valid: false, error: 'Seleccioná un banco para el extracto.' };
  }

  return { valid: true };
}
