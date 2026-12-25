import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const { createClient, redirect } = vi.hoisted(() => ({
  createClient: vi.fn(),
  redirect: vi.fn(),
}));

vi.mock('@/lib/supabase/server', () => ({ createClient }));
vi.mock('next/navigation', () => ({ redirect }));

import { GET } from './route';

function makeRequest(query: string): NextRequest {
  return new NextRequest(`http://localhost:3000/auth/callback${query}`);
}

describe('GET /auth/callback', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    redirect.mockImplementation((path: string) => {
      throw new Error(`REDIRECT:${path}`);
    });
  });

  it('intercambia el code por sesión y redirige a /dashboard', async () => {
    const exchangeCodeForSession = vi.fn().mockResolvedValue({ error: null });
    createClient.mockResolvedValue({ auth: { exchangeCodeForSession } });

    await expect(GET(makeRequest('?code=abc123'))).rejects.toThrow(
      'REDIRECT:/dashboard',
    );
    expect(exchangeCodeForSession).toHaveBeenCalledWith('abc123');
  });

  it('redirige a un next interno seguro', async () => {
    const exchangeCodeForSession = vi.fn().mockResolvedValue({ error: null });
    createClient.mockResolvedValue({ auth: { exchangeCodeForSession } });

    await expect(
      GET(makeRequest('?code=abc123&next=/dashboard')),
    ).rejects.toThrow('REDIRECT:/dashboard');
  });

  it('ignora un next externo (host propio) y redirige a /dashboard', async () => {
    const exchangeCodeForSession = vi.fn().mockResolvedValue({ error: null });
    createClient.mockResolvedValue({ auth: { exchangeCodeForSession } });

    await expect(
      GET(makeRequest('?code=abc123&next=%2F%2Fevil.example')),
    ).rejects.toThrow('REDIRECT:/dashboard');
  });

  it('redirige a /login con error cuando falta el code', async () => {
    await expect(GET(makeRequest(''))).rejects.toThrow(
      /^REDIRECT:\/login\?error=/,
    );
    expect(createClient).not.toHaveBeenCalled();
  });

  it('redirige a /login con el error de Supabase cuando el intercambio falla', async () => {
    const exchangeCodeForSession = vi
      .fn()
      .mockResolvedValue({ error: { message: 'auth code invalid' } });
    createClient.mockResolvedValue({ auth: { exchangeCodeForSession } });

    await expect(GET(makeRequest('?code=abc123'))).rejects.toThrow(
      /^REDIRECT:\/login\?error=/,
    );
    expect(redirect).toHaveBeenCalledWith(
      `/login?error=${encodeURIComponent('auth code invalid')}`,
    );
  });
});
