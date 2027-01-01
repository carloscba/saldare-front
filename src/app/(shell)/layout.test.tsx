import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi, beforeEach } from 'vitest';

const { getUserMock, redirectMock, listCompaniesMock } = vi.hoisted(() => ({
  getUserMock: vi.fn(),
  redirectMock: vi.fn(),
  listCompaniesMock: vi.fn(),
}));

vi.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({ auth: { getUser: getUserMock } }),
}));
vi.mock('@/lib/supabase/queries', () => ({
  listCompanies: listCompaniesMock,
}));
vi.mock('next/navigation', () => ({ redirect: redirectMock }));
vi.mock('@/components/shell/app-shell', () => ({
  AppShell: ({
    userEmail,
    companies,
    children,
  }: {
    userEmail?: string;
    companies: { id: string; name: string }[];
    children: React.ReactNode;
  }) => (
    <div
      data-testid="app-shell"
      data-email={userEmail ?? ''}
      data-companies={companies.map((company) => company.name).join('|')}
    >
      {children}
    </div>
  ),
}));

import ShellLayout from './layout';

const COMPANIES = [
  { id: '11111111-1111-1111-1111-111111111111', name: 'Empresa Uno' },
  { id: '22222222-2222-2222-2222-222222222222', name: 'Empresa Dos' },
];

describe('(shell)/layout', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renderiza el AppShell con el email del usuario y sus companies', async () => {
    getUserMock.mockResolvedValue({
      data: { user: { email: 'usuario@empresa.com' } },
    });
    listCompaniesMock.mockResolvedValue(COMPANIES);

    const html = renderToStaticMarkup(
      await ShellLayout({ children: <p>Contenido</p> }),
    );

    expect(html).toContain('data-testid="app-shell"');
    expect(html).toContain('data-email="usuario@empresa.com"');
    expect(html).toContain('data-companies="Empresa Uno|Empresa Dos"');
    expect(html).toContain('Contenido');
    expect(listCompaniesMock).toHaveBeenCalledOnce();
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
    // Sin usuario no se consultan las companies.
    expect(listCompaniesMock).not.toHaveBeenCalled();
  });
});
