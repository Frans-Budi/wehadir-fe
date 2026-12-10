# Design Spec — WFH Employee Attendance Demo

| | |
|---|---|
| **Slug** | `absensi-wfh-karyawan` |
| **PRD reference** | `prd.md` v0.2 |
| **Design doc reference** | `design-doc.md` v1.0 |
| **Platform** | Web |
| **Version** | v1.0 (implementation-ready draft) |
| **Date** | 2026-12-09 |

> This document explains **how the product feels and looks**. It is not a Figma file.
> Every visual decision must have a testable reason, not “make it pretty”.
> Production UI copy is Bahasa Indonesia; the English strings below define meaning and tone for review.

## Design Principles

1. **One primary action per screen.** The employee screen has one action: check in. The HR list has one primary action: add employee. Review screens have no primary mutation.
2. **Evidence before decoration.** Employee, work date, server timestamp, and photo are visible before secondary metadata. A user should be able to verify a record without opening a menu.
3. **State is explicit.** Loading, empty, error, duplicate, expired session, and read-only states are designed, not left to chance. A blank table is never used to mean “no data”.
4. **Operational density.** Tables may be dense, but hierarchy and status must remain readable at 360 px and at 1440 px.

**Anti-principle:** This is not a surveillance product. No gamification, no “productivity score”, no red alarms for normal employee behavior. The interface presents a record, not a judgment.

## Visual Direction

- **Proposed character:** Low-saturation surfaces, one primary accent per screen, and a stable grid. Observable criteria: at most three background levels; no decorative photography; status always shown as text plus icon; primary action visually distinct from secondary actions.
- **Typography:** Inter (OFL) for UI; `IBM Plex Mono` for timestamps and IDs if available. Base 14 px, inputs 16 px, page title 24/32 px, section title 16/24 px. Use tabular numbers for timestamps and counts.
- **Color:** Neutral slate background (`#F8FAFC`), white surfaces, ink text (`#0F172A`), primary navy (`#19335A`), secondary emerald (`#14B87A`), success green (`#15803D`), warning amber (`#B45309`), error red (`#B91C1C`). Status always includes text and an icon; color is never the only signal.
- **Shape and space:** 8 px spacing grid; 12 px card radius; 8 px control radius; 1 px borders in `#E2E8F0`; table rows at least 48 px high.
- **Iconography:** Lucide icons at 18–20 px with a text label for every icon-only control. No custom illustrated mascots.
- **References:** Mekari Talenta for attendance status and review-table patterns (<https://www.talenta.co/fitur/absensi-online/>); GOV.UK Design System validation pattern for specific errors that state what went wrong and how to fix it (<https://design-system.service.gov.uk/patterns/validation/>); WCAG 2.2 for contrast and focus criteria (<https://www.w3.org/TR/WCAG22/>). Borrow patterns, not branding.

## Screen Map

| # | Screen | Route | Purpose | Entry | Exit | Priority |
|---|---|---|---|---|---|---|
| S1 | Login | `/login` | Authenticate employee or HR | Direct URL | S2 for employee; S3 for HR | Required |
| S2 | Employee check-in | `/check-in` | Show today's status and submit one check-in | S1 | S1 on logout; S2 success state | Required |
| S3 | Employee master | `/admin/employees` | Search, create, edit, deactivate employees | S1 as HR | S4; modal stays in S3 | Required |
| S4 | Attendance list | `/admin/attendance` | Filter and scan attendance records | S1 as HR; S3 | S5 | Required |
| S5 | Attendance detail | `/admin/attendance/:id` | Review photo and metadata read-only | S4 | S4 | Required |
| S6 | Access denied | `/403` | Explain missing permission | Any unauthorized route | Previous page or S1 | Required |
| S7 | Not found | `/404` | Explain missing record | Bad URL or deleted record | S4 or S1 | Optional |

```text
[S1 Login]
   ├── employee ──> [S2 Check-in] ──> success state
   └── HR ───────> [S3 Employees] <──> [S4 Attendance] ──> [S5 Detail]
                          │
                          └── unauthorized ──> [S6 403]
```

## Main Flows

### Flow 1 — Employee Check-in

1. Employee opens `/login` and enters email and password.
2. System validates credentials; employee lands on `/check-in`.
3. Screen shows today's date in Asia/Jakarta and one of three states: not checked in, checked in, or loading.
4. Employee selects a JPG/PNG file up to 5 MiB; a local preview appears.
5. Employee presses **Check in**. The button becomes a progress state; the form is disabled.
6. Server stores the photo and record; screen replaces the form with a receipt: timestamp, date, photo thumbnail, and “Check-in recorded”.
7. If the request fails, the form returns with a specific error and the selected file preserved when possible.

- **Decision point:** The employee can cancel a selected file before submitting; after a successful check-in, there is no second submission.
- **Failure:** Invalid type/size, upload failure, network loss, duplicate workday, expired session.
- **Recovery:** Correct the file, retry, sign in again, or view the existing record.
- **Timing target (unvalidated):** ≤60 seconds for a prepared photo and ≤2 minutes including photo selection; measure during acceptance testing.

### Flow 2 — HR Employee CRUD

1. HR signs in and lands on `/admin/employees`.
2. HR searches by name, code, or email; the table updates.
3. HR presses **Add employee**, fills code, name, email, and status; submits.
4. System validates uniqueness; the new row appears with a success toast.
5. HR edits a row in a modal; saves; the row updates without a full page reload.
6. HR deactivates an employee through a confirmation dialog; the row shows **Inactive**, and the login is blocked.

- **Decision point:** Deactivation is reversible only by editing status back to active; attendance history is never deleted.
- **Failure:** Duplicate code/email, invalid email, network error, permission denied.
- **Recovery:** Inline field errors; modal stays open with entered values.
- **Timing target (unvalidated):** ≤45 seconds to add one employee; measure during acceptance testing.

### Flow 3 — HR Attendance Review

1. HR opens `/admin/attendance`.
2. HR filters by work date and employee name/code.
3. The table shows employee, work date, check-in time, and a photo thumbnail.
4. HR opens a row; `/admin/attendance/:id` shows the full photo and metadata in a read-only layout.
5. HR returns to the list with filters preserved.

- **Decision point:** No edit or delete control exists; the read-only badge is always visible.
- **Failure:** Photo unavailable, record not found, session expired.
- **Recovery:** Show a placeholder with “Photo unavailable”; return to filtered list.
- **Timing target (unvalidated):** ≤30 seconds to verify one record; measure during acceptance testing.

## Components

| Component | Used In | Variants | States | Notes |
|---|---|---|---|---|
| `AppShell` | All authenticated screens | employee, HR | default | Header with product name, role badge, user menu |
| `PageHeader` | S2–S5 | default, with action | default | Title, one-line description, optional primary action |
| `LoginForm` | S1 | default | idle, submitting, error | Email/password; no role selector |
| `StatusCard` | S2 | not-checked-in, checked-in, loading, error | default | Shows date, state, timestamp, optional photo |
| `PhotoUploader` | S2 | empty, selected, uploading, error | drag/drop, keyboard | JPG/PNG only; 5 MiB; local preview |
| `EmployeeTable` | S3 | default, empty, loading, error | row hover/focus | Search and status filter |
| `EmployeeFormDialog` | S3 | create, edit, deactivate | idle, submitting, error | Focus trap; Escape closes unless submitting |
| `AttendanceTable` | S4 | default, empty, loading, error | row hover/focus | Date and employee filters; pagination |
| `FilterBar` | S3, S4 | default | default | Text search plus date/status controls |
| `PhotoViewer` | S5 | loaded, loading, unavailable | default | Full-size image; no download button in demo |
| `ReadOnlyBadge` | S4, S5 | default | default | Text “Read-only” with lock icon |
| `EmptyState` | S2–S4 | no-data, no-results, error | default | Icon, one sentence, one next action |
| `ErrorBanner` | All | inline, page | default | What happened + what to do; optional request ID |
| `Toast` | All | success, error | auto-dismiss 5 s | Never the only error signal |
| `ConfirmDialog` | S3 | deactivate | default | Names the employee and consequence |
| `Pagination` | S3, S4 | default | default | 20 rows per page |

### Component Rules

- **Touch targets:** Minimum 44 × 44 px on web — a project usability target stricter than WCAG 2.2 AA’s 24 × 24 CSS px minimum (SC 2.5.8); table rows at least 48 px high.
- **Spacing:** 8 px base; 16 px between form fields; 24 px between sections; 32 px page padding on desktop, 16 px on mobile.
- **Action hierarchy:** Exactly one primary button per screen or modal. Secondary actions are outline or text buttons. Destructive actions are red and require confirmation.
- **Feedback:** Every mutation shows a pending state, then a success or error state. Never show a success toast before the server confirms.
- **Focus:** Visible 2 px focus ring with 2 px offset; focus moves to the first invalid field on validation error.
- **Tables:** Header remains visible on scroll; timestamps use tabular numbers; status uses text plus icon.

## States & Edge Cases

| Condition | Display | Available Actions | Copy |
|---|---|---|---|
| First load | Skeleton for header and table/card | None | — |
| Empty — no attendance | Empty state with calendar icon | Refresh | “No attendance records yet.” |
| Empty — filters return nothing | Empty state with filter icon | Clear filters | “No records match these filters.” |
| Loading refresh | Subtle top progress bar; existing data stays visible | Cancel not offered | — |
| Network error | Inline error banner with retry | Retry | “Could not reach the server. Check your connection and try again.” |
| Invalid file type | Inline error under uploader | Choose another file | “Use a JPG or PNG file.” |
| File too large | Inline error under uploader | Choose another file | “The file must be 5 MB or smaller.” |
| Duplicate check-in | Status card changes to checked-in | View record | “You already checked in today at 08:14.” |
| Upload progress | Progress bar with percentage | Cancel before completion | “Uploading photo…” |
| Session expired | Redirect to login with banner | Sign in | “Your session expired. Sign in again.” |
| Permission denied | S6 page | Go back | “You do not have access to this page.” |
| Record not found | S5 empty state | Back to attendance | “This attendance record no longer exists.” |
| Photo unavailable | Placeholder panel | Retry | “Photo unavailable. Try again.” |
| Server error | Page error with request ID | Retry; copy request ID | “Something went wrong. Reference: REQ-…” |
| Large dataset | Pagination, 20 rows per page | Next/previous | “Showing 1–20 of 143” |
| Long employee name | Truncate after 2 lines in table; full name in detail | Open detail | — |
| Read-only attendance | Persistent badge; no edit/delete controls | View photo; back | “HR can review attendance but cannot edit it.” |

## Accessibility

- **Target:** WCAG 2.2 AA for all five screens. WCAG 2.2 AA includes a 24 × 24 CSS px minimum target size (SC 2.5.8); this project adopts 44 × 44 px as a stricter usability target, not a WCAG requirement.
- **Contrast:** Minimum 4.5:1 for normal text; 3:1 for large text and UI boundaries. Verify with a contrast checker, not by eye.
- **Text scaling:** Layout remains usable at 200% zoom and with 16 px minimum input text; no horizontal scrolling at 360 px.
- **Screen readers:** Every input has a visible label; every icon-only button has an accessible name; tables use `<th scope>`; errors are announced with `aria-live="polite"`.
- **Keyboard:** All actions reachable by Tab; visible focus ring; modal focus trap; Escape closes non-destructive dialogs; no keyboard trap.
- **Images:** Attendance photos have alt text “Check-in photo for {employee} on {date}”; decorative icons are `aria-hidden`.
- **Motion:** Respect `prefers-reduced-motion`; no essential information is conveyed by animation.
- **Language:** Page language is `id` for production UI; English review labels are not shipped.
- **Verification:** Keyboard walkthrough, axe scan, contrast check, and one screen-reader spot check per screen.

## Platform Adaptation

| Aspect | Web | Notes |
|---|---|---|
| Navigation | Top header; back link on detail | No native navigation |
| Typography | Inter / system fallback | Same across browsers |
| Components | Custom neutral components | No Material/Cupertino dependency |
| Permissions | Browser file picker; camera capture allowed by `accept="image/*"` | No native permission dialogs |
| Notifications | In-app toast only | No push notifications in demo |
| Screen size | 360 px, 768 px, 1024 px, 1440 px | Table becomes stacked cards below 768 px |

**Parity decision:** Web only. There is no native app, so there is no cross-platform parity requirement. Responsive behavior is the only adaptation.

### Responsive Layout Notes

- **S1 Login:** Centered card, max-width 400 px; full-width on mobile.
- **S2 Check-in:** Single column, max-width 720 px; status card above upload; submit button full-width below 480 px.
- **S3 Employees:** Table on desktop; stacked cards on mobile with name, code, status, and actions.
- **S4 Attendance:** Filter bar wraps to two rows on mobile; table becomes cards; photo thumbnail remains 56 px square.
- **S5 Detail:** Two columns on desktop (photo 60%, metadata 40%); single column on mobile with photo first.

## Copy & Tone

- **Tone:** Direct, neutral, and specific. State what happened and what the user can do. Do not blame the user.
- **Writing rules:** Use verbs for actions (“Check in”, “Add employee”, “Deactivate”); use sentence case; avoid jargon and internal codes in user-facing copy.
- **Error messages:** What happened + what to do next. Never “Invalid input” alone.
- **Empty states:** One sentence explaining why the screen is empty + one action.
- **Success messages:** Confirm the outcome and include the timestamp when relevant.
- **Read-only:** State the boundary once, visibly, without repeating it in every row.

**Examples:**

| Context | Copy |
|---|---|
| Login failure | “Email or password is incorrect.” |
| Check-in success | “Check-in recorded at 08:14 (Asia/Jakarta).” |
| Duplicate check-in | “You already checked in today at 08:14.” |
| Invalid file | “Use a JPG or PNG file up to 5 MB.” |
| Empty attendance | “No attendance records yet.” |
| Filtered empty | “No records match these filters.” |
| Read-only banner | “HR can review attendance but cannot edit it.” |
| Session expired | “Your session expired. Sign in again.” |
| Permission denied | “You do not have access to this page.” |

## Assets & Production Needs

- **App icon:** Simple mark combining a check and a clock; no face, camera, or surveillance imagery.
- **Screenshots:** Not required; this is a web demo, not an app-store listing.
- **Fonts:** Inter (SIL Open Font License); system fallback for offline or blocked font loading.
- **Illustrations:** None required. Use Lucide icons and neutral empty-state illustrations only if they do not add visual noise.
- **Photography:** No stock photos of employees. Attendance photos are synthetic and private.
- **Localization:** Final production strings in Bahasa Indonesia; keep copy keys in a single dictionary to avoid hard-coded text in components.
