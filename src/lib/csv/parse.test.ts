import { describe, expect, it } from 'vitest';
import { parseCsv } from './parse';

const HEADER =
  'cuenta,fecha,descripcion,referencia,debito,credito,saldo,categoria';

/** Fixture con el formato que genera `saldare-mastra` (spec 05-result-csv-export). */
const CSV_EJEMPLO = [
  HEADER,
  'Cuenta 1,2027-01-05,Transferencia,REF-1,100.50,0,900.25,Transferencias',
  'Cuenta 1,2027-01-06,"Débito automático, servicios",REF-2,0,300,600.25,Servicios',
].join('\n');

describe('parseCsv', () => {
  it('separa el encabezado de las filas de datos', () => {
    const parsed = parseCsv(CSV_EJEMPLO);

    expect(parsed.header).toEqual([
      'cuenta',
      'fecha',
      'descripcion',
      'referencia',
      'debito',
      'credito',
      'saldo',
      'categoria',
    ]);
    expect(parsed.rows).toHaveLength(2);
    expect(parsed.rows[0]).toEqual([
      'Cuenta 1',
      '2027-01-05',
      'Transferencia',
      'REF-1',
      '100.50',
      '0',
      '900.25',
      'Transferencias',
    ]);
  });

  it('decodifica valores entrecomillados que contienen comas', () => {
    const parsed = parseCsv(CSV_EJEMPLO);

    expect(parsed.rows[1][2]).toBe('Débito automático, servicios');
    expect(parsed.rows[1]).toHaveLength(8);
  });

  it('decodifica comillas dobles duplicadas dentro de un valor', () => {
    const parsed = parseCsv(`${HEADER}\nA,2027-01-01,"dijo ""hola""",,,0,0,X`);

    expect(parsed.rows[0][2]).toBe('dijo "hola"');
  });

  it('decodifica saltos de línea dentro de valores entrecomillados', () => {
    const parsed = parseCsv(
      `${HEADER}\nA,2027-01-01,"línea 1\nlínea 2",,,0,0,X`,
    );

    expect(parsed.rows[0][2]).toBe('línea 1\nlínea 2');
    expect(parsed.rows).toHaveLength(1);
  });

  it('acepta finales de línea CRLF', () => {
    const parsed = parseCsv(CSV_EJEMPLO.replaceAll('\n', '\r\n'));

    expect(parsed.header).toHaveLength(8);
    expect(parsed.rows).toHaveLength(2);
    expect(parsed.rows[1][2]).toBe('Débito automático, servicios');
  });

  it('devuelve encabezado y filas vacías para un CSV con solo encabezado', () => {
    const parsed = parseCsv(HEADER);

    expect(parsed.header).toHaveLength(8);
    expect(parsed.rows).toEqual([]);
  });

  it('devuelve estructura vacía para texto vacío', () => {
    expect(parseCsv('')).toEqual({ header: [], rows: [] });
  });

  it('omite líneas en blanco y tolera la ausencia de salto de línea final', () => {
    const parsed = parseCsv(
      `${HEADER}\n\nA,2027-01-01,x,y,1,2,3,z\n\nB,2027-01-02,w,v,4,5,6,y`,
    );

    expect(parsed.rows).toHaveLength(2);
    expect(parsed.rows[1][0]).toBe('B');
  });

  it('conserva campos vacíos sin desplazar las columnas', () => {
    const parsed = parseCsv(`${HEADER}\n,,,,,,,`);

    expect(parsed.rows[0]).toEqual(['', '', '', '', '', '', '', '']);
  });
});
