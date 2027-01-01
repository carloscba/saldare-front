// Zona fija para que el formateo de fechas del render sea determinístico.
process.env.TZ = 'UTC';

import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi, beforeEach } from 'vitest';

const {
  createClientMock,
  getCompanyMock,
  getDocumentMock,
  downloadObjectMock,
  createSignedUrlMock,
  getCsvExportConfigMock,
} = vi.hoisted(() => ({
  createClientMock: vi.fn(),
  getCompanyMock: vi.fn(),
  getDocumentMock: vi.fn(),
  downloadObjectMock: vi.fn(),
  createSignedUrlMock: vi.fn(),
  getCsvExportConfigMock: vi.fn(),
}));

vi.mock('@/lib/supabase/server', () => ({
  createClient: createClientMock,
}));
vi.mock('@/lib/supabase/queries', () => ({
  getCompany: getCompanyMock,
  getDocument: getDocumentMock,
}));
vi.mock('@/lib/supabase/storage', () => ({
  downloadObject: downloadObjectMock,
  createSignedUrl: createSignedUrlMock,
}));
vi.mock('@/lib/csv/config', () => ({
  getCsvExportConfig: getCsvExportConfigMock,
}));

import DocumentDetailPage from './page';

const COMPANY_ID = '11111111-1111-1111-1111-111111111111';
const DOCUMENT_ID = '22222222-2222-2222-2222-222222222222';
const BUCKET = 'stemdev';
const SIGNED_URL = `https://storage.example/${BUCKET}/${DOCUMENT_ID}.csv?token=abc`;

const COMPANY = { id: COMPANY_ID, name: 'Empresa Uno' };

function makeDocument(status: string) {
  return {
    id: DOCUMENT_ID,
    name: 'extracto-enero.pdf',
    status,
    step: 'export-to-storage',
    pages: 3,
    created_at: '2027-01-15T10:30:00Z',
    company_id: COMPANY_ID,
  };
}

const CSV_HEADER =
  'cuenta,fecha,descripcion,referencia,debito,credito,saldo,categoria';
const CSV_DOS_FILAS = [
  CSV_HEADER,
  'Cuenta 1,2027-01-05,Transferencia,REF-1,100.50,0,900.25,Transferencias',
  'Cuenta 1,2027-01-06,"Débito automático, servicios",REF-2,0,300,600.25,Servicios',
].join('\n');
const CSV_SOLO_ENCABEZADO = CSV_HEADER;

/** Blob mínimo con `text()` (downloadObject está mockeado). */
function fakeBlob(text: string): Blob {
  return { text: async () => text } as Blob;
}

async function renderPage() {
  return renderToStaticMarkup(
    await DocumentDetailPage({
      params: Promise.resolve({ companyId: COMPANY_ID, docId: DOCUMENT_ID }),
    }),
  );
}

describe('DocumentDetailPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    createClientMock.mockResolvedValue({});
    getCompanyMock.mockResolvedValue(COMPANY);
    getCsvExportConfigMock.mockReturnValue({
      bucket: BUCKET,
      previewMaxRows: 360,
    });
    getDocumentMock.mockResolvedValue(makeDocument('SUCCESS'));
    downloadObjectMock.mockResolvedValue(fakeBlob(CSV_DOS_FILAS));
    createSignedUrlMock.mockResolvedValue(SIGNED_URL);
  });

  it('muestra los datos de procesamiento del documento', async () => {
    const html = await renderPage();

    expect(html).toContain('extracto-enero.pdf');
    expect(html).toContain('Procesado');
    expect(html).toContain('Subiendo el CSV al almacenamiento');
    expect(html).toContain('Páginas: 3');
    expect(html).toContain('15/1/27, 10:30');
    expect(html).toContain(`href="/empresas/${COMPANY_ID}"`);
  });

  it('con SUCCESS obtiene el CSV del bucket configurado y ofrece preview y descarga', async () => {
    const html = await renderPage();

    expect(downloadObjectMock).toHaveBeenCalledWith(expect.anything(), {
      bucket: BUCKET,
      path: `${DOCUMENT_ID}.csv`,
    });
    expect(html).toContain('Vista previa del CSV');
    expect(html).toContain('cuenta');
    expect(html).toContain('Transferencia');
    expect(html).toContain('Débito automático, servicios');
    expect(html).toContain(`href="${SIGNED_URL}"`);
    expect(html).toContain('download="extracto-enero.csv"');
    expect(html).toContain('Descargar CSV');
  });

  it('trunca la previsualización al tope configurado e indica el total', async () => {
    getCsvExportConfigMock.mockReturnValue({
      bucket: BUCKET,
      previewMaxRows: 1,
    });

    const html = await renderPage();

    expect(html).toContain('Mostrando 1 de 2 filas');
    expect(html).toContain('Transferencia');
    expect(html).not.toContain('Débito automático');
  });

  it('muestra el estado vacío para un CSV con solo encabezado', async () => {
    downloadObjectMock.mockResolvedValue(fakeBlob(CSV_SOLO_ENCABEZADO));

    const html = await renderPage();

    expect(html).toContain('El documento no tiene movimientos');
    expect(html).toContain('Descargar CSV');
  });

  it.each(['PENDING', 'RUNNING'])(
    'con %s indica que el CSV estará disponible al finalizar',
    async (status) => {
      getDocumentMock.mockResolvedValue(makeDocument(status));

      const html = await renderPage();

      expect(html).toContain(
        'El CSV estará disponible cuando el procesamiento finalice.',
      );
      expect(html).not.toContain('Vista previa del CSV');
      expect(downloadObjectMock).not.toHaveBeenCalled();
      expect(createSignedUrlMock).not.toHaveBeenCalled();
    },
  );

  it('con ERROR indica que el CSV no se generó', async () => {
    getDocumentMock.mockResolvedValue(makeDocument('ERROR'));

    const html = await renderPage();

    expect(html).toContain(
      'El CSV no se generó por el fallo del procesamiento.',
    );
    expect(downloadObjectMock).not.toHaveBeenCalled();
  });

  it('muestra un error de la sección CSV si la obtención falla, sin romper la página', async () => {
    downloadObjectMock.mockRejectedValue(new Error('object not found'));

    const html = await renderPage();

    expect(html).toContain('No se pudo obtener el CSV del documento');
    expect(html).toContain('object not found');
    expect(html).toContain('extracto-enero.pdf');
  });

  it('muestra el estado no disponible cuando el documento no es del usuario', async () => {
    getDocumentMock.mockResolvedValue(null);

    const html = await renderPage();

    expect(html).toContain('Documento no disponible');
    expect(downloadObjectMock).not.toHaveBeenCalled();
  });
});
