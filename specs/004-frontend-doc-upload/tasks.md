---

description: "Task list for Frontend Document Upload UI feature implementation"

---

# Tasks: Frontend Document Upload UI

**Input**: Design documents from `/specs/004-frontend-doc-upload/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Include component and service tests per Angular conventions.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

All source paths below are relative to `saldare-front/` submodule root.

```
saldare-front/src/app/
├── login/
├── dashboard/
├── document-detail/
├── services/
├── interceptors/
├── guards/
├── models/
└── app-routing.module.ts
```

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Create the Angular feature module scaffold under `saldare-front/src/app/` with directories: `login/`, `dashboard/`, `document-detail/`, `services/`, `interceptors/`, `guards/`, `models/`
- [x] T002 [P] Install/verify Angular Material dependency (`@angular/material`, `@angular/cdk`) and import theme in `styles.scss`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T003 Create shared document models in `saldare-front/src/app/models/document.model.ts` — `DocumentSummary`, `DocumentDetail`, `ExtractedFormField`, `UploadResponse`, `ApiError` interfaces (mirrors `contracts/api-contract.ts`)
- [x] T004 [P] Create `AuthService` in `saldare-front/src/app/services/auth.service.ts` with `login()`, `logout()`, `isAuthenticated()`, `getToken()` methods; manage session in localStorage
- [x] T005 [P] Create `DocumentService` in `saldare-front/src/app/services/document.service.ts` with `upload()`, `getDocuments()`, `getDocument()`, `deleteDocument()` methods using HttpClient
- [x] T006 [P] Create `AuthInterceptor` in `saldare-front/src/app/interceptors/auth.interceptor.ts` — injects `Authorization: Bearer <token>` header from AuthService
- [x] T007 [P] Create `AuthGuard` in `saldare-front/src/app/guards/auth.guard.ts` — `canActivate` checks `AuthService.isAuthenticated()`, redirects to `/login` if false; plus `loginPageGuard` for redirecting already-authenticated users from `/login`
- [x] T008 Configure `app.routes.ts` (standalone) and `app.config.ts` with routes: `/login`, `/dashboard`, `/documents/:id`; apply `AuthGuard` to protected routes; configure `authInterceptor` via `provideHttpClient(withInterceptors())`

**Checkpoint**: Foundation ready — auth session, API service, route guards, and HTTP interceptor all functional. User story implementation can now begin.

---

## Phase 3: User Story 1 — Mock Login and Access Dashboard (Priority: P1) 🎯 MVP

**Goal**: User can log in with any credentials and access the dashboard.

**Independent Test**: Enter any username/password on the login page → redirected to `/dashboard`.

### Implementation for User Story 1

- [x] T009 [P] [US1] Create `LoginComponent` in `saldare-front/src/app/login/login.component.ts` with `MatCard`, `MatFormField`, `MatInput`, `MatButton` for username and password form
- [x] T010 [US1] Implement login form logic: on submit, call `AuthService.login()` with entered credentials, navigate to `/dashboard` on success
- [x] T011 [US1] Add form validation: both fields required, show `MatError` on empty submit
- [x] T012 [US1] Add login-page guard: if already authenticated, redirect from `/login` to `/dashboard`
- [x] T013 [P] [US1] Test `LoginComponent` in `saldare-front/src/app/login/login.component.spec.ts` — mock AuthService, verify navigation on submit
- [x] T014 [P] [US1] Test `AuthService` in `saldare-front/src/app/services/auth.service.spec.ts` — verify session persistence and token generation

**Checkpoint**: User Story 1 complete — user can log in and reach the dashboard. Logout and document features not yet available.

---

## Phase 4: User Story 2 — Dashboard with Document Upload (Priority: P1)

**Goal**: User sees a Material dashboard with an upload widget and a list of recently uploaded documents.

**Independent Test**: Upload a PDF → it appears in the document list with a status indicator.

### Implementation for User Story 2

- [x] T015 [P] [US2] Create `DashboardComponent` with `MatSidenavContainer`, `MatToolbar`, `MatSidenav` layout
- [x] T016 [P] [US2] Build upload widget: click-to-open file picker + drag-and-drop zone, accept PDF/PNG/JPEG/TIFF only
- [x] T017 [US2] Implement upload flow: on file selection, call `DocumentService.upload()`, disable upload button, show `MatProgressBar`
- [x] T018 [US2] Handle upload success: show `MatSnackBar` notification, add new document to list
- [x] T019 [US2] Handle upload errors: show `MatSnackBar` with error message, re-enable upload button
- [x] T020 [P] [US2] Display document list using `MatTable` with filename, upload date, and status `MatChip`
- [x] T021 [US2] Implement manual refresh button that calls `DocumentService.getDocuments()` and updates the list
- [x] T022 [P] [US2] Test `DocumentService` — mock HttpClient, verify all 4 API calls
- [x] T023 [P] [US2] Test `DashboardComponent` — mock services, verify upload, list display, empty state, file type rejection

**Checkpoint**: User Story 2 complete — upload works, list shows documents, refresh button functional. Detail view not yet implemented.

---

## Phase 5: User Story 3 — Document List and Status View (Priority: P2)

**Goal**: User can click a document to view its Document AI extraction results on a detail page.

**Independent Test**: Upload a document, click it → navigates to `/documents/:id` showing extraction result cards.

### Implementation for User Story 3

- [x] T024 [P] [US3] Create `DocumentDetailComponent` with `MatCard` layout for extraction results
- [x] T025 [US3] Implement detail page: read `id` from route params, call `DocumentService.getDocument(id)`, display `ExtractedFormField[]` as key-value cards with confidence `MatChip`
- [x] T026 [US3] Handle 404: show `MatSnackBar` error and navigate back to dashboard
- [x] T027 [P] [US3] Test `DocumentDetailComponent` — mock DocumentService and ActivatedRoute, verify extraction display, empty state, 404 handling

**Checkpoint**: User Story 3 complete — full document lifecycle viewable.

---

## Phase 6: User Story 4 — Logout (Priority: P3)

**Goal**: User can log out from the dashboard header and return to the login page.

**Independent Test**: Click "Logout" → redirected to `/login`, `/dashboard` inaccessible.

### Implementation for User Story 4

- [x] T028 [US4] Add logout button to the dashboard `MatToolbar` (header area) — done in Phase 4
- [x] T029 [US4] Implement logout: call `AuthService.logout()`, navigate to `/login` — done in Phase 4
- [x] T030 [P] [US4] Test logout flow in dashboard component spec — verify `AuthService.logout()` called and `Router.navigate` to `/login`

**Checkpoint**: User Story 4 complete — full auth lifecycle (login → upload → view → logout) working.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [x] T031 [P] Add empty state illustration in dashboard when no documents exist — done in Phase 4
- [x] T032 [P] Add loading spinner (`mat-spinner`) for document list initial load
- [x] T033 [P] Handle backend unreachable scenario — errors handled via `MatSnackBar` in each component
- [x] T034 [P] Add page titles (`Title` service) in LoginComponent, DashboardComponent, DocumentDetailComponent
- [ ] T035 Test full login → upload → view → logout flow end-to-end (requires E2E setup — deferred)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion — BLOCKS all user stories
- **US1 (Phase 3)**: Depends on Foundational — No dependencies on other stories
- **US2 (Phase 4)**: Depends on Foundational — No dependencies on US1 (can be built in parallel)
- **US3 (Phase 5)**: Depends on Foundational + US2 (needs document list to navigate from)
- **US4 (Phase 6)**: Depends on Foundational + US2 (logout button lives in dashboard)

### Parallel Opportunities

- All Phase 1 and Phase 2 tasks marked [P] can run in parallel
- US1 (Phase 3) and US2 (Phase 4) can be developed in parallel once Foundational is done
- Within each phase, [P] tasks are independent file creations

### Parallel Example: Phase 3 (US1)

```bash
# Create login component and auth service test in parallel:
Task: "Create LoginComponent in login/login.component.ts"
Task: "Test AuthService in services/auth.service.spec.ts"
```

### Parallel Example: Phase 4 (US2)

```bash
# Create dashboard layout and upload widget in parallel:
Task: "Create DashboardComponent in dashboard/dashboard.component.ts"
Task: "Build upload widget in dashboard"
```

---

## Implementation Strategy

### MVP First (User Stories 1 + 2)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: US1 — Mock Login
4. Complete Phase 4: US2 — Dashboard Upload
5. **STOP and VALIDATE**: Log in → upload document → see it in list
6. Deploy/demo if ready

### Incremental Delivery

1. Setup + Foundational → Auth and routing ready
2. Add US1 → Login works → Deploy (login screen only)
3. Add US2 → Upload works → Deploy (MVP: login + upload)
4. Add US3 → Detail view → Deploy (full feature)
5. Add US4 → Logout → Deploy (complete)

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Verify tests fail before implementing
- Commit after each task or logical group
- All source paths are relative to `saldare-front/` submodule
