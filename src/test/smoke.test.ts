import { describe, expect, it } from 'vitest';

describe('configuración de Vitest', () => {
  it('carga la configuración y resuelve el alias', async () => {
    const { cn } = await import('@/lib/utils');
    expect(cn('a', false && 'b')).toBe('a');
  });
});
