import { describe, expect, it } from 'vitest';
import { safeRedirectPath } from './redirect';

describe('safeRedirectPath', () => {
  it.each([
    ['/empresas/1?tab=general', '/empresas/1?tab=general'],
    ['/dashboard', '/dashboard'],
    ['/auth/confirm?next=/movements', '/auth/confirm?next=/movements'],
  ])('devuelve la ruta interna %s tal cual', (input, expected) => {
    expect(safeRedirectPath(input)).toBe(expected);
  });

  it.each([
    ['undefined', undefined],
    ['null', null],
    ['vacío', ''],
    ['sin slash inicial', 'dashboard'],
    ['host propio', '//evil.example'],
    ['URL absoluta https', 'https://evil.example'],
    ['URL absoluta http', 'http://evil.example/path'],
    ['con esquema en medio', '/ruta/https://evil.example'],
  ])('devuelve /dashboard para %s', (_label, input) => {
    expect(safeRedirectPath(input)).toBe('/dashboard');
  });
});
