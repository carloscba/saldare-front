import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';

const { createClientMock, refreshMock, storageUpload, insertMock } = vi.hoisted(
  () => {
    const storageUpload = vi.fn();
    const insertMock = vi.fn();
    return {
      createClientMock: vi.fn(),
      refreshMock: vi.fn(),
      storageUpload,
      insertMock,
    };
  },
);

vi.mock('@/lib/supabase/client', () => ({
  createClient: createClientMock,
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: refreshMock }),
}));

import { DocumentUploadForm } from './document-upload-form';

const COMPANY_ID = '11111111-1111-1111-1111-111111111111';
const DOCUMENT_ID = '22222222-2222-2222-2222-222222222222';
const FILE_NAME = 'extracto.pdf';
const EXPECTED_PATH = `${COMPANY_ID}/${DOCUMENT_ID}/${FILE_NAME}`;

function pdfFile(size = 1024): File {
  return new File([new Uint8Array(size)], FILE_NAME, {
    type: 'application/pdf',
  });
}

async function selectBank(
  user: ReturnType<typeof userEvent.setup>,
  bank: string,
) {
  await user.click(screen.getByRole('combobox', { name: /banco/i }));
  await user.click(await screen.findByRole('option', { name: bank }));
}

describe('DocumentUploadForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    createClientMock.mockReturnValue({
      storage: { from: vi.fn(() => ({ upload: storageUpload })) },
      from: vi.fn(() => ({ insert: insertMock })),
    });
    storageUpload.mockResolvedValue({
      data: { path: EXPECTED_PATH },
      error: null,
    });
    insertMock.mockResolvedValue({ data: null, error: null });
    vi.stubGlobal('crypto', { randomUUID: () => DOCUMENT_ID });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('sube el PDF a la ruta canónica, inserta la fila mínima, refresca y confirma', async () => {
    const user = userEvent.setup();
    render(<DocumentUploadForm companyId={COMPANY_ID} />);

    await user.upload(screen.getByLabelText(/archivo pdf/i), pdfFile());
    await selectBank(user, 'Macro');
    await user.click(screen.getByRole('button', { name: /subir extracto/i }));

    expect(storageUpload).toHaveBeenCalledWith(
      EXPECTED_PATH,
      expect.objectContaining({ name: FILE_NAME }),
      undefined,
    );
    expect(insertMock).toHaveBeenCalledWith({
      name: FILE_NAME,
      path: EXPECTED_PATH,
      bank: 'Macro',
      company_id: COMPANY_ID,
    });
    expect(refreshMock).toHaveBeenCalled();
    expect(
      await screen.findByText(/subido correctamente/i),
    ).toBeInTheDocument();
  });

  it('muestra el error de Storage y no inserta la fila cuando falla la subida', async () => {
    storageUpload.mockResolvedValue({
      data: null,
      error: { message: 'storage no disponible' },
    });
    const user = userEvent.setup();
    render(<DocumentUploadForm companyId={COMPANY_ID} />);

    await user.upload(screen.getByLabelText(/archivo pdf/i), pdfFile());
    await selectBank(user, 'Galicia');
    await user.click(screen.getByRole('button', { name: /subir extracto/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Error al subir el archivo: storage no disponible',
    );
    expect(insertMock).not.toHaveBeenCalled();
    expect(refreshMock).not.toHaveBeenCalled();
  });

  it('muestra el error de inserción cuando la fila falla después de subir', async () => {
    insertMock.mockResolvedValue({
      data: null,
      error: { message: 'new row violates row-level security policy' },
    });
    const user = userEvent.setup();
    render(<DocumentUploadForm companyId={COMPANY_ID} />);

    await user.upload(screen.getByLabelText(/archivo pdf/i), pdfFile());
    await selectBank(user, 'Santander');
    await user.click(screen.getByRole('button', { name: /subir extracto/i }));

    expect(storageUpload).toHaveBeenCalled();
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Error al insertar el documento: new row violates row-level security policy',
    );
    expect(refreshMock).not.toHaveBeenCalled();
  });

  it('muestra un error y no sube nada si falta el archivo', async () => {
    const user = userEvent.setup();
    render(<DocumentUploadForm companyId={COMPANY_ID} />);

    await user.click(screen.getByRole('button', { name: /subir extracto/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Seleccioná un archivo PDF',
    );
    expect(storageUpload).not.toHaveBeenCalled();
    expect(insertMock).not.toHaveBeenCalled();
  });

  it('muestra un error y no sube nada si falta el banco', async () => {
    const user = userEvent.setup();
    render(<DocumentUploadForm companyId={COMPANY_ID} />);

    await user.upload(screen.getByLabelText(/archivo pdf/i), pdfFile());
    await user.click(screen.getByRole('button', { name: /subir extracto/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Seleccioná un banco',
    );
    expect(storageUpload).not.toHaveBeenCalled();
    expect(insertMock).not.toHaveBeenCalled();
  });
});
