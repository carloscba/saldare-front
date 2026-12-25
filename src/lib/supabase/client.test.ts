import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { createBrowserClient } = vi.hoisted(() => ({
  createBrowserClient: vi.fn(() => ({ fake: 'browser-client' })),
}));

vi.mock('@supabase/ssr', () => ({
  createBrowserClient,
}));

import { createClient } from './client';

describe('createClient (browser)', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://proyecto.supabase.co');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_prueba');
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('crea el cliente de navegador con la URL y la publishable key configuradas', () => {
    const client = createClient();

    expect(createBrowserClient).toHaveBeenCalledWith(
      'https://proyecto.supabase.co',
      'sb_publishable_prueba',
    );
    expect(client).toEqual({ fake: 'browser-client' });
  });

  it('propaga el error de configuración cuando faltan las variables', () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', undefined);

    expect(() => createClient()).toThrow(
      'Falta la variable de entorno NEXT_PUBLIC_SUPABASE_URL',
    );
    expect(createBrowserClient).not.toHaveBeenCalled();
  });
});
