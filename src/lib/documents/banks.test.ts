import { describe, expect, it } from 'vitest';
import { SUPPORTED_BANKS } from './banks';

describe('SUPPORTED_BANKS', () => {
  it('expone exactamente los cuatro bancos soportados', () => {
    expect([...SUPPORTED_BANKS]).toEqual([
      'Macro',
      'Galicia',
      'Santander',
      'Frances',
    ]);
  });

  it('no contiene valores repetidos', () => {
    expect(new Set(SUPPORTED_BANKS).size).toBe(SUPPORTED_BANKS.length);
  });
});
