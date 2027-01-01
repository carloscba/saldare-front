import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_CSV_EXPORT_BUCKET,
  DEFAULT_CSV_PREVIEW_MAX_ROWS,
  getCsvExportConfig,
} from './config';

describe('getCsvExportConfig', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('usa los defaults cuando las variables no están definidas', () => {
    vi.stubEnv('CSV_EXPORT_BUCKET', undefined);
    vi.stubEnv('CSV_PREVIEW_MAX_ROWS', undefined);

    expect(getCsvExportConfig()).toEqual({
      bucket: DEFAULT_CSV_EXPORT_BUCKET,
      previewMaxRows: DEFAULT_CSV_PREVIEW_MAX_ROWS,
    });
    expect(DEFAULT_CSV_EXPORT_BUCKET).toBe('statement-exports');
    expect(DEFAULT_CSV_PREVIEW_MAX_ROWS).toBe(360);
  });

  it('usa los valores definidos en el entorno', () => {
    vi.stubEnv('CSV_EXPORT_BUCKET', 'stemdev');
    vi.stubEnv('CSV_PREVIEW_MAX_ROWS', '500');

    expect(getCsvExportConfig()).toEqual({
      bucket: 'stemdev',
      previewMaxRows: 500,
    });
  });

  it('recorta espacios en los valores', () => {
    vi.stubEnv('CSV_EXPORT_BUCKET', '  stemdev  ');
    vi.stubEnv('CSV_PREVIEW_MAX_ROWS', ' 100 ');

    expect(getCsvExportConfig()).toEqual({
      bucket: 'stemdev',
      previewMaxRows: 100,
    });
  });

  it('trata un valor en blanco como no definido y usa el default', () => {
    vi.stubEnv('CSV_EXPORT_BUCKET', '   ');
    vi.stubEnv('CSV_PREVIEW_MAX_ROWS', '   ');

    expect(getCsvExportConfig()).toEqual({
      bucket: DEFAULT_CSV_EXPORT_BUCKET,
      previewMaxRows: DEFAULT_CSV_PREVIEW_MAX_ROWS,
    });
  });

  it.each([
    ['cero', '0'],
    ['negativo', '-5'],
    ['no numérico', 'abc'],
    ['decimal', '1.5'],
  ])(
    'falla con un mensaje que nombra la variable cuando CSV_PREVIEW_MAX_ROWS es %s',
    (_caso, valor) => {
      vi.stubEnv('CSV_PREVIEW_MAX_ROWS', valor);

      expect(() => getCsvExportConfig()).toThrow(
        'CSV_PREVIEW_MAX_ROWS debe ser un entero positivo',
      );
    },
  );
});
