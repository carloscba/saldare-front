import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

const { getUserMock, redirectMock } = vi.hoisted(() => ({
  getUserMock: vi.fn(),
  redirectMock: vi.fn(),
}));

vi.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({ auth: { getUser: getUserMock } }),
}));
vi.mock('next/navigation', () => ({ redirect: redirectMock }));
vi.mock('@/components/shell/app-shell', () => ({
  AppShell: ({
    userEmail,
    children,
  }: {
    userEmail?: string;
    children: React.ReactNode;
  }) => (
    <div data-testid="app-shell" data-email={userEmail ?? ''}>
      {children}
    </div>
  ),
}));

import ShellLayout from './layout';

describe('(shell)/layout', () => {
  it('renderiza el AppShell con el email del usuario autenticado', async () => {
    getUserMock.mockResolvedValue({
      data: { user: { email: 'usuario@empresa.com' } },
    });

    const html = renderToStaticMarkup(
      await ShellLayout({ children: <p>Contenido</p> }),
    );

    expect(html).toContain('data-testid="app-shell"');
    expect(html).toContain('data-email="usuario@empresa.com"');
    expect(html).toContain('Contenido');
  });

  it('redirige a /login cuando no hay usuario', async () => {
    getUserMock.mockResolvedValue({ data: { user: null } });
    redirectMock.mockImplementation((path: string) => {
      throw new Error(`REDIRECT:${path}`);
    });

    await expect(ShellLayout({ children: <p>Contenido</p> })).rejects.toThrow(
      'REDIRECT:/login',
    );
    expect(redirectMock).toHaveBeenCalledWith('/login');
  });
});
