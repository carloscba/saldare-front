# HTTP API Contract

Base URL: configured via `API_BASE_URL` environment variable (default `http://localhost:3000`)

## POST /api/documents/upload

Upload a document file.

**Request:** `multipart/form-data` with field `file`

**Response 200:**
```json
{
  "id": "uuid",
  "filename": "invoice.pdf",
  "status": "processing"
}
```

**Response 400:** Unsupported file type or validation error
**Response 413:** File too large (>5MB)
**Response 503:** Backend or Document AI unavailable

---

## GET /api/documents

List all uploaded documents.

**Response 200:**
```json
[
  {
    "id": "uuid",
    "filename": "invoice.pdf",
    "uploadDate": "2026-05-30T10:00:00Z",
    "status": "done",
    "fileSize": 204800
  }
]
```

---

## GET /api/documents/:id

Get document detail with extraction results.

**Response 200:**
```json
{
  "id": "uuid",
  "filename": "invoice.pdf",
  "uploadDate": "2026-05-30T10:00:00Z",
  "status": "done",
  "formFields": [
    { "label": "Invoice Number", "value": "INV-001", "confidence": 0.98 },
    { "label": "Total Amount", "value": "$1,250.00", "confidence": 0.95 }
  ]
}
```

**Response 404:** Document not found

---

## DELETE /api/documents/:id

Delete a document.

**Response 200:** `{ "success": true }`
**Response 404:** Document not found

---

## Authentication

All requests must include:
```
Authorization: Bearer <session_token>
```

For MVP mock login, the session token is a dev token generated on login. For production, this will be a Firebase Auth JWT.
