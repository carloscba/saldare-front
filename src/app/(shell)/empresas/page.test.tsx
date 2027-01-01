import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi, beforeEach } from 'vitest';

const { createClientMock, listCompaniesMock } = vi.hoisted(() => ({
  createClientMock: vi.fn(),
  listCompaniesMock: vi.fn(),
}));

vi.mock('@/lib/supabase/server', () => ({
  createClient: createClientMock,
}));
vi.mock('@/lib/supabase/queries', () => ({
  listCompanies: listCompaniesMock,
}));

import EmpresasPage from './page';

const COMPANY_ID = '11111111-1111-1111-1111-111111111111';

describe('EmpresasPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    createClientMock.mockResolvedValue({});
  });

  it('muestra las companies con enlace a la página de documentos', async () => {
    listCompaniesMock.mockResolvedValue([
      { id: COMPANY_ID, name: 'Empresa Uno' },
      { id: '22222222-2222-2222-2222-222222222222', name: 'Empresa Dos' },
    ]);

    const html = renderToStaticMarkup(await EmpresasPage());

    expect(html).toContain('Empresas');
    expect(html).toContain('Empresa Uno');
    expect(html).toContain('Empresa Dos');
    expect(html).toContain(`href="/empresas/${COMPANY_ID}"`);
    // La organización no aparece en ninguna parte.
    expect(html).not.toMatch(/organización/i);
  });

  it('muestra el estado vacío cuando el usuario no tiene companies', async () => {
    listCompaniesMock.mockResolvedValue([]);

    const html = renderToStaticMarkup(await EmpresasPage());

    expect(html).toContain('Empresas');
    expect(html).toContain('Todavía no hay companies');
  });
});
