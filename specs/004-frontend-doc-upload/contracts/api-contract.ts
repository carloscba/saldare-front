// API Contract: Frontend ↔ Backend (spec 003)
// Shared interfaces for end-to-end type safety.

export interface DocumentSummary {
  id: string;
  filename: string;
  uploadDate: string;   // ISO 8601
  status: 'pending' | 'processing' | 'done' | 'error';
  fileSize: number;     // bytes
}

export interface ExtractedFormField {
  label: string;
  value: string;
  confidence?: number;  // 0–1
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
