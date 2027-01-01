import Link from 'next/link';
import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { createClient } from '@/lib/supabase/server';
import { getCompany, listDocuments } from '@/lib/supabase/queries';
import { DocumentStatusChip } from '@/components/documents/document-status-chip';
import { DocumentUploadForm } from '@/components/documents/document-upload-form';
import { formatDateTime } from '@/lib/format/date-time';

/**
 * Documentos de una company (capability `06-company-documents`): nombre,
 * estado de procesamiento y fecha de creación, del más reciente al más
 * antiguo (el orden lo aplica `listDocuments`). Incluye el control de
 * subida de extractos (capability `08-document-upload`), visible solo
 * cuando la company pertenece al usuario.
 *
 * El RLS devuelve cero filas para companies inexistentes o ajenas a las
 * organizaciones del usuario: ambos casos muestran el mismo estado "no
 * disponible", sin revelar datos.
 */
export default async function CompanyDocumentsPage({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  const supabase = await createClient();
  const company = await getCompany(supabase, companyId);

  if (!company) {
    return (
      <Box>
        <Typography variant="h1" component="h1" gutterBottom>
          Company no disponible
        </Typography>
        <Typography color="text.secondary">
          La company no existe o no está disponible para tu usuario.
        </Typography>
      </Box>
    );
  }

  const documents = await listDocuments(supabase, companyId);

  return (
    <Box>
      <Typography component="div" sx={{ mb: 1 }}>
        <Link href="/empresas">Empresas</Link>
      </Typography>
      <Typography variant="h1" component="h1" gutterBottom>
        {company.name}
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 2 }}>
        Documentos de la company, del más reciente al más antiguo.
      </Typography>
      <Box sx={{ mb: 3 }}>
        <DocumentUploadForm companyId={companyId} />
      </Box>
      {documents.length === 0 ? (
        <Typography color="text.secondary">
          Esta company todavía no tiene documentos.
        </Typography>
      ) : (
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Documento</TableCell>
              <TableCell>Estado</TableCell>
              <TableCell>Creado</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {documents.map((document) => (
              <TableRow key={document.id} hover>
                <TableCell>
                  <Link
                    href={`/empresas/${companyId}/documentos/${document.id}`}
                  >
                    {document.name}
                  </Link>
                </TableCell>
                <TableCell>
                  <DocumentStatusChip status={document.status} />
                </TableCell>
                <TableCell>{formatDateTime(document.created_at)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Box>
  );
}
