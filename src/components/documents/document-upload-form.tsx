'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { SUPPORTED_BANKS } from '@/lib/documents/banks';
import type { Bank } from '@/lib/documents/banks';
import { generateDocumentId } from '@/lib/documents/document-id';
import { validateUpload } from '@/lib/documents/upload';
import { createClient } from '@/lib/supabase/client';
import { insertDocument } from '@/lib/supabase/queries';
import {
  buildDocumentPath,
  STORAGE_BUCKETS,
  uploadObject,
} from '@/lib/supabase/storage';

/**
 * Control de subida de extractos bancarios (change `02-document-upload`,
 * capability `08-document-upload`): selector de archivo PDF, selector de
 * banco y confirmación.
 *
 * Flujo (decisión 2 del design: upload → insert): el `document_id` se genera
 * en el cliente con `generateDocumentId()` (`crypto.randomUUID()` en contextos
 * seguros; fallback con `crypto.getRandomValues` en contextos no seguros, como
 * el dev por IP de red local), la ruta canónica
 * `<company_id>/<document_id>/<archivo>` se arma con `buildDocumentPath`, el
 * PDF se sube al bucket `documents` con el cliente del navegador y, solo si
 * la subida tiene éxito, se inserta la fila `documents` (RLS autoriza por
 * pertenencia a la empresa). El trigger de Supabase dispara el procesamiento
 * con ese INSERT. Si la inserción falla, el objeto huérfano en Storage se
 * acepta en v1.
 *
 * Componente delgado: presentación y delegación en los helpers de
 * `src/lib/`; la lógica de negocio (validación) vive en
 * `src/lib/documents/upload.ts`.
 */
export function DocumentUploadForm({ companyId }: { companyId: string }) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [bank, setBank] = useState<Bank | ''>('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploaded, setUploaded] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setUploaded(false);

    if (!file) {
      setError('Seleccioná un archivo PDF para subir.');
      return;
    }

    const validation = validateUpload({ file, bank });
    if (!validation.valid) {
      setError(validation.error);
      return;
    }

    setUploading(true);
    try {
      const documentId = generateDocumentId();
      const path = buildDocumentPath({
        companyId,
        documentId,
        fileName: file.name,
      });
      const supabase = createClient();
      await uploadObject(supabase, {
        bucket: STORAGE_BUCKETS.documents,
        path,
        file,
      });
      await insertDocument(supabase, {
        name: file.name,
        path,
        bank,
        companyId,
      });
      setFile(null);
      setBank('');
      setUploaded(true);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Error al subir el extracto.',
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <Card variant="outlined">
      <Box sx={{ p: 3, pb: 0 }}>
        <Typography variant="h5" component="h2" gutterBottom>
          Subir extracto
        </Typography>
        <Typography color="text.secondary">
          Seleccioná el PDF del extracto bancario y el banco. El documento se
          sube y queda en estado PENDING hasta que el procesamiento finalice.
        </Typography>
      </Box>
      <CardContent>
        <form onSubmit={handleSubmit} noValidate>
          <Stack spacing={2}>
            <Box>
              <Typography
                component="label"
                htmlFor="document-upload-file"
                variant="body2"
                sx={{ display: 'block', mb: 1 }}
              >
                Archivo PDF
              </Typography>
              <input
                id="document-upload-file"
                type="file"
                accept="application/pdf"
                onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              />
            </Box>
            <FormControl fullWidth size="small">
              <InputLabel id="document-upload-bank-label">Banco</InputLabel>
              <Select
                labelId="document-upload-bank-label"
                label="Banco"
                value={bank}
                onChange={(event) => setBank(event.target.value as Bank | '')}
              >
                {SUPPORTED_BANKS.map((supportedBank) => (
                  <MenuItem key={supportedBank} value={supportedBank}>
                    {supportedBank}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            {error ? (
              <Alert severity="error" role="alert">
                {error}
              </Alert>
            ) : null}
            {uploaded ? (
              <Alert severity="success" role="status">
                Extracto subido correctamente. Se procesará en breve.
              </Alert>
            ) : null}
            <Button
              type="submit"
              variant="contained"
              disabled={uploading}
              fullWidth
            >
              {uploading ? 'Subiendo…' : 'Subir extracto'}
            </Button>
          </Stack>
        </form>
      </CardContent>
    </Card>
  );
}
