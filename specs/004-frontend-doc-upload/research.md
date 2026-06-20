# Phase 0 Research: Frontend Document Upload UI

## Unknown: Mock Login vs Firebase Auth

**Context:** The spec calls for a "mock login" that accepts any credentials. The constitution mandates Firebase Authentication with JWT token injection via an `HttpInterceptor` for all backend API calls. The spec also requires calling the real `003-google-document-ai` backend.

**Decision:** Implement mock login as a bypass of Firebase Auth for the MVP. The frontend generates a static/dev JWT token that satisfies the backend's `AuthGuard`. Specifically:
- On mock login, generate a hardcoded dev JWT (or a simple session token) stored in localStorage.
- The `HttpInterceptor` injects this token as `Authorization: Bearer <token>`.
- For production, replace with real Firebase Auth token (constitution-compliant path).
- On the backend side, the `AuthGuard` should accept the dev token during development (e.g., via an `ALLOW_MOCK_AUTH` env flag).

**Rationale:** Allows standalone frontend development against the real backend without Firebase Auth setup. Matches the "mock login" spec requirement while keeping the constitution's interceptor pattern intact for production.

**Alternatives Considered:**
1. Skip AuthGuard entirely on backend for MVP — rejected because it changes backend behavior and isn't the frontend's responsibility.
2. Implement full Firebase Auth with email/password — out of scope for mock login MVP.

## Unknown: Angular Change Detection Strategy

**Context:** The document list needs to refresh after upload and on manual refresh button click.

**Decision:** Use RxJS `BehaviorSubject` for document list state. The document service exposes an observable list; components subscribe. On upload or refresh, the service calls the backend and emits the new list. No Signal-based state for this version.

**Rationale:** RxJS is the standard Angular pattern for HTTP-based state, well-supported by Angular Material components. Signals can be adopted later as Angular evolves.

**Alternatives Considered:**
1. Angular Signals — newer pattern, less Material integration maturity.

## Unknown: File Upload UX Pattern

**Context:** Spec says upload widget/button that opens a file picker. Constitution mentions drag-and-drop zones with Material design.

**Decision:** Use a Material-styled upload area that supports both:
- Click to open native file picker
- Drag-and-drop file onto the zone

Reuse Angular Material theming via custom CSS on a `MatCard`-based drop zone. Single file selection (matching the concurrency constraint).

**Rationale:** Better UX than a bare `<input type="file">`, follows Material design language, while keeping the simple "one file at a time" requirement.

**Alternatives Considered:**
1. Native `<input type="file">` button — functional but lacks polish.
2. Third-party file upload library — unnecessary dependency for single-file MVP.

## Unknown: Routing Architecture

**Context:** Routes needed: `/login`, `/dashboard`, `/documents/:id`. Comment from US1: already logged-in users redirected from `/login` to `/dashboard`.

**Decision:** Use Angular Router with:
- `canActivate` guard on `/dashboard` and `/documents/:id` checking for mock session in localStorage.
- `canActivate` guard on `/login` redirecting to `/dashboard` if session exists.
- Lazy-loaded feature module for dashboard routes.

**Rationale:** Clean guard-based route protection, standard Angular pattern. Lazy loading keeps the initial bundle small.
