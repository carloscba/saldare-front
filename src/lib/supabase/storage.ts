import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

/** Buckets de Supabase Storage usados por la aplicación. */
export const STORAGE_BUCKETS = {
  documents: 'documents',
} as const;

/**
 * Buckets propios de la aplicación (ver `STORAGE_BUCKETS`). Las operaciones
 * de Storage aceptan cualquier nombre de bucket (`string`): además del
 * `documents`, leen el bucket de exportación CSV configurado por entorno
 * (`CSV_EXPORT_BUCKET`, ver `src/lib/csv/config.ts`).
 */
export type StorageBucket =
  (typeof STORAGE_BUCKETS)[keyof typeof STORAGE_BUCKETS];

export type SupabaseClientDB = SupabaseClient<Database>;

function validateSegment(segment: string, label: string): string {
  const trimmed = (segment ?? '').trim();
  if (!trimmed) {
    throw new Error(`Segmento inválido: ${label} no puede estar vacío`);
  }
  if (
    trimmed.includes('/') ||
    trimmed.includes('\\') ||
    trimmed.includes('..')
  ) {
    throw new Error(
      `Segmento inválido: ${label} no puede contener '/' , '\\' ni '..'`,
    );
  }
  return trimmed;
}

/**
 * Construye la ruta canónica de un objeto del bucket `documents`:
 * `<company_id>/<document_id>/<archivo>`. Las políticas RLS de Storage usan
 * el primer segmento para autorizar el acceso por empresa.
 */
export function buildDocumentPath({
  companyId,
  documentId,
  fileName,
}: {
  companyId: string;
  documentId: string;
  fileName: string;
}): string {
  const company = validateSegment(companyId, 'companyId');
  const document = validateSegment(documentId, 'documentId');
  const file = validateSegment(fileName, 'fileName');
  return `${company}/${document}/${file}`;
}

export async function uploadObject(
  client: SupabaseClientDB,
  {
    bucket,
    path,
    file,
    options,
  }: {
    bucket: string;
    path: string;
    file: File | Blob;
    options?: {
      cacheControl?: string;
      contentType?: string;
      upsert?: boolean;
    };
  },
): Promise<string> {
  const { data, error } = await client.storage
    .from(bucket)
    .upload(path, file, options);
  if (error) {
    throw new Error(`Error al subir el archivo: ${error.message}`);
  }
  return data.path;
}

export async function downloadObject(
  client: SupabaseClientDB,
  { bucket, path }: { bucket: string; path: string },
): Promise<Blob> {
  const { data, error } = await client.storage.from(bucket).download(path);
  if (error) {
    throw new Error(`Error al descargar el archivo: ${error.message}`);
  }
  return data;
}

export async function createSignedUrl(
  client: SupabaseClientDB,
  {
    bucket,
    path,
    expiresIn = 3600,
  }: { bucket: string; path: string; expiresIn?: number },
): Promise<string> {
  const { data, error } = await client.storage
    .from(bucket)
    .createSignedUrl(path, expiresIn);
  if (error) {
    throw new Error(`Error al crear la URL firmada: ${error.message}`);
  }
  return data.signedUrl;
}

export function getPublicUrl(
  client: SupabaseClientDB,
  { bucket, path }: { bucket: string; path: string },
): string {
  const { data } = client.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}

export async function removeObjects(
  client: SupabaseClientDB,
  { bucket, paths }: { bucket: string; paths: string[] },
): Promise<void> {
  const { error } = await client.storage.from(bucket).remove(paths);
  if (error) {
    throw new Error(`Error al eliminar los objetos: ${error.message}`);
  }
}
