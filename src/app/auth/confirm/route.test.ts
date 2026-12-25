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
  return new NextRequest(`http://localhost:3000/auth/confirm${query}`);
}

describe('GET /auth/confirm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    redirect.mockImplementation((path: string) => {
      throw new Error(`REDIRECT:${path}`);
    });
  });

  it('verifica el OTP y redirige a /dashboard cuando no hay next', async () => {
    const verifyOtp = vi.fn().mockResolvedValue({ error: null });
    createClient.mockResolvedValue({ auth: { verifyOtp } });

    await expect(
      GET(makeRequest('?token_hash=abc123&type=email')),
    ).rejects.toThrow('REDIRECT:/dashboard');
    expect(verifyOtp).toHaveBeenCalledWith({
      type: 'email',
      token_hash: 'abc123',
    });
  });

  it('redirige a un next interno seguro', async () => {
    const verifyOtp = vi.fn().mockResolvedValue({ error: null });
    createClient.mockResolvedValue({ auth: { verifyOtp } });

    await expect(
      GET(makeRequest('?token_hash=abc123&type=email&next=/movements')),
    ).rejects.toThrow('REDIRECT:/movements');
  });

  it('ignora un next externo y redirige a /dashboard', async () => {
    const verifyOtp = vi.fn().mockResolvedValue({ error: null });
    createClient.mockResolvedValue({ auth: { verifyOtp } });

    await expect(
      GET(
        makeRequest(
          '?token_hash=abc123&type=email&next=https%3A%2F%2Fevil.example',
        ),
      ),
    ).rejects.toThrow('REDIRECT:/dashboard');
  });

  it('redirige a /login con error cuando faltan token_hash o type', async () => {
    await expect(GET(makeRequest('?type=email'))).rejects.toThrow(
      /^REDIRECT:\/login\?error=/,
    );
    expect(createClient).not.toHaveBeenCalled();
  });

  it('redirige a /login con el error de Supabase cuando verifyOtp falla', async () => {
    const verifyOtp = vi
      .fn()
      .mockResolvedValue({ error: { message: 'OTP expired' } });
    createClient.mockResolvedValue({ auth: { verifyOtp } });

    await expect(
      GET(makeRequest('?token_hash=abc123&type=email')),
    ).rejects.toThrow(/^REDIRECT:\/login\?error=/);
    expect(redirect).toHaveBeenCalledWith(
      `/login?error=${encodeURIComponent('OTP expired')}`,
    );
  });
});
