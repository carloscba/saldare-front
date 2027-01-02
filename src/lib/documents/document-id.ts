/**
 * Generación del id del documento en el cliente (change `02-document-upload`,
 * decisión 3 del design): la ruta canónica del objeto en Storage
 * (`<company_id>/<document_id>/<archivo>`) necesita un id único antes de
 * subir. El `id` de la fila `documents` lo genera la BD; este id solo se usa
 * en la ruta.
 *
 * `crypto.randomUUID()` solo existe en contextos seguros (HTTPS o
 * `localhost`): el dev por IP de red local (`http://192.168.1.x:3000`) es un
 * contexto no seguro y ese método es `undefined`. El fallback arma un UUID v4
 * a mano con `crypto.getRandomValues`, disponible en todos los contextos.
 *
 * Módulo puro (sin I/O ni dependencias externas): solo usa el global
 * `crypto`.
 */

/** Formatea un byte como par hex de dos dígitos. */
function toHex(byte: number): string {
  return byte.toString(16).padStart(2, '0');
}

/**
 * Arma un UUID v4 (formato 8-4-4-4-12) a partir de 16 bytes. Fija la versión
 * (4) y la variante (RFC 4122) como exige el estándar; `bytes` se muta.
 */
function uuidV4FromBytes(bytes: Uint8Array): string {
  bytes[6] = (bytes[6] & 0x0f) | 0x40; // versión 4
  bytes[8] = (bytes[8] & 0x3f) | 0x80; // variante RFC 4122
  const hex = [...bytes].map(toHex).join('');
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20, 32),
  ].join('-');
}

/**
 * Devuelve un id único (UUID v4) para el documento que se va a subir: usa
 * `crypto.randomUUID()` cuando está disponible (contextos seguros) y el
 * fallback con `crypto.getRandomValues` en el resto.
 */
export function generateDocumentId(): string {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID();
  }
  return uuidV4FromBytes(crypto.getRandomValues(new Uint8Array(16)));
}
