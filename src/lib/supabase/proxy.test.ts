import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const { getClaims, createServerClient } = vi.hoisted(() => ({
  getClaims: vi.fn(),
  createServerClient: vi.fn(),
}));

vi.mock('@supabase/ssr', () => ({
  createServerClient,
}));

import { updateSession } from './proxy';

function request(pathname: string): NextRequest {
  return new NextRequest(`http://localhost:3000${pathname}`);
}

describe('updateSession', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://proyecto.supabase.co');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_prueba');
    vi.clearAllMocks();
    createServerClient.mockImplementation(
      (_url: string, _key: string, _options: unknown) => ({
        auth: { getClaims },
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('redirige a /login cuando una petición anónima solicita /dashboard', async () => {
    getClaims.mockResolvedValue({ data: undefined });

    const response = await updateSession(request('/dashboard'));

    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe(
      'http://localhost:3000/login',
    );
  });

  it('deja pasar /dashboard cuando hay sesión válida', async () => {
    getClaims.mockResolvedValue({
      data: { claims: { sub: 'user-1' } },
    });

    const response = await updateSession(request('/dashboard'));

    expect(response.status).toBe(200);
    expect(response.headers.get('location')).toBeNull();
  });

  it.each(['/login', '/signup', '/auth/confirm', '/'])(
    'deja pasar la ruta %s sin sesión',
    async (pathname) => {
      getClaims.mockResolvedValue({ data: undefined });

      const response = await updateSession(request(pathname));

      expect(response.status).toBe(200);
      expect(response.headers.get('location')).toBeNull();
    },
  );

  it('crea el cliente con las cookies de la petición y refleja las cookies renovadas en la respuesta', async () => {
    getClaims.mockResolvedValue({
      data: { claims: { sub: 'user-1' } },
    });
    createServerClient.mockImplementation(
      (_url: string, _key: string, options: unknown) => {
        const cookies = (
          options as {
            cookies: {
              getAll: () => { name: string; value: string }[];
              setAll: (
                cookiesToSet: {
                  name: string;
                  value: string;
                  options?: Record<string, unknown>;
                }[],
              ) => void;
            };
          }
        ).cookies;
        // Simula el refresco de sesión que hace el cliente real.
        cookies.setAll([
          { name: 'sb-refreshed', value: 'nuevo', options: { path: '/' } },
        ]);
        return { auth: { getClaims } };
      },
    );
    const req = request('/dashboard');

    const response = await updateSession(req);

    expect(response.status).toBe(200);
    expect(response.cookies.get('sb-refreshed')?.value).toBe('nuevo');
    // Las cookies renovadas también quedan en la petición para el render.
    expect(req.cookies.getAll()).toContainEqual(
      expect.objectContaining({ name: 'sb-refreshed', value: 'nuevo' }),
    );
  });

  it('propaga el error de configuración cuando faltan las variables', async () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', undefined);

    await expect(updateSession(request('/dashboard'))).rejects.toThrow(
      'Falta la variable de entorno NEXT_PUBLIC_SUPABASE_URL',
    );
    expect(createServerClient).not.toHaveBeenCalled();
  });
});
