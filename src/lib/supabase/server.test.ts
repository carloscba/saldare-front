import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { createServerClient } = vi.hoisted(() => ({
  createServerClient: vi.fn(
    (_url: string, _key: string, _options: unknown) => ({
      fake: 'server-client',
    }),
  ),
}));

const cookieStoreMock = {
  getAll: vi.fn(() => [{ name: 'sb-token', value: 'abc' }]),
  set: vi.fn(),
};

vi.mock('@supabase/ssr', () => ({
  createServerClient,
}));

vi.mock('next/headers', () => ({
  cookies: vi.fn(async () => cookieStoreMock),
}));

import { createClient } from './server';

describe('createClient (server)', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://proyecto.supabase.co');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_prueba');
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('crea el cliente de servidor con la configuración y las cookies de la petición', async () => {
    const client = await createClient();

    expect(createServerClient).toHaveBeenCalledTimes(1);
    const [url, key, options] = vi.mocked(createServerClient).mock.calls[0];
    expect(url).toBe('https://proyecto.supabase.co');
    expect(key).toBe('sb_publishable_prueba');
    expect(
      (options as { cookies: { getAll: () => unknown } }).cookies.getAll(),
    ).toEqual([{ name: 'sb-token', value: 'abc' }]);
    expect(client).toEqual({ fake: 'server-client' });
  });

  it('escribe las cookies actualizadas por Supabase con setAll', async () => {
    await createClient();

    const options = vi.mocked(createServerClient).mock.calls[0][2] as {
      cookies: {
        setAll: (
          cookiesToSet: {
            name: string;
            value: string;
            options?: Record<string, unknown>;
          }[],
        ) => void;
      };
    };

    options.cookies.setAll([
      { name: 'sb-token', value: 'nuevo', options: { path: '/' } },
    ]);

    expect(cookieStoreMock.set).toHaveBeenCalledWith('sb-token', 'nuevo', {
      path: '/',
    });
  });

  it('ignora el error cuando no se pueden escribir cookies (Server Component)', async () => {
    cookieStoreMock.set.mockImplementationOnce(() => {
      throw new Error('cannot set cookies in a Server Component');
    });

    await createClient();

    const options = vi.mocked(createServerClient).mock.calls[0][2] as {
      cookies: {
        setAll: (cookiesToSet: { name: string; value: string }[]) => void;
      };
    };

    expect(() =>
      options.cookies.setAll([{ name: 'sb-token', value: 'nuevo' }]),
    ).not.toThrow();
  });

  it('propaga el error de configuración cuando faltan las variables', async () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', undefined);

    await expect(createClient()).rejects.toThrow(
      'Falta la variable de entorno NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
    );
    expect(createServerClient).not.toHaveBeenCalled();
  });
});
