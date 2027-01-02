/**
 * Bancos soportados para la subida de extractos bancarios (change
 * `02-document-upload`). El trigger de Supabase y el webhook de
 * `saldare-mastra` necesitan el banco en la fila `documents` para elegir el
 * agente de extracción correcto.
 *
 * Módulo puro (sin I/O ni dependencias externas). La lista se duplica a
 * propósito respecto de `saldare-mastra` (`bankSchema`): la alternativa
 * (consultar al servicio) acoplaría el front a un servicio que puede estar
 * caído, justo cuando se sube. La base de datos no valida el valor (la
 * columna `documents.bank` no tiene CHECK): la validación vive en los
 * consumidores.
 */

/** Bancos cuyo extracto puede procesar el sistema. */
export const SUPPORTED_BANKS = [
  'Macro',
  'Galicia',
  'Santander',
  'Frances',
] as const;

/** Banco soportado para la subida de un extracto. */
export type Bank = (typeof SUPPORTED_BANKS)[number];
