import { describe, expect, it, vi } from 'vitest';
import {
  buildDocumentPath,
  createSignedUrl,
  downloadObject,
  getPublicUrl,
  removeObjects,
  STORAGE_BUCKETS,
  uploadObject,
  type SupabaseClientDB,
} from './storage';

interface FakeResult {
  data?: Record<string, unknown>;
  error?: { message: string } | null;
}

function createFakeClient(result: FakeResult = {}) {
  const calls: { method: string; args: unknown[] }[] = [];
  const record = (method: string) =>
    vi.fn((...args: unknown[]) => {
      calls.push({ method, args });
      return Promise.resolve(result);
    });

  const client = {
    storage: {
      from: vi.fn(() => ({
        upload: record('upload'),
        download: record('download'),
        createSignedUrl: record('createSignedUrl'),
        getPublicUrl: vi.fn((path: string) => {
          calls.push({ method: 'getPublicUrl', args: [path] });
          return { data: { publicUrl: `https://storage.example/${path}` } };
        }),
        remove: record('remove'),
      })),
    },
  };

  return { client: client as unknown as SupabaseClientDB, calls };
}

const COMPANY_ID = '11111111-1111-1111-1111-111111111111';
const DOCUMENT_ID = '22222222-2222-2222-2222-222222222222';

describe('STORAGE_BUCKETS', () => {
  it('define el bucket documents', () => {
    expect(STORAGE_BUCKETS.documents).toBe('documents');
  });
});

describe('buildDocumentPath', () => {
  it('construye la ruta <company_id>/<document_id>/<archivo>', () => {
    expect(
      buildDocumentPath({
        companyId: COMPANY_ID,
        documentId: DOCUMENT_ID,
        fileName: 'extracto.pdf',
      }),
    ).toBe(`${COMPANY_ID}/${DOCUMENT_ID}/extracto.pdf`);
  });

  it.each([
    [
      'companyId vacío',
      { companyId: '', documentId: DOCUMENT_ID, fileName: 'a.pdf' },
    ],
    [
      'documentId vacío',
      { companyId: COMPANY_ID, documentId: '  ', fileName: 'a.pdf' },
    ],
    [
      'fileName vacío',
      { companyId: COMPANY_ID, documentId: DOCUMENT_ID, fileName: '' },
    ],
    [
      'fileName con /',
      { companyId: COMPANY_ID, documentId: DOCUMENT_ID, fileName: 'sub/a.pdf' },
    ],
    [
      'fileName con \\',
      {
        companyId: COMPANY_ID,
        documentId: DOCUMENT_ID,
        fileName: 'sub\\a.pdf',
      },
    ],
    [
      'fileName con ..',
      { companyId: COMPANY_ID, documentId: DOCUMENT_ID, fileName: '..a.pdf' },
    ],
    [
      'companyId con ..',
      { companyId: '..%2F', documentId: DOCUMENT_ID, fileName: 'a.pdf' },
    ],
  ])('rechaza %s', (_label, input) => {
    expect(() => buildDocumentPath(input)).toThrow(/Segmento inválido/);
  });
});

describe('uploadObject', () => {
  it('sube el archivo al bucket y devuelve la ruta guardada', async () => {
    const path = buildDocumentPath({
      companyId: COMPANY_ID,
      documentId: DOCUMENT_ID,
      fileName: 'extracto.pdf',
    });
    const file = new Blob(['contenido'], { type: 'application/pdf' });
    const { client, calls } = createFakeClient({ data: { path } });

    const result = await uploadObject(client, {
      bucket: STORAGE_BUCKETS.documents,
      path,
      file,
      options: { contentType: 'application/pdf', upsert: false },
    });

    expect(result).toBe(path);
    expect(calls[0]).toEqual({
      method: 'upload',
      args: [path, file, { contentType: 'application/pdf', upsert: false }],
    });
  });

  it('propaga el error de Supabase con su mensaje', async () => {
    const { client } = createFakeClient({
      error: { message: 'bucket not found' },
    });

    await expect(
      uploadObject(client, {
        bucket: STORAGE_BUCKETS.documents,
        path: 'a/b/c.pdf',
        file: new Blob(['x']),
      }),
    ).rejects.toThrow('Error al subir el archivo: bucket not found');
  });
});

describe('downloadObject', () => {
  it('descarga el objeto y devuelve el blob', async () => {
    const blob = new Blob(['contenido']);
    const download = vi.fn(() => Promise.resolve({ data: blob, error: null }));
    const client = {
      storage: {
        from: vi.fn(() => ({ download })),
      },
    } as unknown as SupabaseClientDB;

    const result = await downloadObject(client, {
      bucket: STORAGE_BUCKETS.documents,
      path: 'a/b/c.pdf',
    });

    expect(result).toBe(blob);
    expect(download).toHaveBeenCalledWith('a/b/c.pdf');
  });

  it('propaga el error de Supabase con su mensaje', async () => {
    const { client } = createFakeClient({
      error: { message: 'object not found' },
    });

    await expect(
      downloadObject(client, {
        bucket: STORAGE_BUCKETS.documents,
        path: 'a/b/c.pdf',
      }),
    ).rejects.toThrow('Error al descargar el archivo: object not found');
  });
});

describe('createSignedUrl', () => {
  it('devuelve la URL firmada con el tiempo de expiración indicado', async () => {
    const { client, calls } = createFakeClient({
      data: { signedUrl: 'https://storage.example/signed' },
    });

    const url = await createSignedUrl(client, {
      bucket: STORAGE_BUCKETS.documents,
      path: 'a/b/c.pdf',
      expiresIn: 600,
    });

    expect(url).toBe('https://storage.example/signed');
    expect(calls[0]).toEqual({
      method: 'createSignedUrl',
      args: ['a/b/c.pdf', 600],
    });
  });

  it('usa 3600 segundos por defecto', async () => {
    const { client, calls } = createFakeClient({
      data: { signedUrl: 'https://storage.example/signed' },
    });

    await createSignedUrl(client, {
      bucket: STORAGE_BUCKETS.documents,
      path: 'a/b/c.pdf',
    });

    expect(calls[0]?.args[1]).toBe(3600);
  });

  it('propaga el error de Supabase con su mensaje', async () => {
    const { client } = createFakeClient({
      error: { message: 'expired' },
    });

    await expect(
      createSignedUrl(client, {
        bucket: STORAGE_BUCKETS.documents,
        path: 'a/b/c.pdf',
      }),
    ).rejects.toThrow('Error al crear la URL firmada: expired');
  });
});

describe('getPublicUrl', () => {
  it('devuelve la URL pública del objeto', () => {
    const { client } = createFakeClient();

    const url = getPublicUrl(client, {
      bucket: STORAGE_BUCKETS.documents,
      path: 'a/b/c.pdf',
    });

    expect(url).toContain('a/b/c.pdf');
  });
});

describe('removeObjects', () => {
  it('elimina las rutas indicadas', async () => {
    const { client, calls } = createFakeClient({});

    await removeObjects(client, {
      bucket: STORAGE_BUCKETS.documents,
      paths: ['a/b/1.pdf', 'a/b/2.pdf'],
    });

    expect(calls[0]).toEqual({
      method: 'remove',
      args: [['a/b/1.pdf', 'a/b/2.pdf']],
    });
  });

  it('propaga el error de Supabase con su mensaje', async () => {
    const { client } = createFakeClient({ error: { message: 'forbidden' } });

    await expect(
      removeObjects(client, {
        bucket: STORAGE_BUCKETS.documents,
        paths: ['a/b/1.pdf'],
      }),
    ).rejects.toThrow('Error al eliminar los objetos: forbidden');
  });
});
