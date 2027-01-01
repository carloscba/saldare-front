// Zona fija para que el formateo de fechas del render sea determinístico.
process.env.TZ = 'UTC';

import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi, beforeEach } from 'vitest';

const { createClientMock, getCompanyMock, listDocumentsMock, refreshMock } =
  vi.hoisted(() => ({
    createClientMock: vi.fn(),
    getCompanyMock: vi.fn(),
    listDocumentsMock: vi.fn(),
    refreshMock: vi.fn(),
  }));

vi.mock('@/lib/supabase/server', () => ({
  createClient: createClientMock,
}));
vi.mock('@/lib/supabase/queries', () => ({
  getCompany: getCompanyMock,
  listDocuments: listDocumentsMock,
}));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: refreshMock }),
}));

import CompanyDocumentsPage from './page';

const COMPANY_ID = '11111111-1111-1111-1111-111111111111';
const COMPANY = { id: COMPANY_ID, name: 'Empresa Uno' };

const DOCUMENTS = [
  {
    id: 'doc-enero',
    name: 'extracto-enero.pdf',
    status: 'SUCCESS',
    step: 'export-to-storage',
    pages: 3,
    created_at: '2027-01-15T10:30:00Z',
    company_id: COMPANY_ID,
  },
  {
    id: 'doc-diciembre',
    name: 'extracto-diciembre.pdf',
    status: 'ERROR',
    step: 'parse',
    pages: 0,
    created_at: '2027-01-01T08:00:00Z',
    company_id: COMPANY_ID,
  },
];

async function renderPage(companyId: string = COMPANY_ID) {
  return renderToStaticMarkup(
    await CompanyDocumentsPage({ params: Promise.resolve({ companyId }) }),
  );
}

describe('CompanyDocumentsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    createClientMock.mockResolvedValue({});
  });

  it('muestra los documentos con nombre, estado y fecha de creación', async () => {
    getCompanyMock.mockResolvedValue(COMPANY);
    listDocumentsMock.mockResolvedValue(DOCUMENTS);

    const html = await renderPage();

    expect(html).toContain('Empresa Uno');
    expect(html).toContain('extracto-enero.pdf');
    expect(html).toContain('Procesado');
    expect(html).toContain('extracto-diciembre.pdf');
    expect(html).toContain('Error');
    expect(html).toContain('15/1/27, 10:30');
    expect(html).toContain(
      `href="/empresas/${COMPANY_ID}/documentos/doc-enero"`,
    );
  });

  it('muestra el estado vacío cuando la company no tiene documentos', async () => {
    getCompanyMock.mockResolvedValue(COMPANY);
    listDocumentsMock.mockResolvedValue([]);

    const html = await renderPage();

    expect(html).toContain('todavía no tiene documentos');
  });

  it('muestra el estado no disponible para una company ajena o inexistente', async () => {
    getCompanyMock.mockResolvedValue(null);
    listDocumentsMock.mockResolvedValue(DOCUMENTS);

    const html = await renderPage('99999999-9999-9999-9999-999999999999');

    expect(html).toContain('Company no disponible');
    expect(html).not.toContain('extracto-enero.pdf');
    expect(listDocumentsMock).not.toHaveBeenCalled();
  });

  it('muestra el control de subida para una company del usuario', async () => {
    getCompanyMock.mockResolvedValue(COMPANY);
    listDocumentsMock.mockResolvedValue(DOCUMENTS);

    const html = await renderPage();

    expect(html).toContain('Subir extracto');
    expect(html).toContain('Archivo PDF');
  });

  it('no muestra el control de subida en el estado no disponible', async () => {
    getCompanyMock.mockResolvedValue(null);
    listDocumentsMock.mockResolvedValue(DOCUMENTS);

    const html = await renderPage('99999999-9999-9999-9999-999999999999');

    expect(html).not.toContain('Subir extracto');
  });
});
