import { describe, expect, it } from 'vitest';
import { MAX_UPLOAD_SIZE_BYTES, validateUpload } from './upload';

function pdfFile(
  overrides: Partial<{ name: string; type: string; size: number }> = {},
) {
  return {
    name: 'extracto.pdf',
    type: 'application/pdf',
    size: 1024,
    ...overrides,
  };
}

describe('validateUpload', () => {
  it('acepta un PDF válido con banco soportado', () => {
    const result = validateUpload({ file: pdfFile(), bank: 'Macro' });
    expect(result).toEqual({ valid: true });
  });

  it('acepta un PDF válido por extensión aunque el tipo no sea application/pdf', () => {
    const result = validateUpload({
      file: pdfFile({ type: '' }),
      bank: 'Frances',
    });
    expect(result).toEqual({ valid: true });
  });

  it('rechaza un archivo que no es PDF', () => {
    const result = validateUpload({
      file: pdfFile({ name: 'extracto.txt', type: 'text/plain' }),
      bank: 'Macro',
    });
    expect(result).toEqual({
      valid: false,
      error: 'Solo se aceptan archivos PDF.',
    });
  });

  it('rechaza un archivo que excede el tamaño máximo', () => {
    const result = validateUpload({
      file: pdfFile({ size: MAX_UPLOAD_SIZE_BYTES + 1 }),
      bank: 'Macro',
    });
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.error).toContain('5 MiB');
    }
  });

  it('acepta un archivo de exactamente 5 MiB', () => {
    const result = validateUpload({
      file: pdfFile({ size: MAX_UPLOAD_SIZE_BYTES }),
      bank: 'Macro',
    });
    expect(result).toEqual({ valid: true });
  });

  it('rechaza una subida sin banco seleccionado', () => {
    const result = validateUpload({ file: pdfFile(), bank: null });
    expect(result).toEqual({
      valid: false,
      error: 'Seleccioná un banco para el extracto.',
    });
  });

  it('rechaza un banco no soportado', () => {
    const result = validateUpload({ file: pdfFile(), bank: 'NoExiste' });
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.error).toContain('banco');
    }
  });
});
