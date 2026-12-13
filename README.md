# Wehadir — Frontend

Frontend absensi karyawan WFH: karyawan melakukan check-in/check-out harian dengan foto bukti dan mengajukan cuti, izin, atau lupa absen; HR mengelola data karyawan, meninjau absensi read-only, dan memutuskan pengajuan. Pemilik perusahaan mendaftar perusahaan, verifikasi email, lalu masuk sebagai HR Admin.

Dibangun dengan **Next.js 16 (App Router)**, React 19, Tailwind CSS 4 + shadcn/ui, TanStack Query 5, TanStack Table 9, dan React Hook Form + Zod.

| Lingkungan | URL |
|---|---|
| Frontend (produksi) | https://wehadir-app.fransbudi.my.id |
| API / gateway (produksi) | https://wehadir.fransbudi.my.id |

## Menjalankan

```bash
npm install
npm run dev        # http://localhost:3000
```

Build produksi:

```bash
npm run build
npm run start
```

## Integrasi API

Aplikasi ini **real-API only** — tidak ada mode mock. Semua request `/api/*` diteruskan server-side oleh rewrite `next.config.ts` ke gateway Wehadir: browser hanya berbicara ke origin frontend sendiri, cookie sesi `HttpOnly` tetap same-origin, dan tidak butuh CORS.

```bash
cp .env.example .env.local
```

| Variabel | Nilai | Arti |
|---|---|---|
| `API_PROXY_TARGET` | `http://localhost:3001` (default) | Gateway backend lokal |
| `API_PROXY_TARGET` | `https://wehadir.fransbudi.my.id` | Gateway produksi di VPS |
| `NEXT_PUBLIC_API_BASE_URL` | **kosong** (default) | Jangan diisi kecuali API benar-benar di origin terpisah — request jadi cross-origin dan diblokir browser karena gateway belum memasang CORS |

Sesi berjalan via cookie `HttpOnly` yang dibuat backend saat login dan dikirim otomatis (`credentials: "include"`); frontend tidak pernah menyimpan token. Cookie, validasi peran, dan URL foto bertanda tangan adalah tanggung jawab backend.

### Kontrak API

| Method | Endpoint | Akses | Catatan |
|---|---|---|---|
| `POST` | `/api/auth/login` | Publik | Email + password → sesi |
| `POST` | `/api/auth/register` | Publik | Daftar perusahaan + akun pemilik → tantangan verifikasi email |
| `POST` | `/api/auth/verify-email` | Publik | OTP 4 digit → buat perusahaan + HR Admin, lalu sesi |
| `POST` | `/api/auth/resend-verification` | Publik | Kirim ulang kode OTP |
| `POST` | `/api/auth/logout` | Sesi aktif | |
| `GET` | `/api/auth/me` | Sesi aktif | Validasi/refresh sesi saat hydrate |
| `PATCH` | `/api/auth/profile` | Sesi aktif | Ubah nama akun |
| `GET` | `/api/employees` | HR | Daftar + pencarian/filter/paginasi (`page`, `pageSize`) |
| `POST` | `/api/employees` | HR | Buat karyawan (+ akun login) |
| `PATCH` | `/api/employees/:id` | HR | Perbarui data, termasuk status aktif/nonaktif |
| `DELETE` | `/api/employees/:id` | HR | Hapus permanen (akun login + riwayat terkait) |
| `POST` | `/api/attendance/check-in` | Karyawan | Multipart `photo` (+ `note`); 409 untuk check-in ganda |
| `POST` | `/api/attendance/check-out` | Karyawan | Multipart `photo` (+ `note`) |
| `GET` | `/api/attendance/me?date=` | Karyawan | Record sendiri untuk satu tanggal kerja |
| `GET` | `/api/attendance/history` | Karyawan | Riwayat sendiri, tanggal kerja terbaru dulu |
| `GET` | `/api/attendance` | HR | Daftar absensi harian (`date`, `page`, `pageSize`) |
| `GET` | `/api/attendance/:id` | HR / pemilik | Detail satu record |
| `GET` | `/api/attendance/:id/photo-url` | HR / pemilik | Signed URL foto |
| `GET` | `/api/attendance/daily-summary?date=` | HR | Rekap hadir/terlambat/belum hadir/cuti satu hari |
| `GET` | `/api/attendance/corrections` | HR | Antrean "lupa absen" (`status`, `page`, `pageSize`) |
| `GET` | `/api/attendance/corrections/me` | Karyawan | Pengajuan lupa absen sendiri |
| `PATCH` | `/api/attendance/corrections/:id` | HR | Setujui/tolak koreksi jam (`approved`/`rejected`) |
| `GET` | `/api/leaves` | HR | Daftar cuti & izin + ringkasan status (`status`, `page`, `pageSize`) |
| `POST` | `/api/leaves` | Karyawan | Ajukan cuti/izin/sakit — harian (`startDate`/`endDate`) atau per jam (`startTime`/`endTime`) + lampiran |
| `GET` | `/api/leaves/:id` | HR / pemilik | Detail satu pengajuan |
| `PATCH` | `/api/leaves/:id` | HR | Setujui/tolak pengajuan menunggu (`approved`/`rejected`) |
| `GET` | `/api/company` | Semua pengguna | Profil + jam kerja & toleransi keterlambatan |
| `PATCH` | `/api/company` | HR | Ubah profil, jam kerja & toleransi |

Konvensi respons: pesan error berbahasa Indonesia siap dirender ke UI dengan struktur `status`, `code`, `message`, dan `details.field` untuk error per-field (`src/lib/api-error.ts`); paginasi `page` + `pageSize` mengembalikan `{ items, … }`; file upload `multipart/form-data`; semua tanggal kerja diinterpretasi di `Asia/Jakarta`.

## Akun demo

| Peran | Email | Password |
|---|---|---|
| Karyawan | `budi@absensi.test` | `password123` |
| Karyawan | `rina@absensi.test` | `password123` |
| HR Admin | `hr@absensi.test` | `password123` |

`agus@absensi.test` sengaja nonaktif untuk menguji penolakan login. Akun seed ini hanya ada di **backend lokal** — di produksi daftarkan perusahaan sendiri lewat alur `/register`.

## User Flow

Satu gateway API, tiga peran. Peta alur lengkap:

```mermaid
flowchart LR
    subgraph PUB["🔑 Publik"]
        direction TB
        A1(["Daftar perusahaan<br/>+ akun pemilik"]) --> A2(["Verifikasi OTP<br/>email"]) --> A3(["Login"])
    end

    subgraph EMP["👷 Karyawan"]
        direction TB
        B1(["Check-in<br/>+ foto bukti"]) --> B2(["Check-out<br/>+ foto bukti"]) --> B3(["Riwayat &amp; detail absensi"])
        B4(["Ajukan lupa absen"])
        B5(["Ajukan cuti / izin / sakit"])
    end

    subgraph HRR["🛡️ HR Admin"]
        direction TB
        C1(["Kelola karyawan"]) --> C2(["Tinjau absensi harian<br/>+ rekap ringkasan"]) --> C3(["Putuskan pengajuan"])
    end

    A3 -- "redirect peran" --> B1
    A3 -- "redirect peran" --> C1
    B4 -- antrean --> C3
    B5 -- antrean --> C3
    C3 -. "status &amp; rekap terbarui" .-> B3

    classDef publik fill:#334155,stroke:#1e293b,color:#ffffff
    classDef karyawan fill:#14B87A,stroke:#0d8c5c,color:#ffffff
    classDef pengajuan fill:#ffffff,stroke:#14B87A,color:#0d8c5c
    classDef hr fill:#19335A,stroke:#0f2547,color:#ffffff
    class A1,A2,A3 publik
    class B1,B2,B3 karyawan
    class B4,B5 pengajuan
    class C1,C2,C3 hr
```

Warna: slate = akses publik · emerald = karyawan · navy = HR. Node ber-outline emerald adalah pengajuan opsional yang masuk ke antrean keputusan HR.

Alur keputusan dua arah — cuti/izin dan lupa absen menempuh pipeline yang sama:

```mermaid
sequenceDiagram
    autonumber
    actor K as 👷 Karyawan
    participant FE as 💻 Frontend
    participant BE as ⚙️ Gateway → Backend
    actor H as 🛡️ HR Admin

    K->>FE: Isi form pengajuan<br/>(jenis, tanggal/jam, alasan, lampiran)
    FE->>BE: POST /api/leaves
    BE-->>FE: 201 — status "Menunggu"
    FE-->>K: Badge "Menunggu" + link Detail

    H->>FE: Buka detail pengajuan
    FE->>BE: GET /api/leaves/:id
    FE-->>H: Kartu detail + aksi Setujui / Tolak

    H->>FE: Setujui atau Tolak
    FE->>BE: PATCH /api/leaves/:id
    BE-->>FE: 200 — "Disetujui" / "Ditolak"
    FE-->>K: Status berubah + waktu keputusan

    Note over K,BE: Alur "lupa absen" identik<br/>via /api/attendance/corrections
```

## Struktur folder

```text
providers/                      # TanStack Query + next-themes provider
src/
├── app/                        # route groups (auth) / (employee) / admin
│   ├── <route>/page.tsx        #   Server Component: metadata + menyusun content
│   └── <route>/_components/    #   komponen "use client" milik satu halaman
├── components/
│   ├── ui/                     # primitive shadcn/ui tanpa logika bisnis
│   ├── layout/                 # AdminLayout, EmployeeLayout, header, sidebar
│   └── shared/                 # komponen lintas fitur (DataTable, guard, badge, …)
├── features/                   # auth, employees, attendance, leaves, company
│   └── <fitur>/{api,hooks,schema,lib}  # api + query key + hook + schema + lib per fitur
├── config/                     # environment
├── hooks/                      # debounce, mobile, clock
├── lib/                        # api-client, api-error, date, path, query-client, env, utils
└── types/                      # models.ts — kontrak domain bersama
```

## Konvensi

- **Guard per route group**: `GuestOnly` untuk `(auth)`, `RequireRole` untuk `(employee)` dan `admin`. Belum login → `/login?from=…`, salah peran → `/403?from=…`; filter dan `from` disimpan di query string agar refresh dan tombol kembali mempertahankan konteks.
- **Feature** memiliki api, query key, hook, dan schema domain. `lib` tidak boleh mengimpor dari `features` atau `app`; `components/ui` hanya berisi primitive.
- **Semua HTTP lewat `lib/api-client.ts`** — base URL, cookie `credentials: "include"`, dan error `ApiError` (status, code, `details.field`) konsisten. `401` memicu event global: cache dibersihkan dan pengguna dikembalikan ke login.
- **Navigasi** memakai `next/link` dan `next/navigation`; `typedRoutes` aktif sehingga path literal divalidasi TypeScript. Helper navigasi per fitur disimpan di `features/*/lib`, bukan tabel path global.
- **Refresh terautentikasi tanpa full-page loader**: snapshot user terakhir ditulis ke cookie `absensi-wfh-auth-snapshot` sebagai hint render awal; `/api/auth/me` tetap memvalidasi ulang (cookie ini bukan pengganti sesi).
- **Desain**: layout auth split navy→emerald, token warna di `src/app/globals.css` (primary `#19335A`, emerald `#14B87A`), tabel berubah jadi kartu bertumpuk di bawah `md`.

## Scripts

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Next.js dev server (Turbopack) |
| `npm run build` | Build produksi Next.js |
| `npm run start` | Menjalankan hasil build |
| `npm run lint` | ESLint (`eslint-config-next`) |
| `npm run typecheck` | Generate route types + TypeScript (`next typegen && tsc --noEmit`) |

<!-- redeploy test: Coolify webhook trigger - $(date +) -->
