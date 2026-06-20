# Feature Specification: Frontend Document Upload UI

**Feature Branch**: `004-frontend-doc-upload`

**Created**: 2026-05-30

**Status**: Draft

**Input**: User description: "Integrate document upload from spec/003-google-document-ai into saldare-front submodule with mock login and Material UI dashboard"

## Clarifications

### Q1: Backend Integration Strategy
**Question**: For the MVP with mock login, should the frontend mock the document upload API responses or call a real backend?
**Decision**: Call real backend API. The frontend will point to a running instance of the `003-google-document-ai` backend via a configurable base URL. No in-browser API mocking for document operations.

### Q2: Extraction Result Flow
**Question**: After upload completes, how does the user view the Document AI extraction result?
**Decision**: Document detail page. Clicking a document row in the list navigates to `/documents/:id`, a dedicated detail page that shows formatted extraction result cards.

### Q3: Document List Refresh Pattern
**Question**: How should the document list stay updated with processing status changes?
**Decision**: Manual refresh. The document list includes a refresh button that the user clicks to reload the list from the backend. No auto-polling or WebSocket for MVP.

### Q4: Upload Concurrency
**Question**: What should happen if the user tries to upload a second file while the first upload is in progress?
**Decision**: Disable the upload button during active upload. A single upload at a time, with a progress indicator shown. Prevents accidental double-uploads.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Mock Login and Access Dashboard (Priority: P1)

As a user, I want to log in with a mock credentials screen so that I can access the document upload dashboard.

**Why this priority**: The login screen is the entry point to the entire application — no feature is reachable without it.

**Independent Test**: Can be tested by entering any credentials on the login page and verifying navigation to the dashboard.

**Acceptance Scenarios**:

1. **Given** the login page is displayed, **When** I enter any username/password and click "Sign In", **Then** I am redirected to the document upload dashboard.
2. **Given** I am on the login page, **When** I click "Sign In" with empty fields, **Then** the form shows validation errors.
3. **Given** I am already logged in, **When** I navigate to `/login`, **Then** I am redirected to the dashboard.

---

### User Story 2 - Dashboard with Document Upload (Priority: P1)

As a user, I want to see a Material UI dashboard with a document upload section so that I can upload files for processing.

**Why this priority**: Document upload is the core functionality that this frontend enables.

**Independent Test**: Can be tested by navigating to the dashboard and uploading a PDF file, then verifying it appears in the document list.

**Acceptance Scenarios**:

1. **Given** I am on the dashboard, **When** I click the upload button and select a PDF file, **Then** the file is uploaded and appears in the recent documents list.
2. **Given** the upload is in progress, **When** I wait for completion, **Then** a progress indicator is shown and the document status updates.
3. **Given** I have uploaded files before, **When** I view the dashboard, **Then** I see a list of previously uploaded documents with their status.

---

### User Story 3 - Document List and Status View (Priority: P2)

As a user, I want to view all uploaded documents and their processing status so that I can track extraction progress.

**Why this priority**: Provides visibility into document processing history which is essential for user workflow.

**Independent Test**: Can be tested by uploading multiple documents and verifying they appear in the list with correct status indicators.

**Acceptance Scenarios**:

1. **Given** I have uploaded documents, **When** I view the document list, **Then** each entry shows filename, upload date, and processing status.
2. **Given** a document has finished processing, **When** I click on it in the list, **Then** I am navigated to a detail page (`/documents/:id`) showing the extracted data from Document AI as formatted key-value cards.
3. **Given** there are no documents yet, **When** I view the list, **Then** an empty state message is displayed with a call to upload.

---

### User Story 4 - Logout (Priority: P3)

As a user, I want to log out of the application so that my session ends.

**Why this priority**: Important for UX completeness but not critical for the core upload workflow.

**Independent Test**: Can be tested by clicking logout and verifying return to the login screen.

**Acceptance Scenarios**:

1. **Given** I am on the dashboard, **When** I click "Logout", **Then** I am redirected to the login page and can no longer access the dashboard without logging in again.

---

### Edge Cases

- What happens when the user navigates directly to `/dashboard` without being logged in? (Should redirect to login.)
- How does the UI handle upload failures (network error, server 500, file too large)?
- What happens when the uploaded file is not a supported type (e.g., .exe instead of PDF)?
- How does the UI behave when the backend is unreachable?
- What happens if the user refreshes the page while a document is being uploaded?
- How are long document names truncated in the document list?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST display a login page at `/login` with username, password fields, and a "Sign In" button.
- **FR-002**: System MUST accept any non-empty username/password combination during mock login (no real authentication).
- **FR-003**: System MUST redirect authenticated users to `/dashboard`.
- **FR-004**: System MUST protect `/dashboard` and all document routes behind the mock login guard.
- **FR-005**: System MUST persist the mock session in localStorage/sessionStorage so page refresh does not log the user out.
- **FR-006**: System MUST display a Material UI dashboard layout with navigation sidebar, header, and main content area.
- **FR-007**: Dashboard MUST include an upload widget/button that opens a file picker for documents.
- **FR-008**: Dashboard MUST display a list of recently uploaded documents with filename, date, and status, and include a refresh button to reload the list.
- **FR-009**: System MUST disable the upload button and show a loading/progress indicator during document upload, preventing concurrent uploads.
- **FR-010**: System MUST display success and error snackbar notifications for upload results.
- **FR-011**: System MUST provide a logout button that clears the session and redirects to login.
- **FR-012**: System MUST provide a document detail route at `/documents/:id` that displays Document AI extraction results as formatted key-value pair cards in a Material card layout, with field labels and extracted values clearly presented.
- **FR-013**: System MUST configure the backend API base URL via an environment variable or configuration file, pointing to the real `003-google-document-ai` backend.

### Key Entities *(include if feature involves data)*

- **UserSession**: Represents the mock authenticated session stored in the browser (username, login timestamp, session token).
- **DocumentSummary**: Display model for uploaded documents (id, filename, upload_date, status, file_size).
- **UploadState**: UI state tracking the current upload progress (idle, uploading, success, error, progress_percentage).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A user can complete the login-to-upload flow in under 3 clicks (login → dashboard → upload).
- **SC-002**: The dashboard, including document list, renders in under 2 seconds from navigation.
- **SC-003**: Upload progress is visible within 500ms of starting an upload.
- **SC-004**: The login page redirects to dashboard within 200ms of clicking "Sign In".
- **SC-005**: Error states (network failure, unsupported file type) display a user-friendly message within 1 second.

## Assumptions

- The `saldare-front` project already exists as a git submodule and uses Angular with Angular Material.
- The backend API from spec `003-google-document-ai` MUST be deployed and reachable at a configurable base URL — no local API mocking.
- The UI will communicate with the backend via HTTP REST (no WebSocket for real-time updates — manual refresh only).
- Mobile/responsive layout is not required for the MVP; desktop-first is acceptable.
- The file picker will accept PDF, PNG, JPEG, and TIFF formats only (matching the backend spec).
- Only one file can be uploaded at a time for the MVP — batch upload is future scope.
- The dashboard layout follows a traditional sidebar + header + content pattern (e.g., Angular Material sidenav).
