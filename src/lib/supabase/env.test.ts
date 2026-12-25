import { afterEach, describe, expect, it, vi } from 'vitest';
import { getSupabaseEnv } from './env';

const URL_VALIDA = 'https://proyecto.supabase.co';
const CLAVE_VALIDA = 'sb_publishable_prueba';

describe('getSupabaseEnv', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('devuelve url y clave cuando la configuración es válida', () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', URL_VALIDA);
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', CLAVE_VALIDA);

    expect(getSupabaseEnv()).toEqual({ url: URL_VALIDA, key: CLAVE_VALIDA });
  });

  it('recorta espacios en los valores', () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', `  ${URL_VALIDA}  `);
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', ` ${CLAVE_VALIDA} `);

    expect(getSupabaseEnv()).toEqual({ url: URL_VALIDA, key: CLAVE_VALIDA });
  });

  it('falla con un mensaje que nombra la variable cuando falta NEXT_PUBLIC_SUPABASE_URL', () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', undefined);
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', CLAVE_VALIDA);

    expect(() => getSupabaseEnv()).toThrow(
      'Falta la variable de entorno NEXT_PUBLIC_SUPABASE_URL',
    );
  });

  it('falla con un mensaje que nombra la variable cuando NEXT_PUBLIC_SUPABASE_URL está vacía', () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '   ');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', CLAVE_VALIDA);

    expect(() => getSupabaseEnv()).toThrow(
      'Falta la variable de entorno NEXT_PUBLIC_SUPABASE_URL',
    );
  });

  it('falla con un mensaje que nombra la variable cuando falta NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', URL_VALIDA);
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', undefined);

    expect(() => getSupabaseEnv()).toThrow(
      'Falta la variable de entorno NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
    );
  });

  it('falla con un mensaje que nombra la variable cuando NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY está vacía', () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', URL_VALIDA);
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', '');

    expect(() => getSupabaseEnv()).toThrow(
      'Falta la variable de entorno NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
    );
  });

  it('falla cuando la URL no es una URL válida', () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'no-es-una-url');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', CLAVE_VALIDA);

    expect(() => getSupabaseEnv()).toThrow(
      'NEXT_PUBLIC_SUPABASE_URL no es una URL válida',
    );
  });

  it('falla cuando la URL usa un protocolo que no es http ni https', () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'ftp://proyecto.supabase.co');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', CLAVE_VALIDA);

    expect(() => getSupabaseEnv()).toThrow(
      'NEXT_PUBLIC_SUPABASE_URL no es una URL válida',
    );
  });
});
