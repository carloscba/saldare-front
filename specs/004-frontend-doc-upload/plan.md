# Implementation Plan: Frontend Document Upload UI

**Branch**: `004-frontend-doc-upload` | **Date**: 2026-05-30 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/004-frontend-doc-upload/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/plan-template.md` for the execution workflow.

## Summary

Build an Angular + Angular Material frontend in the `saldare-front` submodule that provides a mock login screen, a Material dashboard with document upload capability, and a document detail page showing Document AI extraction results. Communicates with the real NestJS backend from spec `003-google-document-ai` via HTTP REST.

## Technical Context

**Language/Version**: TypeScript 5.4+, Angular 17+

**Primary Dependencies**: @angular/material, @angular/cdk, @angular/router, @angular/forms, @angular/common/http

**Storage**: localStorage for mock session; backend handles document/result persistence

**Testing**: Jasmine + Karma (Angular default), Angular Testing Utilities for component tests

**Target Platform**: Web (desktop-first, Chrome/Firefox/Edge/Safari)

**Project Type**: Web application (Angular SPA)

**Performance Goals**: Dashboard render <2s, login redirect <200ms, upload progress visible <500ms

**Constraints**: Single file upload at a time, max 5MB per file, accepts PDF/PNG/JPEG/TIFF only

**Scale/Scope**: MVP — single dashboard view, no multi-company, no user management

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| Three-Tier Architecture | ✅ PASS | Frontend talks to NestJS backend (003), never directly to Document AI |
| Google-Centric Stack | ✅ PASS | Angular + Angular Material as mandated |
| No Secret Leaks | ✅ PASS | Backend URL configured via env var; no keys in client bundle |
| Data Abstraction (DTOs) | ✅ PASS | Displays `ExtractedFormField[]` DTO per constitution |
| End-to-End Type Safety | ✅ PASS | Shared `ExtractedFormField` interface from constitution used in contracts |
| Firebase Auth Interceptor | ⚠️ DEVIATION | MVP uses mock dev token instead of Firebase JWT. Acceptable for first version; production path will use Firebase Auth per constitution. Documented in Complexity Tracking. |

**Post-Design Re-check:** ✅ All principles satisfied with one documented deviation.

## Project Structure

### Documentation (this feature)

```text
specs/004-frontend-doc-upload/
├── plan.md              # This file
├── spec.md              # Feature specification
├── research.md          # Phase 0 research decisions
├── data-model.md        # Phase 1 entities and state machines
├── quickstart.md        # Integration walkthrough
├── contracts/           # API interface contracts
│   ├── api-contract.ts  # TypeScript interfaces
│   └── http-contract.md # HTTP endpoint documentation
└── checklists/
    └── requirements.md  # Quality checklist
```

### Source Code (saldare-front submodule)

```text
saldare-front/
├── src/
│   ├── app/
│   │   ├── login/
│   │   │   ├── login.component.ts
│   │   │   ├── login.component.html
│   │   │   └── login.component.scss
│   │   ├── dashboard/
│   │   │   ├── dashboard.component.ts
│   │   │   ├── dashboard.component.html
│   │   │   └── dashboard.component.scss
│   │   ├── document-detail/
│   │   │   ├── document-detail.component.ts
│   │   │   ├── document-detail.component.html
│   │   │   └── document-detail.component.scss
│   │   ├── services/
│   │   │   ├── auth.service.ts
│   │   │   └── document.service.ts
│   │   ├── interceptors/
│   │   │   └── auth.interceptor.ts
│   │   ├── guards/
│   │   │   └── auth.guard.ts
│   │   ├── models/
│   │   │   └── document.model.ts
│   │   └── app-routing.module.ts
│   └── assets/
└── tests/
```

**Structure Decision**: Option 2 — Web application (frontend only). Feature modules under `src/app/` with a flat structure matching Angular convention: components grouped by route, shared services in `services/`, guards, interceptors, and models in their own directories.

## Phase 0 Research Results

See [research.md](research.md) for full details. Key decisions:

| Decision | Chosen Approach |
|----------|----------------|
| Mock Auth vs Firebase | Dev JWT token via interceptor; production path to real Firebase Auth |
| State Management | RxJS BehaviorSubject for document list |
| File Upload UX | Click + drag-and-drop on a Material-styled zone |
| Routing | Angular Router with lazy-loaded module and `canActivate` guards |

## Phase 1 Design

### Data Model

See [data-model.md](data-model.md). Four entities defined:
- `UserSession` — mock session in localStorage
- `DocumentSummary` — list item model
- `ExtractedFormField` — constitution-compliant DTO
- `DocumentDetail` — full detail model

### Contracts

See [contracts/](contracts/):
- `api-contract.ts` — TypeScript interfaces for shared type safety
- `http-contract.md` — HTTP endpoint documentation matching 003 backend

### Quickstart

See [quickstart.md](quickstart.md) — setup, running, and full integration walkthrough.

## Complexity Tracking

> **One documented deviation from the Constitution:**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Mock JWT instead of Firebase Auth interceptor | MVP does not require Firebase Auth setup; mock login accepts any credentials | Full Firebase Auth requires a Firebase project, service accounts, and backend AuthGuard modification — out of scope for the initial frontend-only MVP |
