/**
 * Parser CSV puro (sin I/O) para los `<documentId>.csv` que genera
 * `saldare-mastra` al finalizar el procesamiento de un extracto.
 *
 * Formato (spec `05-result-csv-export` de saldare-factory): primera línea con
 * el encabezado normalizado `cuenta,fecha,descripcion,referencia,debito,
 * credito,saldo,categoria` y una fila por movimiento. Los valores de texto
 * que contienen coma, comilla doble o salto de línea van entrecomillados,
 * con las comillas internas duplicadas (`""`). Este parser también acepta
 * finales de línea CRLF y omite líneas en blanco.
 */

export interface ParsedCsv {
  /** Primera línea del archivo (encabezado normalizado). Vacía si el archivo está vacío. */
  header: string[];
  /** Filas de datos (sin el encabezado). Cada fila es la lista de campos crudos. */
  rows: string[][];
}

/**
 * Parsea el contenido de un CSV y separa el encabezado de las filas de
 * datos. Decide comas, comillas dobles (duplicadas dentro de valores
 * entrecomillados) y saltos de línea (LF o CRLF, también dentro de valores
 * entrecomillados). Las líneas en blanco se omiten.
 */
export function parseCsv(text: string): ParsedCsv {
  const records: string[][] = [];
  let field = '';
  let record: string[] = [];
  let inQuotes = false;
  let i = 0;

  const endField = () => {
    record.push(field);
    field = '';
  };
  const endRecord = () => {
    endField();
    // Omite líneas en blanco (un único campo vacío).
    if (!(record.length === 1 && record[0] === '')) {
      records.push(record);
    }
    record = [];
  };

  while (i < text.length) {
    const char = text[i];

    if (inQuotes) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          // Comilla doble escapada dentro del valor.
          field += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i += 1;
        continue;
      }
      field += char;
      i += 1;
      continue;
    }

    if (char === '"') {
      inQuotes = true;
      i += 1;
      continue;
    }
    if (char === ',') {
      endField();
      i += 1;
      continue;
    }
    if (char === '\r') {
      if (text[i + 1] === '\n') i += 1;
      endRecord();
      i += 1;
      continue;
    }
    if (char === '\n') {
      endRecord();
      i += 1;
      continue;
    }

    field += char;
    i += 1;
  }

  // Última fila sin salto de línea final.
  if (field !== '' || record.length > 0) {
    endRecord();
  }

  const [header = [], ...rows] = records;
  return { header, rows };
}
