import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

/**
 * Placeholder de sección del shell: las funcionalidades de negocio
 * (documentos, movimientos, exportaciones, configuración) se construirán
 * sobre este esqueleto en cambios futuros.
 */
export function SectionPlaceholder({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <Box>
      <Typography variant="h1" component="h1" gutterBottom>
        {title}
      </Typography>
      <Typography color="text.secondary" sx={{ maxWidth: 640 }}>
        {description}
      </Typography>
    </Box>
  );
}
