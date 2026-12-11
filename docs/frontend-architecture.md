# Frontend Architecture — WFH Employee Attendance Demo

| | |
|---|---|
| **PRD reference** | `docs/prd/prd.md` v0.2 |
| **Design reference** | `docs/prd/design-doc.md` v1.0, `docs/prd/design-spec.md` v1.0 |
| **Runtime** | Next.js 16 App Router + React 19 |
| **Status** | Implemented frontend scaffold and demo flows |

> This document explains how the frontend is organized. If it conflicts with `docs/prd/prd.md`, the PRD wins.
> The API is a separate Next.js 16 application. This repository is the Next.js frontend and currently runs fully in mock mode.

## Goals

- Keep route segments, UI composition, and server state separate.
- Make the four required flows obvious: employee login, daily check-in, HR employee CRUD, HR read-only attendance review.
- Enforce role boundaries at the layout level while leaving authorization authority at the API.
- Allow the frontend to run before the backend exists without changing feature code.

## Route Tree

```text
/                         HomeRedirect
├── authenticated employee → /check-in
├── authenticated HR       → /admin
└── anonymous              → /login

(auth)/                   GuestOnly
├── /login
├── /register
└── /register/otp

(employee)/               RequireRole(employee) + EmployeeLayout
├── /check-in
├── /absensi               Clock in/out + personal attendance history
├── /absensi/[id]          Personal attendance record detail (times + photos)
├── /leaves                Personal leave & permit requests
└── /profile               Employee account profile

/admin/                   RequireRole(hr_admin) + AdminLayout
├── (index)               Redirect alias → /admin/dashboard
├── /dashboard            Dashboard: daily rollup + recent activity
├── /employees            HR employee list (+ detail /[id] with edit form)
├── /attendance           HR daily attendance (clock-in/out)
├── /attendance/[id]      HR attendance detail (read-only)
├── /leaves               HR leave & permit list with status tabs
├── /leaves/[id]          HR leave detail + approve/reject
├── /settings             Company settings (name + address)
└── /profile              Account profile (name; email read-only)

/403                      Forbidden page
*                         Not found
```

### Guards

| Guard | Behavior |
|---|---|
| `HomeRedirect` | Fallback for a first visit with no auth hint: sends the user to the role home or login after the client checks the session. Known sessions are redirected by the server before this component renders. |
| `GuestOnly` | Keeps authenticated users out of `/login`, `/register`, and `/register/otp`. |
| `RequireRole` | Redirects anonymous users to `/login?from=…`; redirects a wrong-role user to `/403?from=…`. |

Guards are client components because the demo session lives in `localStorage` and the mock API runs in the browser. They are UX only. The API must still return `403` for cross-role access and cross-employee reads.

To avoid a full-page loading flash on reload, `AuthProvider` mirrors the last-known user (or `anonymous`) into a non-sensitive `absensi-wfh-auth-snapshot` cookie. The root layout and home page read it as a rendering hint, then `/api/auth/me` still revalidates in the background. The snapshot never authorizes a request; it only decides which shell to paint first. A first visit with no hint still uses the client guard and its loader. The auth pages (`/login`, `/register`, `/register/otp`) also check the snapshot during the server render, so an authenticated visitor is redirected before the guest guard shows its loader.

Reading the cookie in the root layout makes the route tree dynamic (`ƒ` in `next build`) instead of statically prerendered. That trade-off is intentional: the first paint needs the session hint.

### Why these paths

- `/check-in` is the employee home; the demo has one primary employee action.
- `/admin` is the HR landing page (daily rollup + recent activity); `/admin/employees`, `/admin/attendance`, `/admin/leaves`, `/admin/settings`, and `/admin/profile` are its modules.
- `/admin/attendance` is always scoped to one workday; the date lives in the URL (`?date=YYYY-MM-DD`) and defaults to today.
- `/admin/attendance/[attendanceId]` is deep-linkable so a reviewer can open a record directly.
- Attendance filters live in the URL (`?date=YYYY-MM-DD&q=&page=`) so refresh and back preserve the review context.
- Leave status tabs live in the URL too (`?status=pending|approved|rejected|all`).
- The detail screen keeps the return context in `?from=/admin/attendance?…` (validated before use) because App Router navigation does not carry React Router location state.

### Deferred routes

`/history` (employee's own attendance history), `/profile` (employee profile), `/admin/reports`, check-out, and export are intentionally outside this demo. Extensions beyond the PRD (leave management, HR manual attendance input, dashboard rollup, company/profile settings) were requested by the product owner on top of PRD v0.2 and are documented in the README contract table; the real backend must add them for `real` mode. The "Terlambat" counter follows the company's operational settings (`workStartTime`, `lateToleranceMinutes`) from `/admin/settings` → tab Operasional, resolved by `features/attendance/lib/status.ts`.

## Folder Layout

```text
providers/
├── query-client.tsx              TanStack Query provider
└── theme-provider.tsx            next-themes provider

src/
├── app/
│   ├── layout.tsx                fonts, providers, Toaster, metadata
│   ├── globals.css               Tailwind v4 + theme tokens
│   ├── page.tsx                  HomeRedirect
│   ├── error.tsx                 segment error screen
│   ├── not-found.tsx             404 screen
│   ├── (auth)/
│   │   ├── layout.tsx            GuestOnly
│   │   ├── _components/          AuthShell, AuthField, registration flow
│   │   ├── login/page.tsx        metadata + Suspense + content
│   │   └── register/
│   │       ├── page.tsx
│   │       └── otp/page.tsx
│   ├── (employee)/
│   │   ├── layout.tsx            RequireRole(employee) + EmployeeLayout
│   │   ├── absensi/
│   │   │   ├── page.tsx          clock in/out + personal history
│   │   │   ├── [attendanceId]/page.tsx  record detail (times + photos)
│   │   │   └── _components/      today card, history, clock/correction sheets
│   │   ├── leaves/               personal requests + status tabs
│   │   └── profile/              account profile form
│   ├── admin/
│   │   ├── layout.tsx            RequireRole(hr_admin) + AdminLayout
│   │   ├── page.tsx              Dashboard rollup + recent activity
│   │   ├── employees/
│   │   │   ├── page.tsx
│   │   │   └── _components/
│   │   ├── attendance/
│   │   │   ├── page.tsx
│   │   │   ├── [attendanceId]/page.tsx
│   │   │   └── _components/
│   │   ├── leaves/
│   │   │   ├── page.tsx
│   │   │   ├── [leaveId]/page.tsx
│   │   │   └── _components/      list, cards, detail + approve/reject
│   │   ├── settings/
│   │   │   ├── page.tsx
│   │   │   └── _components/      profil + operasional (jam kerja) tabs
│   │   └── profile/
│   │       ├── page.tsx
│   │       └── _components/      account profile form
│   │       └── _components/
│   └── 403/page.tsx
├── components/
│   ├── ui/                       generated shadcn primitives
│   ├── layout/                   employee and admin shells
│   └── shared/                   cross-feature compositions + auth guards
├── config/
│   └── environment.ts            NEXT_PUBLIC_* values
├── features/
│   ├── auth/{api,hooks,schemas,lib}  session, login, register, redirects
│   ├── employees/{api,hooks,schemas}
│   ├── attendance/{api,hooks,schemas,lib}
│   ├── leaves/{api,hooks,lib}
│   └── company/{api,hooks,schemas}
├── hooks/                        cross-feature hooks
├── lib/                          HTTP, errors, dates, path helpers, query client, env
├── mocks/                        in-browser API adapter (dev/demo)
└── types/                        shared domain contracts
```

### Component placement rule

A page-specific component lives next to its route in `app/<route>/_components` and is a Client Component when it needs hooks or browser APIs. Shared compositions used across multiple features live in `components/shared` (for example `DataTable`, `PageHeader`, `Brand`, `AttendancePhoto`). Data access and validation stay in `features/<name>`.

`page.tsx` files stay Server Components: they export `metadata` and compose the client content. This is why interactive screens are named `*-content.tsx` (for example `login-content.tsx`) and live in `_components`.

### Dependency direction

```text
app/<route>/page → app/<route>/_components → features → components/shared → components/ui
                                              ↘ lib → (no imports back upward)
app route layouts → components/shared/auth-guards, components/layout
mocks → feature validation helpers, lib, types
```

- `lib` never imports `features` or `app`, except `api-client` deliberately importing the mock adapter. That exception keeps the mock/real switch in one place.
- A page should not call `fetch` or know the API shape beyond feature hooks.
- A feature should not import another feature's runtime logic; importing another feature's query-key constants for cache invalidation is allowed (e.g. leaves → attendance daily summaries, company → auth me). Domain contracts live in `types/`.

## Data Flow

```text
Client Component (app/**/_components)
  → feature hook (TanStack Query)
    → feature API module
      → lib/api-client
        ├── mock mode → mocks/server → mocks/db (localStorage)
        └── real mode → fetch('/api/...', credentials: 'include')
          → API route handler
```

### Next.js boundaries

- `src/app/layout.tsx` is a Server Component. It reads the non-sensitive auth snapshot cookie and renders client providers from `providers/` and `features/auth/auth-provider.tsx`.
- `ThemeProvider` uses `next-themes` with `attribute="class"`, so the `.dark` class is applied before paint.
- `useSearchParams` is used by login, attendance list, attendance detail, leave list, leave detail, and `/403`. Each page wraps its content in `<Suspense>` so the hook has a stable fallback while URL parameters resolve.
- All navigation uses `next/link`, `useRouter`, `usePathname`, or `useParams` from `next/navigation`.
- `typedRoutes` is enabled in `next.config.ts`, so route literals are validated by TypeScript. App-specific helpers stay close to their feature: role/home redirects in `features/auth/lib/redirects.ts`, attendance detail URLs in `features/attendance/lib/detail-href.ts`, leave detail URLs in `features/leaves/lib/detail-href.ts`, and prefix validation in `lib/path.ts`.
- Registration is a two-step flow without router state: the challenge and non-secret draft are stored in `sessionStorage` and cleared after verification.

### Query keys

| Feature | Key |
|---|---|
| Auth | `['auth', 'me']` |
| Employees | `['employees', 'list', params]` |
| Attendance list | `['attendance', 'list', params]` |
| Attendance today | `['attendance', 'me', date]` |
| Attendance detail | `['attendance', 'detail', id]` |
| Leaves list | `['leaves', 'list', params]` |
| Leave detail | `['leaves', 'detail', id]` |

Mutations invalidate the narrowest useful key. Check-in also writes the created record into the today cache for an immediate receipt state.

### Error contract

The client expects:

```json
{
  "error": {
    "code": "ATTENDANCE_ALREADY_EXISTS",
    "message": "Anda sudah check-in hari ini…",
    "details": { "field": "employeeCode" }
  }
}
```

`lib/api-error.ts` maps statuses, exposes `details.field` for form errors, and ensures a network failure never shows a false success.

A `401` from a protected endpoint (anything except `/api/auth/*`) emits `absensi:unauthorized`. `AuthProvider` clears the query cache and sets the session to null, so the client guard returns the user to `/login` with a toast.

## Server State and Forms

- **TanStack Query** owns remote data, retries, and cache invalidation. No global state library is used. The provider creates one `QueryClient` per browser via `useState`.
- **React Hook Form** owns form state. Zod schemas are the single validation source:
  - `login.schema.ts`
  - `register.schema.ts`
  - `verify-email.schema.ts`
  - `employee.schema.ts`
  - `check-in.schema.ts`
- Auth forms wrap every field in `Controller` and render errors from `fieldState`, so controlled inputs (including the password visibility toggle) share one pattern.
- Registration: `POST /api/auth/register` returns a verification challenge; the challenge and non-secret draft are saved to `sessionStorage`; the router pushes `/register/otp`; `POST /api/auth/verify-email` completes the account and starts the session. `POST /api/auth/resend-verification` rotates the code. The OTP page uses shadcn `InputOTP` with separate digit slots.
- **Server field errors** are mapped to the matching field, keeping the dialog open with entered values.
- **Optimistic updates** are intentionally not used for attendance; the server timestamp and photo must be confirmed before showing the receipt.

## UI Composition

- `DataTable` is a typed TanStack Table v9 wrapper with server pagination and an optional `mobileRow` renderer. On screens below `md`, both HR tables become stacked cards.
- `PageHeader`, `EmptyState`, `ErrorState`, `StatCard`, `SearchInput`, `DatePicker`, and `ReadOnlyBadge` are shared.
- shadcn primitives remain in `components/ui`; page-specific business components live in `app/<route>/_components`.
- Auth uses a full-bleed split layout (no card): a navy→emerald story panel and a plain form column. The gradient and links use the product's navy/emerald tokens.
- Base typography for `h1`–`h6` and `p` lives in `@layer base` in `src/app/globals.css`. Components such as `AuthSubtitle`, `AuthFootnote`, `AuthField`, `AuthButton`, `AuthInput`, and the shadcn `InputOTP` add page-specific behavior instead of exporting reusable class strings.
- Auth controls are compact (44 px) and fully rounded; the owner section on `/register` gets extra space after the company address.
- `/register/otp` is a centered verification screen with shadcn `InputOTP` slots, demo-code hint, resend action, and a back-to-form action. It has its own URL so refresh/back are predictable.
- Every enabled button gets `cursor: pointer` from the base layer; disabled buttons keep their disabled treatment.
- Hugeicons is the single icon family. Lucide is not installed.
- Fonts are loaded with `next/font` (Inter for UI, IBM Plex Mono for IDs and timestamps) and exposed as CSS variables. The theme is class-based (`.dark`) with tokens in `src/app/globals.css`; `next-themes` applies the stored preference before React renders to prevent a flash.
- The table view uses `IBM Plex Mono` and `tabular-nums` for timestamps and IDs.
- Primary actions and inputs use larger targets (44 px primary actions, 40 px inputs); dense table controls stay compact.

## API Mode

`lib/env.ts` reads `NEXT_PUBLIC_API_MODE` and defaults to `mock` unless it is `real`.

- **Mock** implements the same endpoint names, response envelopes, role checks, duplicate workday (`409`), duplicate employee code/email (`409` with `details.field`), and photo validation. Registration stores a pending company/owner and OTP, then creates the company plus HR Admin only after `verify-email`; every employee/attendance query is scoped to the session user's company. Mock mode returns `demoCode` because it cannot send email. It re-encodes photos to a small JPEG data URL so the demo stays inside `localStorage` limits.
- **Real** uses `fetch` with `credentials: 'include'`. The backend owns HttpOnly cookies, Argon2id hashes, MySQL persistence, private object storage, and signed photo URLs.
- Mock mode is explicitly labelled “Mode demo” in the app shell.
- `NEXT_PUBLIC_*` variables are public by definition. Secrets belong in server-only environment variables once the API routes live in this app.

## Conventions for a New Feature

1. Add domain types to `src/types/models.ts` if they cross features.
2. Create `features/<name>/api` with endpoint functions and query keys.
3. Add Zod schemas in `features/<name>/schemas`.
4. Add TanStack Query hooks; invalidate only what changed.
5. Build page-specific components in `app/<route>/_components` with `"use client"` when they use hooks. Move a component to `components/shared` only when a second feature needs it.
6. Add `page.tsx` as a Server Component with `metadata`; compose the client content. Wrap content using `useSearchParams` in `<Suspense>`.
7. Put the route behind the right route-group layout guard.
8. Add loading, empty, error, and read-only states before considering the screen done.
9. Update this document and the README route table.

## Accessibility and Responsive Rules

- Page language is `id`; all user-facing copy is Bahasa Indonesia.
- Form inputs have labels; icon-only controls have `aria-label`.
- Status is text plus icon, never color alone.
- Tables have header cells; mobile cards preserve the same information hierarchy.
- Loading is announced through `aria-busy`/status where applicable.
- Every mutation shows pending, then success or error. Success is never shown before the API resolves.
- Dark and light themes use the same semantic tokens.

## Verification

```bash
npm run typecheck
npm run lint
npm run build
```

Manual acceptance path:

0. Open `/register`; complete the company form and submit. Confirm the URL changes to `/register/otp`, the shadcn OTP slots appear, and refreshing the OTP page keeps the flow (sessionStorage). Use the demo code shown in mock mode to verify, and confirm the dashboard opens with an empty employee list. Test resend, a wrong OTP, direct `/register/otp` access (redirects), and “Ubah data” (returns to the prefilled form).
1. Login as `budi@absensi.test`; submit a JPG/PNG; confirm receipt and WIB timestamp; retry the same day and confirm `409`.
2. Login as `hr@absensi.test`; create an employee; submit a duplicate code and confirm the field error; edit and deactivate.
3. Open attendance; filter by date; open detail; use back and confirm the selected date remains through `?from=`. Repeat from `/admin/leaves`: open a request, return, and confirm the status tab and page stay.
4. Open `/admin/employees` as an employee and confirm `/403`.
5. Run the employee and HR lists at 390 px and confirm cards, not tables.
