import { beforeEach, describe, expect, it, vi } from 'vitest';

const { createClient, redirect, headers } = vi.hoisted(() => ({
  createClient: vi.fn(),
  redirect: vi.fn(),
  headers: vi.fn(),
}));

vi.mock('@/lib/supabase/server', () => ({ createClient }));
vi.mock('next/navigation', () => ({ redirect }));
vi.mock('next/headers', () => ({ headers }));

import { signIn, signOut, signUp } from './auth';

function buildFormData(fields: Record<string, string>): FormData {
  const formData = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    formData.set(key, value);
  }
  return formData;
}

function makeAuthMock(): {
  signInWithPassword: ReturnType<typeof vi.fn>;
  signUp: ReturnType<typeof vi.fn>;
  signOut: ReturnType<typeof vi.fn>;
} {
  const auth = {
    signInWithPassword: vi.fn(),
    signUp: vi.fn(),
    signOut: vi.fn(),
  };
  createClient.mockResolvedValue({ auth });
  return auth;
}

describe('auth actions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    redirect.mockImplementation((path: string) => {
      throw new Error(`REDIRECT:${path}`);
    });
    headers.mockResolvedValue(new Headers({ origin: 'http://localhost:3000' }));
  });

  describe('signIn', () => {
    it('rechaza campos vacíos sin crear el cliente', async () => {
      const result = await signIn(
        {},
        buildFormData({ email: '', password: '' }),
      );

      expect(result).toEqual({ error: 'Email y contraseña son obligatorios.' });
      expect(createClient).not.toHaveBeenCalled();
    });

    it('devuelve el error de Supabase cuando las credenciales son inválidas', async () => {
      const auth = makeAuthMock();
      auth.signInWithPassword.mockResolvedValue({
        error: { message: 'Invalid login credentials' },
      });

      const result = await signIn(
        {},
        buildFormData({ email: 'a@b.com', password: 'wrong' }),
      );

      expect(auth.signInWithPassword).toHaveBeenCalledWith({
        email: 'a@b.com',
        password: 'wrong',
      });
      expect(result).toEqual({ error: 'Invalid login credentials' });
      expect(redirect).not.toHaveBeenCalled();
    });

    it('redirige a /dashboard cuando el inicio de sesión es exitoso', async () => {
      const auth = makeAuthMock();
      auth.signInWithPassword.mockResolvedValue({ error: null });

      await expect(
        signIn({}, buildFormData({ email: 'a@b.com', password: 'secret' })),
      ).rejects.toThrow('REDIRECT:/dashboard');
    });
  });

  describe('signUp', () => {
    it('rechaza campos vacíos sin crear el cliente', async () => {
      const result = await signUp({}, buildFormData({ email: 'a@b.com' }));

      expect(result).toEqual({ error: 'Email y contraseña son obligatorios.' });
      expect(createClient).not.toHaveBeenCalled();
    });

    it('registra con emailRedirectTo a /auth/confirm y devuelve mensaje de confirmación', async () => {
      const auth = makeAuthMock();
      auth.signUp.mockResolvedValue({ error: null });

      const result = await signUp(
        {},
        buildFormData({ email: 'nuevo@b.com', password: 'secret' }),
      );

      expect(auth.signUp).toHaveBeenCalledWith({
        email: 'nuevo@b.com',
        password: 'secret',
        options: {
          emailRedirectTo: 'http://localhost:3000/auth/confirm?next=/dashboard',
        },
      });
      expect(result).toEqual({
        message: 'Revisá tu email para confirmar la cuenta.',
      });
    });

    it('devuelve el error de Supabase cuando el registro falla', async () => {
      const auth = makeAuthMock();
      auth.signUp.mockResolvedValue({
        error: { message: 'User already registered' },
      });

      const result = await signUp(
        {},
        buildFormData({ email: 'nuevo@b.com', password: 'secret' }),
      );

      expect(result).toEqual({ error: 'User already registered' });
    });
  });

  describe('signOut', () => {
    it('cierra la sesión y redirige a /login', async () => {
      const auth = makeAuthMock();
      auth.signOut.mockResolvedValue({ error: null });

      await expect(signOut()).rejects.toThrow('REDIRECT:/login');
      expect(auth.signOut).toHaveBeenCalled();
    });
  });
});
