# PRD Review — WFH Employee Attendance Demo

> Review of the original Indonesian PRD (`archive/prd.v0.1.id.md`) before the English rewrite.
> This is a red-team document, not a summary. It records what was weak, what changed, and what remains open.

## Overall Assessment

The original PRD contains two role definitions, explicit non-goals, acceptance criteria, assumptions with risk levels, and a five-day timebox. These elements form the baseline for the findings below.

The weakness is not missing sections. It is **voice and evidence discipline**. The document often reads like a transcript of a discovery conversation rather than a specification: requirements are attributed to a person, a hypothesis is described as a problem, and demo acceptance criteria are mixed with product success. That makes the document harder to hand to a developer and easier to overclaim.

## Findings

1. **Subjective voice and personal attribution.** The original PRD sometimes attributed requirements to the product owner — including reported statements about the target, the maintenance plan, and the absence of a running process — which made requirements sound like interview notes. A specification should state the decision, the source, and the constraint, not narrate the person. **Applied:** the rewrite uses neutral statements, with the owner only in metadata and decision records.
2. **The problem is presented as fact while also admitted to be unvalidated.** The PRD says scattered photos and manual recap are the problem, then says no process exists. Both can be true, but the document must label the first as a hypothesis. **Applied:** the problem is explicitly a hypothesis; the demo goal is technical integration and role boundaries, not proven operational benefit.
3. **Stack conflict was unresolved in the original PRD.** The original PRD required NestJS, while the existing backend scaffold is Next.js 16. A developer could not implement both. **Applied:** Next.js is now a recorded owner decision (D1, 2026-12-09), documented in design doc K1, and supersedes the NestJS requirement in PRD v0.1. The only contingency is an external evaluator requiring NestJS; that would be a scope change, not a default reopen.
4. **Demo criteria and product outcomes are mixed.** “19 of 20 check-ins”, “4 of 4 flows”, and “0 cross-employee access” are demo acceptance tests, not evidence that HR saves time or that attendance is more reliable. **Applied:** these are labeled demo success criteria; operational metrics are deferred to a pilot.
5. **Persona priority is ambiguous.** HR is labeled primary, but the employee check-in is the core interaction. The priority can be defended because HR review is the decision the demo supports, but the document should explain that. **Applied:** HR is primary for the review decision; employee is secondary with a complete story.
6. **“Same date” is undefined.** The duplicate rule depends on a workday boundary and time zone. The original PRD says the same date without defining whether that is UTC, server local time, or Asia/Jakarta. **Applied:** workday = calendar date in Asia/Jakarta; timestamp is server-owned; uniqueness is enforced by a database constraint.
7. **Upload and authentication security are underspecified.** A photo-upload app needs file-type and signature validation, size limits, metadata stripping, private storage, signed URLs, password hashing, session revocation, and rate limits. The original PRD mentions private photos but not the controls. **Applied:** security requirements added to PRD §8/§10 and design doc K2/K3/K5.
8. **Accessibility criteria were not tied to a standard.** The original PRD notes that four screens should be keyboard-accessible, but it does not name a conformance target or testable criteria. **Applied:** WCAG 2.2 AA is the conformance target, with keyboard operation, 4.5:1 contrast, screen-reader labels, and focus management. The 44×44 px target is an additional project usability target, not a WCAG 2.2 AA requirement; WCAG 2.2 AA includes a 24×24 CSS px minimum target (SC 2.5.8).
9. **Privacy and retention are open while photo upload is core.** The PRD correctly defers real data, but it does not state the legal sensitivity of employee photos. **Applied:** synthetic data only in the demo; UU PDP 27/2022 referenced; retention and deletion remain O2 before a real-data pilot.
10. **HR read-only is not audited.** “HR cannot edit” is a good boundary, but access to sensitive photos should be logged. **Applied:** append-only audit events for login, check-in, master changes, and photo access.

## Decisions Applied in v0.2

| Area | Decision |
|---|---|
| Language | English for the PRD and design documents; production UI remains Bahasa Indonesia |
| Voice | Objective, source-labeled, no personal narration |
| Problem framing | Hypothesis, explicitly unvalidated; demo value separated from operational value |
| Stack | React 19 + Vite frontend; Next.js 16 App Router backend; MySQL 8; Prisma; private S3-compatible storage |
| Stack decision | Next.js 16 App Router selected by the owner on 2026-12-09 (D1); supersedes the NestJS requirement in PRD v0.1 |
| Attendance definition | One check-in per employee per Asia/Jakarta workday; server timestamp; unique constraint |
| Security | Argon2id, server-side sessions, HttpOnly cookie, upload validation/re-encoding, signed URLs, rate limits |
| Accessibility | WCAG 2.2 AA conformance target; 44×44 px is an additional project usability target, not a WCAG AA requirement |
| Privacy | Synthetic data only; UU PDP consideration; retention open (O2) |
| Documentation | PRD v0.2, design doc v1.0, design spec v1.0, this review |

## Reference Patterns

These are product and security references, not requirements copied wholesale. They informed the flow, the security baseline, and the accessibility target.

- **Mekari Talenta — online attendance feature.** Market reference for schedule, real-time attendance reports, selfie/geo tagging, face recognition, employee self-service, leave, and payroll integration. The demo deliberately excludes geo/face because they add privacy risk without validating the core record. <https://www.talenta.co/fitur/absensi-online/>
- **Jibble — Attendance Tracker.** Reference for one-tap clock-in, kiosk mode, live dashboard, leave, timesheets, and reports. Supports the “one primary action” and “status visible immediately” design choices. <https://www.jibble.io/attendance-tracker>
- **Clockify — Attendance Tracker.** Reference for punch-in, attendance reports, and PTO management. Supports the HR filter/report mental model. <https://clockify.me/attendance-tracker>
- **OWASP File Upload Cheat Sheet.** Basis for allowlisting JPG/PNG, validating file signatures, limiting size, generating server-side filenames, storing files outside the webroot, and re-encoding images to remove metadata. <https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html>
- **OWASP Authentication Cheat Sheet.** Basis for password length, blocklists, hash storage, and session guidance. <https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html>
- **WebAIM WCAG 2 Checklist / W3C WCAG 2.2.** Basis for the accessibility acceptance criteria and the 4.5:1 contrast target. <https://webaim.org/standards/wcag/checklist> · <https://www.w3.org/TR/WCAG22/>
- **Indonesia's Personal Data Protection Law (UU No. 27/2022).** Basis for treating employee photos as personal data and requiring purpose, access, retention, and deletion decisions before real-data use. <https://peraturan.bpk.go.id/Details/229798/uu-no-27-tahun-2022>

## Residual Risks

- **A1 / problem validity:** the operational problem is still a hypothesis. The demo can pass without proving that HR saves time.
- **O1 / storage:** the private object-storage provider and cost are undecided; photo review cannot be considered production-ready until this is closed.
- **O2 / retention:** employee-photo retention and deletion are undecided; real data must not enter the demo.
- **Stack contingency:** the owner selected Next.js (D1). If an external evaluator requires NestJS, treat it as a scope change and re-plan; it is not an open decision.
- **A2 / acceptance threshold:** 19 of 20 is a demo threshold, not an operational SLA.
