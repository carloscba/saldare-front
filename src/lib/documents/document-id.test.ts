import { afterEach, describe, expect, it, vi } from 'vitest';
import { generateDocumentId } from './document-id';

/** UUID v4 canónico: versión 4 y variante RFC 4122 (8, 9, a o b). */
const UUID_V4_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe('generateDocumentId', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('usa crypto.randomUUID() cuando está disponible (contexto seguro)', () => {
    const expected = '22222222-2222-4222-8222-222222222222';
    const randomUUID = vi.fn(() => expected);
    vi.stubGlobal('crypto', { randomUUID });

    expect(generateDocumentId()).toBe(expected);
    expect(randomUUID).toHaveBeenCalledOnce();
  });

  it('arma un UUID v4 con getRandomValues cuando no hay randomUUID (contexto no seguro)', () => {
    // Relleno determinista: el byte i vale i (00..0f). Tras fijar versión y
    // variante, bytes[6] = 0x46 y bytes[8] = 0x88 (el resto queda igual).
    vi.stubGlobal('crypto', {
      getRandomValues: (array: Uint8Array) => {
        array.forEach((_, index) => {
          array[index] = index;
        });
        return array;
      },
    });

    expect(generateDocumentId()).toBe('00010203-0405-4607-8809-0a0b0c0d0e0f');
  });

  it('el fallback genera UUIDs válidos y distintos en llamadas sucesivas', () => {
    let call = 0;
    vi.stubGlobal('crypto', {
      getRandomValues: (array: Uint8Array) => {
        array.forEach((_, index) => {
          array[index] = (call * 16 + index) % 256;
        });
        call += 1;
        return array;
      },
    });

    const first = generateDocumentId();
    const second = generateDocumentId();

    expect(first).toMatch(UUID_V4_REGEX);
    expect(second).toMatch(UUID_V4_REGEX);
    expect(second).not.toBe(first);
  });
});
