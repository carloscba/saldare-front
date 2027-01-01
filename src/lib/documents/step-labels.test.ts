import { describe, expect, it } from 'vitest';
import { NO_STEP_LABEL, stepLabel } from './step-labels';

const STEPS_CONOCIDOS: [string, string][] = [
  ['upload', 'Subiendo el archivo'],
  ['cleanup', 'Limpiando el archivo temporal'],
  ['parse', 'Parseando el PDF'],
  ['macro-agent', 'Extrayendo movimientos (Macro)'],
  ['galicia-agent', 'Extrayendo movimientos (Galicia)'],
  ['santander-agent', 'Extrayendo movimientos (Santander)'],
  ['frances', 'Extrayendo movimientos (Francés)'],
  ['combine-movements', 'Combinando movimientos'],
  ['embed-descriptions', 'Generando embeddings de descripciones'],
  ['categorize', 'Categorizando movimientos'],
  ['export-csv', 'Exportando CSV'],
  ['export-to-storage', 'Subiendo el CSV al almacenamiento'],
];

describe('stepLabel', () => {
  it.each(STEPS_CONOCIDOS)(
    'mapea el step %s a su etiqueta legible',
    (step, etiqueta) => {
      expect(stepLabel(step)).toBe(etiqueta);
    },
  );

  it('devuelve el valor crudo de un step desconocido', () => {
    expect(stepLabel('paso-futuro-del-workflow')).toBe(
      'paso-futuro-del-workflow',
    );
  });

  it.each([
    ['nulo', null],
    ['indefinido', undefined],
    ['vacío', ''],
    ['solo espacios', '   '],
  ])('devuelve un guion para un step %s', (_caso, step) => {
    expect(stepLabel(step)).toBe(NO_STEP_LABEL);
  });
});
