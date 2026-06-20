export interface DocumentSummary {
  id: string;
  filename: string;
  uploadDate: string;
  status: 'pending' | 'processing' | 'done' | 'error';
  fileSize: number;
}

export interface ExtractedFormField {
  label: string;
  value: string;
  confidence?: number;
}

export interface DocumentDetail {
  id: string;
  filename: string;
  uploadDate: string;
  status: string;
  formFields: ExtractedFormField[];
  errorMessage?: string;
}

export interface UploadResponse {
  id: string;
  filename: string;
  status: string;
}

export interface ApiError {
  statusCode: number;
  message: string;
  error?: string;
}
