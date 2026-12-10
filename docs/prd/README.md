# PRD Docs — WFH Employee Attendance Demo

Canonical documentation for the `absensi-wfh-karyawan` demo. All product and design documents are in English; production UI copy remains Bahasa Indonesia.

> **Implementation note (2026-12-10):** the frontend has been migrated from Vite to Next.js 16 App Router to align with the reference project. Product decisions below are unchanged; stack references to Vite are historical. See [`../frontend-architecture.md`](../frontend-architecture.md) for the current implementation.

| File | Version | Purpose |
|---|---|---|
| `prd.md` | v0.2 | Product requirements: problem, users, scope, flows, requirements, risks, open questions |
| `design-doc.md` | v1.0 | Technical design: architecture, data model, API, decisions, trade-offs, release plan |
| `design-spec.md` | v1.0 | Screen map, flows, components, states, accessibility, copy |
| `review.md` | — | Red-team review of the original PRD and the changes applied |
| `archive/` | — | Original Indonesian PRD, blank design templates, and the original `brief.v0.1.json` intake snapshot, preserved for reference |

## Key Decisions

- **Stack:** React 19 + Vite frontend; Next.js 16 App Router backend; MySQL 8; Prisma; private S3-compatible storage.
- **Stack decision (D1):** Next.js 16 App Router backend selected on 2026-12-09 to match the existing scaffold. This supersedes the NestJS requirement in PRD v0.1. Contingency: if an external evaluator requires NestJS, treat it as a scope change and re-plan.
- **Attendance rule:** one check-in per employee per Asia/Jakarta workday; server timestamp; unique database constraint.
- **Access:** employees read only their own attendance; HR reads all attendance but has no attendance mutation routes.
- **Photos:** private object storage, server-side image re-encoding, metadata stripping, signed URLs with a 60-second lifetime.
- **Data:** synthetic accounts and photos only. No real employee data until O1–O3 are closed.

## Before Implementation

Resolve or explicitly accept:

1. **O1** — private object-storage provider and cost.
2. **O2** — retention and deletion policy before any real data.
3. **O3** — work calendar, hours, and lateness policy for an operational version.
4. **O5** — confirm implementation capacity and product-owner availability for the 3–5 day window.

The demo can proceed with synthetic data while O2 and O3 remain open; O1 blocks deployment, and O5 must be confirmed before the 3–5 day work window starts. The backend stack is recorded (D1) and is not an open question.
