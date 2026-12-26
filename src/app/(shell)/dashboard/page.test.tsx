import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

const { getUserMock, signOutMock } = vi.hoisted(() => ({
  getUserMock: vi.fn(),
  signOutMock: vi.fn(),
}));

vi.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({ auth: { getUser: getUserMock } }),
}));
vi.mock('@/app/actions/auth', () => ({ signOut: signOutMock }));

import DashboardPage from './page';

describe('DashboardPage', () => {
  it('muestra la sesión del usuario con la opción de cerrar sesión', async () => {
    getUserMock.mockResolvedValue({
      data: { user: { email: 'usuario@empresa.com' } },
    });

    const html = renderToStaticMarkup(await DashboardPage());

    expect(html).toContain('Dashboard');
    expect(html).toContain('usuario@empresa.com');
    expect(html).toContain('Cerrar sesión');
    expect(html).toContain('<form');
  });

  it('no redirige por su cuenta: el guard de sesión vive en el layout del (shell)', async () => {
    getUserMock.mockResolvedValue({ data: { user: null } });

    const html = renderToStaticMarkup(await DashboardPage());

    expect(html).toContain('Dashboard');
  });
});
