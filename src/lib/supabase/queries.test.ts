import { describe, expect, it, vi } from 'vitest';
import {
  getCompany,
  getDocument,
  listCompanies,
  listDocuments,
  type SupabaseClientDB,
} from './queries';

interface FakeResult {
  data?: unknown;
  error?: { message: string } | null;
}

/**
 * Cliente Supabase falso con cadena de consulta grabable: cada método de la
 * cadena (`select`, `order`, `eq`) registra la llamada y devuelve la misma
 * cadena; la consulta resuelve (await directo o `maybeSingle`) con `result`.
 */
function createFakeClient(result: FakeResult = {}) {
  const calls: string[] = [];
  const record =
    (name: string) =>
    (...args: unknown[]) => {
      calls.push(`${name}(${args.map((a) => JSON.stringify(a)).join(', ')})`);
      return chain;
    };

  const chain: Record<string, unknown> = {};
  chain.select = record('select');
  chain.order = record('order');
  chain.eq = record('eq');
  chain.maybeSingle = vi.fn(() => {
    calls.push('maybeSingle');
    return Promise.resolve(result);
  });
  // La cadena es thenable: `await client.from(...).select(...)...` resuelve
  // con `result` (patrón de los query builders de supabase-js).
  chain.then = (
    onFulfilled: (value: unknown) => unknown,
    onRejected?: (reason: unknown) => unknown,
  ) => Promise.resolve(result).then(onFulfilled, onRejected);

  const from = vi.fn((table: string) => {
    calls.push(`from(${table})`);
    return chain;
  });

  return {
    client: { from } as unknown as SupabaseClientDB,
    calls,
  };
}

const COMPANY_ID = '11111111-1111-1111-1111-111111111111';
const DOCUMENT_ID = '22222222-2222-2222-2222-222222222222';

describe('listCompanies', () => {
  it('consulta companies con select id,name ordenadas por nombre', async () => {
    const companies = [{ id: COMPANY_ID, name: 'Empresa Uno' }];
    const { client, calls } = createFakeClient({ data: companies });

    await expect(listCompanies(client)).resolves.toEqual(companies);
    expect(calls).toEqual([
      'from(companies)',
      'select("id, name")',
      'order("name")',
    ]);
  });

  it('devuelve un array vacío cuando la consulta no tiene filas', async () => {
    const { client } = createFakeClient({ data: null });

    await expect(listCompanies(client)).resolves.toEqual([]);
  });

  it('falla con un mensaje descriptivo ante error', async () => {
    const { client } = createFakeClient({
      error: { message: 'boom' },
    });

    await expect(listCompanies(client)).rejects.toThrow(
      'Error al listar las companies: boom',
    );
  });
});

describe('getCompany', () => {
  it('filtra por id y devuelve la company', async () => {
    const company = { id: COMPANY_ID, name: 'Empresa Uno' };
    const { client, calls } = createFakeClient({ data: company });

    await expect(getCompany(client, COMPANY_ID)).resolves.toEqual(company);
    expect(calls).toContain(`eq("id", "${COMPANY_ID}")`);
    expect(calls).toContain('maybeSingle');
  });

  it('devuelve null cuando la company no existe o es ajena (RLS)', async () => {
    const { client } = createFakeClient({ data: null });

    await expect(getCompany(client, COMPANY_ID)).resolves.toBeNull();
  });

  it('falla con un mensaje descriptivo ante error', async () => {
    const { client } = createFakeClient({
      error: { message: 'boom' },
    });

    await expect(getCompany(client, COMPANY_ID)).rejects.toThrow(
      'Error al consultar la company: boom',
    );
  });
});

describe('listDocuments', () => {
  it('filtra por company_id y ordena created_at descendente', async () => {
    const documents = [
      {
        id: DOCUMENT_ID,
        name: 'extracto.pdf',
        status: 'SUCCESS',
        step: 'export-to-storage',
        pages: 3,
        created_at: '2027-01-01T10:00:00Z',
        company_id: COMPANY_ID,
      },
    ];
    const { client, calls } = createFakeClient({ data: documents });

    await expect(listDocuments(client, COMPANY_ID)).resolves.toEqual(documents);
    expect(calls).toContain('from(documents)');
    expect(calls).toContain(`eq("company_id", "${COMPANY_ID}")`);
    expect(calls).toContain('order("created_at", {"ascending":false})');
  });

  it('excluye markdown y path del selector', async () => {
    const { client, calls } = createFakeClient({ data: [] });

    await listDocuments(client, COMPANY_ID);
    const selectCall = calls.find((c) => c.startsWith('select('));
    expect(selectCall).toBeDefined();
    expect(selectCall).not.toContain('markdown');
    expect(selectCall).not.toContain('path');
  });

  it('devuelve un array vacío cuando la company no tiene documentos', async () => {
    const { client } = createFakeClient({ data: null });

    await expect(listDocuments(client, COMPANY_ID)).resolves.toEqual([]);
  });

  it('falla con un mensaje descriptivo ante error', async () => {
    const { client } = createFakeClient({
      error: { message: 'boom' },
    });

    await expect(listDocuments(client, COMPANY_ID)).rejects.toThrow(
      'Error al listar los documentos: boom',
    );
  });
});

describe('getDocument', () => {
  it('filtra por company_id e id y devuelve el documento', async () => {
    const document = {
      id: DOCUMENT_ID,
      name: 'extracto.pdf',
      status: 'SUCCESS',
      step: 'export-to-storage',
      pages: 3,
      created_at: '2027-01-01T10:00:00Z',
      company_id: COMPANY_ID,
    };
    const { client, calls } = createFakeClient({ data: document });

    await expect(getDocument(client, COMPANY_ID, DOCUMENT_ID)).resolves.toEqual(
      document,
    );
    expect(calls).toContain('from(documents)');
    expect(calls).toContain(`eq("company_id", "${COMPANY_ID}")`);
    expect(calls).toContain(`eq("id", "${DOCUMENT_ID}")`);
    expect(calls).toContain('maybeSingle');
  });

  it('devuelve null cuando el documento no existe o es ajeno (RLS)', async () => {
    const { client } = createFakeClient({ data: null });

    await expect(
      getDocument(client, COMPANY_ID, DOCUMENT_ID),
    ).resolves.toBeNull();
  });

  it('falla con un mensaje descriptivo ante error', async () => {
    const { client } = createFakeClient({
      error: { message: 'boom' },
    });

    await expect(getDocument(client, COMPANY_ID, DOCUMENT_ID)).rejects.toThrow(
      'Error al consultar el documento: boom',
    );
  });
});
