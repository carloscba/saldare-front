# Quickstart: Frontend Document Upload UI

## Prerequisites

- Node.js 18+
- Angular CLI 17+ (`npm install -g @angular/cli`)
- `saldare-front` submodule cloned and initialized
- Backend from spec `003-google-document-ai` running locally or deployed

## Setup

```bash
# Navigate to the frontend submodule
cd saldare-front

# Install dependencies
npm install

# Configure backend URL
export API_BASE_URL=http://localhost:3000
# Or create .env file with API_BASE_URL=http://localhost:3000
```

## Running

```bash
ng serve
```

Open `http://localhost:4200` — you'll see the mock login page.

## Integration Walkthrough

### 1. Mock Login
Enter any username and password → click **Sign In** → redirected to `/dashboard`.

### 2. Upload a Document
On the dashboard, click the upload area or drag-and-drop a PDF file → progress bar appears → on success, the document appears in the list.

### 3. View Extraction Results
Click a document row in the list → navigated to `/documents/:id` → key-value cards displaying the Document AI extraction.

### 4. Refresh Document List
Click the **Refresh** button to reload the document list from the backend.

### 5. Logout
Click **Logout** in the header → redirected to `/login`.

## Key Files

| File | Purpose |
|------|---------|
| `src/app/login/` | Login page component |
| `src/app/dashboard/` | Dashboard component with upload + list |
| `src/app/document-detail/` | Document detail page |
| `src/app/services/document.service.ts` | Document API service |
| `src/app/services/auth.service.ts` | Mock auth service + session management |
| `src/app/interceptors/auth.interceptor.ts` | JWT injection interceptor |
| `src/app/guards/auth.guard.ts` | Route guard for authenticated access |

## Backend Compatibility

This frontend expects the NestJS API from `spec/003-google-document-ai` with:
- `POST /api/documents/upload`
- `GET /api/documents`
- `GET /api/documents/:id`
- `DELETE /api/documents/:id`
- Bearer token authentication (dev token accepted for MVP)
