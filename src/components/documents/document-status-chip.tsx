import Chip from '@mui/material/Chip';
import type { ChipProps } from '@mui/material/Chip';

/**
 * Presentación del estado de ciclo de vida de un documento
 * (`documents.status`: PENDING, RUNNING, SUCCESS, ERROR). Presentación pura:
 * el mapa de etiquetas/colores vive acá; los datos vienen del servidor.
 */
const STATUS_CONFIG: Record<
  string,
  { label: string; color: ChipProps['color'] }
> = {
  PENDING: { label: 'Pendiente', color: 'default' },
  RUNNING: { label: 'Procesando', color: 'info' },
  SUCCESS: { label: 'Procesado', color: 'success' },
  ERROR: { label: 'Error', color: 'error' },
};

/** Etiqueta legible de un estado; un estado desconocido se muestra crudo. */
export function documentStatusLabel(status: string): string {
  return STATUS_CONFIG[status]?.label ?? status;
}

export function DocumentStatusChip({ status }: { status: string }) {
  const config = STATUS_CONFIG[status];
  return (
    <Chip
      size="small"
      variant="outlined"
      label={config?.label ?? status}
      color={config?.color ?? 'default'}
    />
  );
}
