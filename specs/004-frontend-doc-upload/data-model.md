# Data Model: Frontend Document Upload UI

## Entity: UserSession

Represents the mock authenticated session stored in the browser.

| Field | Type | Description |
|-------|------|-------------|
| `username` | `string` | Username entered at login |
| `loginTimestamp` | `number` | Unix ms timestamp of login |
| `sessionToken` | `string` | Dev JWT or session token for API auth |

**Storage:** `localStorage` under key `saldare_session`.

**State Transitions:**
- `null` → `UserSession`: on successful login
- `UserSession` → `null`: on logout or session expiry

---

## Entity: DocumentSummary

Lightweight display model for an uploaded document.

| Field | Type | Description |
|-------|------|-------------|
| `id` | `string` | Document UUID |
| `filename` | `string` | Original uploaded filename |
| `uploadDate` | `string` | ISO 8601 upload timestamp |
| `status` | `'pending' | 'processing' | 'done' | 'error'` | Current processing status |
| `fileSize` | `number` | File size in bytes |

**Derived from:** Backend `GET /api/documents` response (from spec 003).

---

## Entity: ExtractedFormField

Single key-value extraction result from Document AI (mirrors constitution DTO).

| Field | Type | Description |
|-------|------|-------------|
| `label` | `string` | Field label from the form |
| `value` | `string` | Extracted value |
| `confidence` | `number` (optional) | Parsing confidence 0–1 |

**Derived from:** Backend `GET /api/documents/:id` response → `extractionResult.formFields[]`.

---

## Entity: DocumentDetail

Full document view model for the detail page.

| Field | Type | Description |
|-------|------|-------------|
| `id` | `string` | Document UUID |
| `filename` | `string` | Original filename |
| `uploadDate` | `string` | ISO 8601 upload timestamp |
| `status` | `string` | Processing status |
| `formFields` | `ExtractedFormField[]` | Extracted key-value pairs |
| `errorMessage` | `string` (optional) | Error detail if status is `error` |

---

## State Machine: UploadState

| State | Description |
|-------|-------------|
| `idle` | No upload in progress. Upload button enabled. |
| `uploading` | File being uploaded. Upload button disabled, progress bar shown. |
| `success` | Upload completed. Snackbar notification shown, document list refreshed. |
| `error` | Upload failed. Snackbar with error message shown. Upload button re-enabled. |

**Transitions:**
- `idle` → `uploading`: user selects file
- `uploading` → `success`: HTTP 200 from backend
- `uploading` → `error`: HTTP error or network failure
- `success` → `idle`: after list refresh (auto)
- `error` → `idle`: user dismisses error
