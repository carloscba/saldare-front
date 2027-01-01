/**
 * Etiquetas legibles en español de los steps del workflow
 * `bank-statement-parsing` de `saldare-mastra`, que se registran en
 * `documents.step` durante el procesamiento de un extracto.
 *
 * Módulo puro (sin I/O ni dependencias externas). Un step desconocido se
 * muestra con su valor crudo; un step nulo o vacío se muestra con un guion.
 */

const STEP_LABELS: Readonly<Record<string, string>> = {
  upload: 'Subiendo el archivo',
  cleanup: 'Limpiando el archivo temporal',
  parse: 'Parseando el PDF',
  'macro-agent': 'Extrayendo movimientos (Macro)',
  'galicia-agent': 'Extrayendo movimientos (Galicia)',
  'santander-agent': 'Extrayendo movimientos (Santander)',
  frances: 'Extrayendo movimientos (Francés)',
  'combine-movements': 'Combinando movimientos',
  'embed-descriptions': 'Generando embeddings de descripciones',
  categorize: 'Categorizando movimientos',
  'export-csv': 'Exportando CSV',
  'export-to-storage': 'Subiendo el CSV al almacenamiento',
};

/** Guion con el que se muestra un documento sin step registrado. */
export const NO_STEP_LABEL = '—';

/**
 * Devuelve la etiqueta legible de un step del workflow. Steps desconocidos se
 * devuelven con su valor crudo (el workflow puede evolucionar y la UI no debe
 * romperse); valores nulos o vacíos devuelven `NO_STEP_LABEL`.
 */
export function stepLabel(step: string | null | undefined): string {
  const normalized = step?.trim();
  if (!normalized) {
    return NO_STEP_LABEL;
  }
  return STEP_LABELS[normalized] ?? normalized;
}
