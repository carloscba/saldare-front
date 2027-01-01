import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import FileDownloadIcon from '@mui/icons-material/FileDownload';

/**
 * Sección CSV del detalle del documento (capability `07-statement-csv`).
 * Presentación pura: recibe el estado ya resuelto por la página (que orquesta
 * la descarga, el parseo y la URL firmada) y lo renderiza.
 */
export type CsvPanelState =
  /** Procesamiento en curso (PENDING/RUNNING): el CSV aún no existe. */
  | { kind: 'pending' }
  /** Procesamiento fallido (ERROR): el CSV no se generó. */
  | { kind: 'failed' }
  /** El objeto existe pero no se pudo obtener o parsear. */
  | { kind: 'error'; message: string }
  /** CSV obtenido: preview (ya truncado al tope) + descarga. */
  | {
      kind: 'loaded';
      header: string[];
      rows: string[][];
      totalRows: number;
      downloadUrl: string;
      downloadName: string;
    };

export function CsvPanel({ state }: { state: CsvPanelState }) {
  switch (state.kind) {
    case 'pending':
      return (
        <Alert severity="info" sx={{ mt: 3 }}>
          El CSV estará disponible cuando el procesamiento finalice.
        </Alert>
      );
    case 'failed':
      return (
        <Alert severity="error" sx={{ mt: 3 }}>
          El CSV no se generó por el fallo del procesamiento.
        </Alert>
      );
    case 'error':
      return (
        <Alert severity="warning" sx={{ mt: 3 }}>
          No se pudo obtener el CSV del documento: {state.message}
        </Alert>
      );
    case 'loaded': {
      const truncated = state.rows.length < state.totalRows;
      return (
        <Box sx={{ mt: 3 }}>
          <Typography variant="h6" component="h2" gutterBottom>
            Vista previa del CSV
          </Typography>
          {state.rows.length === 0 ? (
            <Typography color="text.secondary">
              El documento no tiene movimientos: el CSV contiene solo el
              encabezado.
            </Typography>
          ) : (
            <>
              <Box sx={{ overflowX: 'auto' }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      {state.header.map((column) => (
                        <TableCell key={column}>{column}</TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {state.rows.map((row, rowIndex) => (
                      <TableRow key={rowIndex}>
                        {row.map((value, cellIndex) => (
                          <TableCell key={cellIndex}>{value}</TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
              {truncated && (
                <Typography color="text.secondary" sx={{ mt: 1 }}>
                  Mostrando {state.rows.length} de {state.totalRows} filas.
                  Descargá el CSV para verlas todas.
                </Typography>
              )}
            </>
          )}
          <Button
            component="a"
            href={state.downloadUrl}
            download={state.downloadName}
            variant="outlined"
            startIcon={<FileDownloadIcon />}
            sx={{ mt: 2 }}
          >
            Descargar CSV
          </Button>
        </Box>
      );
    }
  }
}
