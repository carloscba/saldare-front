import Link from 'next/link';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { createClient } from '@/lib/supabase/server';
import { getCompany, getDocument } from '@/lib/supabase/queries';
import { createSignedUrl, downloadObject } from '@/lib/supabase/storage';
import { getCsvExportConfig } from '@/lib/csv/config';
import { parseCsv } from '@/lib/csv/parse';
import { stepLabel } from '@/lib/documents/step-labels';
import { formatDateTime } from '@/lib/format/date-time';
import { DocumentStatusChip } from '@/components/documents/document-status-chip';
import { CsvPanel, type CsvPanelState } from '@/components/documents/csv-panel';
import type { DocumentSummary, SupabaseClientDB } from '@/lib/supabase/queries';
import type { CsvExportConfig } from '@/lib/csv/config';

/**
 * Detalle de procesamiento de un documento (capacidades `06-company-documents`
 * y `07-statement-csv`): estado, paso legible, páginas y fecha de creación,
 * más la sección CSV según el estado del documento.
 *
 * El RLS devuelve cero filas para documentos inexistentes, ajenos o de
 * companies no propias: se muestra el mismo estado "no disponible" sin
 * revelar datos. El CSV (`<documentId>.csv` en el bucket de exportaciones)
 * solo se obtiene con `status = SUCCESS`; cualquier fallo de obtención o
 * parseo se muestra como error de la sección sin romper la página.
 */
export default async function DocumentDetailPage({
  params,
}: {
  params: Promise<{ companyId: string; docId: string }>;
}) {
  const { companyId, docId } = await params;
  const supabase = await createClient();
  const company = await getCompany(supabase, companyId);
  const document = company
    ? await getDocument(supabase, companyId, docId)
    : null;

  if (!company) {
    return (
      <NotAvailableBox title="Company no disponible">
        La company no existe o no está disponible para tu usuario.
      </NotAvailableBox>
    );
  }

  if (!document) {
    return (
      <NotAvailableBox title="Documento no disponible">
        El documento no existe o no está disponible para tu usuario.
      </NotAvailableBox>
    );
  }

  const csvState = await buildCsvState(
    supabase,
    document,
    getCsvExportConfig(),
  );

  return (
    <Box>
      <Typography component="div" sx={{ mb: 1 }}>
        <Link href={`/empresas/${companyId}`}>{company.name}</Link>
      </Typography>
      <Typography variant="h1" component="h1" gutterBottom>
        {document.name}
      </Typography>

      <Box
        sx={{
          display: 'flex',
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: 2,
          alignItems: 'center',
          mb: 1,
        }}
      >
        <DocumentStatusChip status={document.status} />
        <Typography color="text.secondary">
          Paso: {stepLabel(document.step)}
        </Typography>
        <Typography color="text.secondary">
          Páginas: {document.pages}
        </Typography>
        <Typography color="text.secondary">
          Creado: {formatDateTime(document.created_at)}
        </Typography>
      </Box>

      <CsvPanel state={csvState} />
    </Box>
  );
}

function NotAvailableBox({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Box>
      <Typography variant="h1" component="h1" gutterBottom>
        {title}
      </Typography>
      <Typography color="text.secondary">{children}</Typography>
    </Box>
  );
}

/**
 * Resuelve el estado de la sección CSV según el estado del documento:
 * `PENDING`/`RUNNING` → disponibilidad futura; resto no `SUCCESS` → no
 * generado; `SUCCESS` → descarga del objeto `<documentId>.csv`, parseo y
 * truncado al tope configurado, con URL firmada para la descarga completa.
 */
async function buildCsvState(
  supabase: SupabaseClientDB,
  document: DocumentSummary,
  config: CsvExportConfig,
): Promise<CsvPanelState> {
  if (document.status === 'PENDING' || document.status === 'RUNNING') {
    return { kind: 'pending' };
  }
  if (document.status !== 'SUCCESS') {
    return { kind: 'failed' };
  }

  const objectPath = `${document.id}.csv`;
  try {
    const blob = await downloadObject(supabase, {
      bucket: config.bucket,
      path: objectPath,
    });
    const parsed = parseCsv(await blob.text());
    const downloadUrl = await createSignedUrl(supabase, {
      bucket: config.bucket,
      path: objectPath,
    });
    const baseName = document.name.replace(/\.[^.]+$/, '');
    return {
      kind: 'loaded',
      header: parsed.header,
      rows: parsed.rows.slice(0, config.previewMaxRows),
      totalRows: parsed.rows.length,
      downloadUrl,
      downloadName: `${baseName || document.name}.csv`,
    };
  } catch (error) {
    return {
      kind: 'error',
      message:
        error instanceof Error
          ? error.message
          : 'Error inesperado al leer el CSV',
    };
  }
}
