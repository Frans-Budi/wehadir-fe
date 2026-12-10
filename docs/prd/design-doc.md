# Design Doc — WFH Employee Attendance Demo

| | |
|---|---|
| **Slug** | `absensi-wfh-karyawan` |
| **PRD reference** | `prd.md` v0.2 |
| **Stack** | React 19 + Vite; Next.js 16 App Router; MySQL 8; Prisma; S3-compatible private storage |
| **Version** | v1.0 (implementation-ready draft) |
| **Date** | 2026-12-09 |

> This document explains **how** the demo is built. If it conflicts with `prd.md`, the PRD wins.
> The most consequential decision is K1: Next.js is the recorded backend choice (owner decision D1, 2026-12-09), superseding the original NestJS requirement. If an external evaluator requires NestJS, treat it as a scope change and re-plan; do not reopen the default.

## Context & Scope

The frontend is a React 19 + Vite scaffold. The backend is a Next.js 16 App Router scaffold with a hello-world route. Neither has authentication, database access, employee management, attendance, or storage. This is a greenfield demo with synthetic data, not a migration.

**In scope:** two-role login, employee master CRUD, one daily check-in with photo and server timestamp, read-only HR attendance review, MySQL persistence, private photo storage, and the tests needed to prove those flows.

**Out of scope:** real employee data, HRIS, payroll, leave, check-out, shifts, lateness rules, GPS, face recognition, activity tracking, report export, mobile apps, and multi-organization support.

```text
[React SPA]
    | HTTPS: JSON + multipart
    v
[Next.js route handlers]
    |-- Prisma ----------------> [MySQL 8]
    |-- StorageAdapter --------> [Private S3-compatible bucket]
    |-- sharp -----------------> [decode / resize / strip EXIF / re-encode]
```

## Goals & Non-Goals

### Technical Goals

- Prove the four core flows end to end: employee login, check-in, HR employee CRUD, HR attendance review.
- Guarantee server-owned time and one attendance record per employee per workday.
- Keep photos private: no public bucket, no permanent object URL, signed URLs only.
- Enforce role and ownership checks at the API boundary.
- Meet API p95 ≤2 seconds with 5 concurrent users and 1,000 attendance records.
- Deploy the demo inside the 5-day hard limit.

### Technical Non-Goals

- Multi-tenancy, organization hierarchy, or row-level policy for multiple companies.
- Offline-first sync or a background upload queue.
- Event streaming, message brokers, or separately deployed services.
- Real-time dashboard updates or websockets.
- Native Android/iOS apps.
- Search at scale, data warehouse, or analytics pipeline.

## Architecture

The system is a modular monolith inside one Next.js application. Route handlers are thin HTTP adapters; business rules live in server-only service modules. The frontend is a separate React SPA, served from the same origin in production through a reverse proxy.

```text
React SPA (Vite build)
  ├─ pages: Login, Check-in, Employees, Attendance, Attendance detail
  ├─ server state: TanStack Query
  └─ forms: React Hook Form + Zod
        │
        │ fetch('/api/...', credentials: 'include')
        v
Next.js App Router
  ├─ app/api/auth/*            route handlers
  ├─ app/api/employees/*       route handlers
  ├─ app/api/attendance/*      route handlers
  ├─ server/modules/auth       session, password, RBAC
  ├─ server/modules/employees  CRUD, deactivation
  ├─ server/modules/attendance check-in, queries, timezone
  ├─ server/modules/files      upload validation, storage adapter
  ├─ server/modules/audit      append-only events
  └─ server/db                 Prisma client
        │
        ├─ MySQL 8
        └─ S3-compatible private bucket
```

### Structure Decisions

| Layer | Choice | Reason | Rejected Alternative |
|---|---|---|---|
| UI | React 19 + Vite + React Router + TanStack Query | Existing scaffold; deep-linkable screens; server-state caching without global state overhead | Next.js frontend (merges two apps and complicates the demo), Redux (unnecessary for five screens) |
| API | Next.js App Router route handlers | Existing backend scaffold; one runtime and one deploy; fastest path inside 5 days | NestJS (second framework, second service, more setup than the timebox allows) |
| Data | MySQL 8 + Prisma | Required relational store; schema and migrations in one tool; typed queries | Raw SQL (slower to change), PostgreSQL (not required by the brief) |
| Storage | S3-compatible private bucket behind `StorageAdapter` | Private objects and short-lived signed URLs; provider can change without touching domain code | MySQL BLOB (database bloat and backup cost), local disk (ephemeral on managed hosts) |
| Auth | Opaque session ID in HttpOnly cookie + `sessions` table | Revocable immediately; no token readable by JavaScript; role changes take effect on next request | JWT in localStorage (XSS exposure), stateless JWT (harder revocation) |
| Time | Server UTC + `work_date` derived in Asia/Jakarta | Client clocks are untrusted; one canonical workday definition | Browser timestamp (spoofable), server local time (deployment-dependent) |
| HR read-only | No attendance mutation routes; policy check in service layer | The boundary cannot be bypassed by hiding UI controls | UI-only hiding (defeated by direct API calls) |

### Data Flow

**Login:** `POST /api/auth/login` → rate-limit check → look up user by email → verify Argon2id hash → create a random session row → set `HttpOnly; Secure; SameSite=Lax` cookie → return the user and role. On login, rotate any existing session ID to prevent fixation.

**Check-in:** `POST /api/attendance/check-in` (multipart) → require employee session → validate extension, MIME, signature, and size → decode with `sharp`, resize to max 1600 px, strip metadata, re-encode as JPEG → compute `check_in_at` in UTC and `work_date` in Asia/Jakarta → upload object with a random key → insert attendance inside a transaction with an audit event. If the database insert fails after upload, delete the object (compensation). A unique constraint on `(employee_id, work_date)` turns a duplicate into HTTP 409.

**HR review:** `GET /api/attendance?...` → require `hr_admin` → query with filters and pagination → generate short-lived signed thumbnail URLs → return records. `GET /api/attendance/:id/photo-url` returns a signed URL with a maximum 60-second lifetime and writes an audit event.

## Model Data

| Entity | Key Fields | Type | Rules | Privacy Note |
|---|---|---|---|---|
| `users` | `id`, `email`, `password_hash`, `role`, `employee_id`, `is_active` | CHAR(26), VARCHAR(255), VARCHAR(255), ENUM, CHAR(26), BOOLEAN | Email unique; role in (`employee`, `hr_admin`); `employee_id` nullable for HR; soft-deactivate | Password hash is never returned by the API |
| `employees` | `id`, `employee_code`, `full_name`, `email`, `status` | CHAR(26), VARCHAR(32), VARCHAR(120), VARCHAR(255), ENUM | Employee code and email unique; status in (`active`, `inactive`); no hard delete | Contains employee personal data; synthetic in demo |
| `attendance` | `id`, `employee_id`, `work_date`, `check_in_at`, `photo_key`, `photo_mime`, `photo_size` | CHAR(26), CHAR(26), DATE, DATETIME(3), VARCHAR(512), VARCHAR(64), INT | Unique (`employee_id`, `work_date`); timestamps stored UTC; photo key only | Photo is personal data; object is private |
| `sessions` | `id`, `user_id`, `expires_at`, `created_at`, `last_seen_at` | CHAR(43), CHAR(26), DATETIME(3), DATETIME(3), DATETIME(3) | Random 256-bit ID; absolute expiry 8 hours; index on expiry | Session ID is a bearer secret; never log it |
| `audit_events` | `id`, `actor_user_id`, `action`, `entity_type`, `entity_id`, `metadata`, `ip_hash`, `created_at` | CHAR(26), CHAR(26), VARCHAR(64), VARCHAR(64), VARCHAR(64), JSON, VARCHAR(64), DATETIME(3) | Append-only; no password, photo bytes, or session ID in metadata | Supports access review without storing unnecessary personal data |

### Relationships

- `employees` 1—0..1 `users`: an employee may have one login; HR users have no employee row.
- `employees` 1—N `attendance`: attendance belongs to exactly one employee.
- `users` 1—N `sessions`: sessions are revoked by deletion or expiry.
- `users` 1—N `audit_events`: actor may be null for system events.

Deleting an employee is not exposed. Deactivation sets `employees.status = inactive` and `users.is_active = false`; attendance and photos remain for history. Attendance records are never deleted through the API in the demo.

### Migrations & Schema Versioning

Prisma Migrate owns schema changes. The seed script creates two employees, one HR user, and twenty synthetic attendance records. Migrations run before deployment; destructive changes require a backup and a rollback plan. UTC is the database and application default; `Asia/Jakarta` is applied only when deriving `work_date` and formatting responses.

## API & Contracts

| Endpoint | Input | Output | Errors | Idempotent? |
|---|---|---|---|---|
| `POST /api/auth/login` | `email`, `password` | User + `Set-Cookie` | 400, 401, 429 | No |
| `POST /api/auth/logout` | Session cookie | 204 | 401 | Yes |
| `GET /api/auth/me` | Session cookie | Current user and role | 401 | Yes |
| `GET /api/employees` | `query`, `status`, `page` | Paginated employee list | 403 | Yes |
| `POST /api/employees` | `employee_code`, `full_name`, `email`, `status` | Created employee | 400, 409 | No |
| `GET /api/employees/:id` | Path ID | Employee | 403, 404 | Yes |
| `PATCH /api/employees/:id` | Editable fields | Updated employee | 400, 403, 404, 409 | Yes |
| `DELETE /api/employees/:id` | Path ID | Deactivated employee | 403, 404 | Yes |
| `POST /api/attendance/check-in` | Multipart `photo` | Created attendance | 400, 401, 409, 413, 415, 429 | Yes via unique constraint |
| `GET /api/attendance/me` | `date` | Own attendance or null | 401 | Yes |
| `GET /api/attendance` | `date`, `employee_id`, `page` | Paginated attendance + signed thumbnails | 403 | Yes |
| `GET /api/attendance/:id` | Path ID | Attendance detail | 403, 404 | Yes |
| `GET /api/attendance/:id/photo-url` | Path ID | `{ url, expiresAt }` | 403, 404 | Yes |

**Error format:**

```json
{
  "error": {
    "code": "ATTENDANCE_ALREADY_EXISTS",
    "message": "A check-in already exists for this workday.",
    "details": { "workDate": "2026-12-09" }
  }
}
```

**Auth and limits:** session cookie only; no bearer token in browser storage. Login is limited to 5 attempts per 15 minutes per IP+email. Check-in is limited to 10 attempts per hour per user. Photo URL requests are limited to 60 per hour per user. State-changing requests require a same-origin `Origin` check; if the deployment uses separate origins, add a double-submit CSRF token.

## Decisions & Trade-offs

### K1 — Backend Framework: Next.js Instead of NestJS

- **Context:** PRD v0.1 required NestJS. The existing backend scaffold is Next.js 16, and the owner selected Next.js on 2026-12-09 for the 3–5 day demo.
- **Decision:** Build the API as Next.js App Router route handlers with service modules. **Status:** recorded owner decision D1; supersedes the NestJS requirement in PRD v0.1.
- **Alternatives:** NestJS modular monolith; a separate Express/Fastify service.
- **Why:** One framework and one deployment; the scaffold already exists; the demo does not need NestJS dependency injection or microservice structure.
- **Cost:** Module boundaries are enforced by folder conventions rather than framework DI; the team loses NestJS’s built-in guards, pipes, and interceptors. This is acceptable for a five-screen demo.
- **Revisit only if:** an external evaluator requires NestJS, the team standardizes on it, or the API grows beyond the demo. Reopening is a scope change, not a default.

### K2 — Opaque Sessions Instead of JWTs

- **Context:** The app needs role changes and logout to take effect immediately.
- **Decision:** Store a random session ID in an HttpOnly cookie and a `sessions` row in MySQL.
- **Alternatives:** Signed JWT in localStorage; stateless JWT in an HttpOnly cookie.
- **Why:** Revocation is immediate, JavaScript cannot read the session ID, and role changes apply on the next request.
- **Cost:** One database lookup per authenticated request and one more table to maintain.
- **Revisit when:** Session lookup becomes a measured bottleneck or the app moves to a shared identity provider.

### K3 — Private Object Storage Instead of Database BLOBs

- **Context:** HR must open photos from a deployed URL, but buckets must not be public.
- **Decision:** Store objects in an S3-compatible private bucket; store only the object key and metadata in MySQL; issue signed URLs with a 60-second lifetime.
- **Alternatives:** MySQL BLOB; local filesystem; public bucket with unguessable keys.
- **Why:** Object storage keeps the database small, supports private access, and makes provider changes possible behind an adapter.
- **Cost:** One more external dependency and a provider/cost decision (O1); signed URL generation must be tested on the chosen host.
- **Revisit when:** The provider is selected or the deployment platform offers an integrated private blob store.

### K4 — Server Time and a Unique Workday Key

- **Context:** A client clock can be changed; duplicate submissions can arrive from retries.
- **Decision:** Generate `check_in_at` on the server in UTC; derive `work_date` in `Asia/Jakarta`; enforce `UNIQUE(employee_id, work_date)`.
- **Alternatives:** Trust the browser timestamp; check duplicates in application code only.
- **Why:** The database constraint is race-safe and the server clock is authoritative.
- **Cost:** A timezone dependency and a clear rule that the workday is the Jakarta calendar date, not UTC.
- **Revisit when:** The organization operates across time zones or needs a configurable workday boundary.

### K5 — Decode, Strip Metadata, and Re-encode Images

- **Context:** Uploaded photos may contain EXIF location data or malicious payloads.
- **Decision:** Accept only JPG/PNG up to 5 MiB; verify the file signature; decode with `sharp`, resize to max 1600 px, strip metadata, and re-encode as JPEG before storage.
- **Alternatives:** Store the original file after MIME validation; trust the browser’s `Content-Type`.
- **Why:** Re-encoding removes unnecessary metadata and reduces the risk of malformed image payloads; the browser header is spoofable.
- **Cost:** CPU time per upload and a native image dependency; a corrupted image must return a clear 400 error.
- **Revisit when:** Legal or evidentiary requirements demand preservation of the original file; then store the original in a quarantined, access-controlled location.

### K6 — Read-Only HR Attendance Is an API Boundary

- **Context:** The brief requires HR to review attendance without editing it.
- **Decision:** Do not expose PATCH or DELETE routes for attendance; enforce HR read-only in the service layer and log photo access.
- **Alternatives:** Hide edit buttons in the UI; allow edits and rely on audit logs.
- **Why:** UI hiding is not authorization; absent routes are a stronger boundary and simpler to test.
- **Cost:** Corrections require a future, explicit workflow rather than an ad hoc edit.
- **Revisit when:** HR needs a correction policy; add a separate, audited correction endpoint with approval.

### K7 — Same-Origin Deployment

- **Context:** Session cookies and CORS are a common source of demo failures.
- **Decision:** Serve the React build and the Next.js API from the same origin. In development, Vite proxies `/api` to Next.js. In production, a reverse proxy maps the SPA and `/api` to the same host.
- **Alternatives:** Separate frontend and API origins with `SameSite=None` cookies and CSRF tokens.
- **Why:** Same-origin cookies work with `SameSite=Lax`, avoid CORS preflight complexity, and reduce the security surface for a 5-day demo.
- **Cost:** One reverse-proxy configuration and a build step that serves the SPA.
- **Revisit when:** The frontend and API must scale or deploy independently.

## Technical Risks

| # | Risk | Likelihood | Impact | Mitigation | Trigger |
|---|---|---|---|---|---|
| R1 | Private storage provider is not selected | High | High | Build `StorageAdapter` with a local development adapter; decide provider before deployment (O1) | Day 1 without a provider |
| R2 | 5 MiB upload exceeds host body-size or timeout limits | Medium | High | Use the Node.js runtime, configure body limits, test a 5 MiB file on the target host | Upload fails in staging |
| R3 | MySQL connection exhaustion on serverless/edge runtime | Medium | High | Use a managed MySQL with connection pooling and a Node.js runtime; cap Prisma pool size | p95 >2 s or connection errors |
| R4 | Image decompression bomb or memory spike | Low | High | Enforce 5 MiB and max pixel dimensions; set `sharp` limits; reject undecodable files | Worker memory alarm |
| R5 | Session fixation or CSRF | Medium | High | Rotate session ID on login; `HttpOnly; Secure; SameSite=Lax`; verify `Origin`; add CSRF token if cross-origin | Security test finds a gap |
| R6 | Duplicate check-in race | Medium | Medium | Unique database constraint; map conflict to 409; test two concurrent submissions | Duplicate rows appear |
| R7 | Timezone boundary bug at midnight | Medium | Medium | Derive `work_date` server-side in `Asia/Jakarta`; test 23:59 and 00:01 | Record lands on the wrong date |

### Spikes to Run First

- Upload a 5 MiB JPEG through the chosen deployment host and open it via a signed URL.
- Run Argon2id on the target runtime; confirm native module compatibility.
- Test session cookie behavior in the browser with the Vite proxy and the production reverse proxy.
- Test `sharp` re-encoding and EXIF removal with a photo that contains GPS metadata.

## Release Plan

| Phase | Content | Exit Criteria |
|---|---|---|
| Internal | Local app, seeded MySQL, local storage adapter, four core flows | 4 of 4 flows pass; unit and integration tests green |
| Demo | Deployed URL, synthetic accounts, private object storage, 20 records | ≥19 of 20 records open; 0 cross-employee access; 0 HR attendance mutations |
| Pilot | Real-data policy, retention, access review, HR feedback | O1–O3 closed; privacy review complete; pilot owner assigned |

- **Rollback:** Redeploy the previous build, revoke all sessions, and delete synthetic objects. Prisma migrations must have a tested down path or a database backup.
- **Compatibility:** Frontend and API deploy together; no version negotiation in the demo. API response shapes are treated as internal contracts.
- **Monitoring:** Structured JSON logs with request ID, user ID, route, status, and duration; health endpoint `/api/health`; error tracking for 5xx responses. Never log passwords, session IDs, or photo bytes.
