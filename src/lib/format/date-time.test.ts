import { describe, expect, it } from 'vitest';
import { formatDateTime } from './date-time';

describe('formatDateTime', () => {
  it('formatea una fecha ISO con formato español y zona fija', () => {
    expect(formatDateTime('2027-01-01T10:30:00Z', 'UTC')).toBe('1/1/27, 10:30');
  });

  it('devuelve el valor crudo cuando la fecha es inválida', () => {
    expect(formatDateTime('no-es-una-fecha')).toBe('no-es-una-fecha');
  });
});
