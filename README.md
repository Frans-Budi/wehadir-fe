# Wehadir — Frontend

Frontend demo untuk absensi karyawan WFH: karyawan mengirim satu check-in harian dengan foto, HR mengelola data karyawan dan meninjau absensi tanpa bisa mengubahnya. Pemilik perusahaan dapat mendaftarkan perusahaan, memverifikasi email, lalu masuk sebagai HR Admin.

Aplikasi ini memakai **Next.js 16 App Router**. Dokumen produk ada di [`docs/prd/`](./docs/prd/README.md). Keputusan struktur frontend ada di [`docs/frontend-architecture.md`](./docs/frontend-architecture.md).

## Stack

| Area | Pilihan |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) |
| UI | React 19, Tailwind CSS 4, shadcn/ui (Rhea + Radix), Hugeicons |
| Routing | App Router, route group `(auth)` / `(employee)`, client auth guard |
| Server state | TanStack Query 5 |
| Table | TanStack Table 9 (server pagination, mobile card renderer) |
| Form | React Hook Form + Zod |
| Feedback | Sonner |
| Tema | `next-themes` (light/dark/system) |
| Font | `next/font` — Inter dan IBM Plex Mono |
| Tanggal | `Intl` untuk zona `Asia/Jakarta`, `date-fns` untuk locale kalender Indonesia |
| Class merge | `cn` (engine resmi shadcn, pengganti clsx + tailwind-merge) |

## Menjalankan

```bash
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

Build produksi:

```bash
npm run build
npm run start
```

## Akun demo

| Peran | Email | Password |
|---|---|---|
| Karyawan | `budi@absensi.test` | `password123` |
| Karyawan | `rina@absensi.test` | `password123` |
| HR Admin | `hr@absensi.test` | `password123` |

`agus@absensi.test` sengaja nonaktif untuk menguji penolakan login.

## Mode data

Default proyek berjalan dengan **mode mock**: API yang sama dengan kontrak backend disimulasikan di browser, termasuk foto check-in yang diperkecil ke data URL. Data disimpan di `localStorage`, jadi tetap ada setelah reload.

```bash
cp .env.example .env.local
```

| Variabel | Nilai | Arti |
|---|---|---|
| `NEXT_PUBLIC_API_MODE` | `mock` (default) | Tidak memanggil jaringan; data sintetis di browser |
| `NEXT_PUBLIC_API_MODE` | `real` | Memanggil route handler API |
| `NEXT_PUBLIC_API_BASE_URL` | kosong | Same-origin, cookie sesi `HttpOnly` ikut terkirim |
| `NEXT_PUBLIC_API_BASE_URL` | `https://api…` | Hanya bila API berada di origin terpisah |

Nilai `NEXT_PUBLIC_*` dibaca oleh browser, jadi jangan menaruh secret di sana.

Kontrak API yang diharapkan (diimplementasikan backend Wehadir, diteruskan lewat proxy `/api/*`):

| Method | Endpoint | Akses |
|---|---|---|
| `POST` | `/api/auth/login` | Publik |
| `POST` | `/api/auth/register` | Publik — mengembalikan tantangan verifikasi email |
| `POST` | `/api/auth/verify-email` | Publik — membuat perusahaan + HR Admin, lalu sesi |
| `POST` | `/api/auth/resend-verification` | Publik — mengirim ulang kode OTP |
| `POST` | `/api/auth/logout` | Sesi aktif |
| `GET` | `/api/auth/me` | Sesi aktif |
| `GET` | `/api/employees` | HR |
| `POST` | `/api/employees` | HR |
| `PATCH` | `/api/employees/:id` | HR |
| `DELETE` | `/api/employees/:id` | HR — hapus permanen (akun login + riwayat terkait) |
| `POST` | `/api/attendance/check-in` | Karyawan (multipart `photo`) |
| `GET` | `/api/attendance/me?date=` | Karyawan |
| `GET` | `/api/attendance` | HR — daftar absensi harian |
| `GET` | `/api/attendance/:id` | HR atau pemilik |
| `GET` | `/api/attendance/:id/photo-url` | HR atau pemilik |
| `GET` | `/api/attendance/daily-summary?date=` | HR — rekap hadir/terlambat/belum hadir/cuti satu hari |
| `GET` | `/api/leaves` | HR — daftar cuti & izin + ringkasan status |
| `POST` | `/api/leaves` | Karyawan — ajukan cuti/izin/sakit (harian atau per jam + lampiran) |
| `GET` | `/api/leaves/:id` | HR atau pemilik — detail satu pengajuan |
| `PATCH` | `/api/leaves/:id` | HR — setujui/tolak pengajuan menunggu |
| `GET` | `/api/company` | Semua pengguna — profil + jam kerja perusahaan |
| `PATCH` | `/api/company` | HR — ubah profil, jam kerja & toleransi keterlambatan |
| `PATCH` | `/api/auth/profile` | Sesi aktif — ubah nama akun |

Cookie sesi, validasi peran, dan URL foto bertanda tangan tetap menjadi tanggung jawab backend. Mock hanya meniru bentuk respons dan error.

## Route map

| Route | Peran | Layar | Guard |
|---|---|---|---|
| `/` | Semua | Redirect ke home sesuai peran | `HomeRedirect` |
| `/login` | Publik | Login email/password | `GuestOnly` |
| `/register` | Publik | Daftar perusahaan + akun pemilik | `GuestOnly` |
| `/register/otp` | Publik | Verifikasi 4 digit kode email | `GuestOnly` |
| `/check-in` | Karyawan | Status hari ini + form check-in | `RequireRole("employee")` |
| `/absensi` | Karyawan | Clock in/out + riwayat absensi pribadi | `RequireRole("employee")` |
| `/absensi/:attendanceId` | Karyawan | Detail jam masuk/keluar + bukti foto milik sendiri | Karyawan (pemilik) |
| `/admin/dashboard` | HR | Dashboard ringkasan + aktivitas absensi terbaru | `RequireRole("hr_admin")` |
| `/admin/employees` | HR | Daftar karyawan, tambah via Sheet | HR |
| `/admin/employees/:employeeId` | HR | Detail karyawan: form update + hapus permanen (slug = ID unik) | HR |
| `/admin/attendance` | HR | Absensi harian per tanggal (masuk/keluar) | HR |
| `/admin/attendance/:attendanceId` | HR | Detail foto dan metadata | HR + hanya baca |
| `/admin/leaves` | HR | Cuti & izin, filter status, setujui/tolak | HR |
| `/admin/leaves/:leaveId` | HR | Detail pengajuan + keputusan Setujui/Tolak | HR |
| `/admin/corrections` | HR | Antrean "Lupa Absen", filter status, setujui/tolak | HR |
| `/admin/settings` | HR | Pengaturan perusahaan (nama + alamat) | HR |
| `/admin/profile` | HR | Profil akun (nama; email read-only) | HR |
| `/403` | Semua | Akses ditolak | — |
| `*` | Semua | Halaman tidak ditemukan | — |

Perilaku guard:

- Belum login ke route terproteksi → `/login?from=…`.
- Karyawan membuka route HR → `/403?from=…`.
- HR membuka `/check-in` → `/403?from=…`.
- Filter absensi dan `from` detail disimpan di query string, sehingga refresh dan tombol kembali mempertahankan konteks.

### Route yang sengaja ditunda

`/history` (riwayat pribadi karyawan), `/profile` (profil karyawan), `/admin/reports`, check-out, dan export berada di luar scope demo. Catatan: dashboard "Terlambat" memakai aturan demo check-in setelah `09.00 WIB` (`features/attendance/lib/status.ts`) karena kebijakan jam kerja masih pertanyaan terbuka di PRD (O3). Tambahkan fitur baru hanya setelah kebijakan operasionalnya jelas.

## Struktur folder

```text
providers/
├── query-client.tsx               # TanStack Query provider ("use client")
└── theme-provider.tsx             # next-themes provider
src/
├── app/
│   ├── layout.tsx                 # font, provider, Toaster, metadata
│   ├── globals.css                # Tailwind v4 + token tema
│   ├── page.tsx                   # HomeRedirect
│   ├── error.tsx / not-found.tsx
│   ├── (auth)/
│   │   ├── layout.tsx             # GuestOnly
│   │   ├── _components/           # AuthShell, AuthField, registration flow
│   │   ├── login/page.tsx
│   │   └── register/{page.tsx,otp/page.tsx}
│   ├── (employee)/
│   │   ├── layout.tsx             # RequireRole("employee") + EmployeeLayout
│   │   └── check-in/
│   │       ├── page.tsx           # metadata + content
│   │       └── _components/       # CheckInContent, PhotoUploader, receipt
│   ├── admin/
│   │   ├── layout.tsx             # RequireRole("hr_admin") + AdminLayout
│   │   ├── page.tsx               # Redirect alias ke /admin/dashboard
│   │   ├── dashboard/             # page.tsx + _components (Dashboard)
│   │   ├── employees/             # page.tsx + _components + [employeeId]
│   │   ├── attendance/            # page.tsx, [attendanceId], _components
│   │   ├── leaves/                # page.tsx + _components (Cuti & Izin)
│   │   ├── settings/              # page.tsx + _components (perusahaan)
│   │   └── profile/               # page.tsx + _components (akun)
│   └── 403/page.tsx
├── components/
│   ├── ui/                        # primitive shadcn/ui
│   ├── layout/                    # AdminLayout, EmployeeLayout, header, sidebar
│   └── shared/                    # DataTable, guards, PageHeader, brand, dll.
├── config/environment.ts          # NEXT_PUBLIC_* environment
├── features/
│   ├── auth/                      # api, context, provider, hook, schema, redirect helper
│   ├── employees/                 # api, hook, schema
│   ├── attendance/                # api, hook, schema, lib foto + href detail + aturan harian
│   ├── leaves/                    # api, hook, lib label cuti/izin
│   └── company/                   # api, hook, schema pengaturan perusahaan
├── hooks/                         # hook lintas fitur (debounce, mobile)
├── lib/
│   ├── api-client.ts              # fetch wrapper + switch mock/real
│   ├── api-error.ts               # ApiError + pesan status
│   ├── date.ts                    # util Asia/Jakarta, greeting, workday
│   ├── path.ts                    # isWithinPath untuk validasi redirect
│   ├── query-client.ts            # default retry/staleTime
│   ├── env.ts                     # mode API
│   └── utils.ts                   # cn, initials, file size
├── mocks/                         # adapter API in-browser (db + handlers)
└── types/models.ts                # kontrak domain bersama
```

Aturan singkat:

- **Page** (`page.tsx`) adalah Server Component: hanya metadata dan menyusun content. Komponen yang memakai hook/browser API berada di `_components` dengan `"use client"`.
- **Route layout** memasang guard per kelompok route: `GuestOnly` untuk `(auth)`, `RequireRole` untuk `(employee)` dan `admin`.
- **Feature** memiliki API, query key, hook, dan schema domain. Komponen UI yang hanya dipakai satu halaman disimpan di `app/<route>/_components`; `components/shared` hanya untuk komponen lintas fitur.
- **`components/ui`** adalah primitive tanpa logika bisnis; ubah hanya bila perlu.
- **`lib`** tidak boleh mengimpor dari `features` atau `app`.
- Semua panggilan HTTP lewat `lib/api-client.ts`, sehingga mode mock/real dan penanganan error konsisten.
- Navigasi memakai `next/link`, `useRouter`/`usePathname`/`useSearchParams` dari `next/navigation`. `useSearchParams` selalu dibungkus `Suspense` di page terkait.
- `typedRoutes` aktif di `next.config.ts`, jadi path literal divalidasi TypeScript. Helper navigasi spesifik fitur disimpan di `features/*/lib`; tidak ada tabel path global yang menduplikasi file-system routing.

## Perilaku UI yang sudah diterapkan

- Login dan register memakai layout split tanpa card: panel cerita navy→emerald di kiri, form polos di kanan, serta gradient tombol mengikuti primary navy.
- Tipografi dasar (`h1`–`h6`, `p`) memakai style global di `src/app/globals.css`; varian khusus halaman hanya menambah seperlunya. Kontrol form dibuat compact dan full rounded.
- Setiap field login/register dibungkus `Controller`; validasi Zod dan error ditampilkan dari `fieldState`, termasuk konfirmasi password dan error email duplikat dari API.
- Register dua langkah: form perusahaan/pemilik → halaman `/register/otp` dengan kotak OTP shadcn (`InputOTP`) → dashboard. Tantangan verifikasi dan draft non-rahasia disimpan di `sessionStorage`, sehingga refresh halaman OTP tidak kehilangan konteks. Mode mock menampilkan kode demo karena tidak mengirim email sungguhan.
- Login dengan React Hook Form + Zod, quick-fill akun demo, tampil/sembunyikan password.
- Identitas visual memakai logo dari `public/logo.svg` (mark inline `BrandMark`) dengan favicon navy/emerald; token warna ada di `src/app/globals.css` — primary navy `#19335A`, secondary emerald `#14B87A`.
- Check-in: validasi JPG/PNG maksimal 5 MB, drag-and-drop, pratinjau, progress state, error 409 untuk check-in ganda, dan receipt dengan waktu server WIB.
- Riwayat absensi karyawan: tanggal, jam masuk/keluar, dan tautan "Detail ›" ke halaman `/absensi/:attendanceId` (jam, foto bukti, keterangan) yang lebarnya penuh di mobile dan dibatasi 65% di desktop.
- HR karyawan: pencarian debounce, filter status, pagination server, Sheet tambah karyawan dengan error field dari API, status aktif/nonaktif di form detail, dan hapus permanen dengan konfirmasi.
- HR absensi: tampilan harian per tanggal di URL, rekap Hadir/Terlambat/Belum Hadir/Perlu Approval, dan daftar masuk/keluar dengan tautan detail read-only. Tombol kembali memakai parameter `?from=` yang divalidasi.
- Dashboard HR: kartu ringkasan harian (Karyawan Aktif, Hadir, Terlambat, Sedang Cuti) yang dapat diklik menuju halamannya, plus kartu "Aktivitas Absensi Terbaru".
- Cuti & Izin: filter tab status (Menunggu/Disetujui/Ditolak/Semua) dengan hitungan, kartu pengajuan, halaman detail terpisah (`/admin/leaves/:leaveId`), dan keputusan Setujui/Tolak untuk pengajuan menunggu. Tombol kembali memakai parameter `?from=` yang divalidasi.
- Form pengajuan karyawan: Jenis Cuti (Sakit/Izin/Cuti), Tipe Cuti (Hari/Jam), tanggal atau rentang jam, alasan, dan dokumen pendukung berupa gambar. Lampiran disimpan sebagai data URL terkompresi di mock; backend nyata harus memakai object storage + signed URL.
- Pengaturan perusahaan: ubah nama (wajib) dan alamat; perubahan nama langsung memperbarui sidebar dan header. Profil akun: ubah nama; email read-only pada demo.
- Sesi kedaluwarsa: `401` dari endpoint terproteksi memicu event global; `AuthProvider` membersihkan cache dan guard mengembalikan pengguna ke login.
- Refresh halaman terautentikasi tidak menampilkan full-page loader: `AuthProvider` menulis snapshot user terakhir (atau `anonymous`) ke cookie `absensi-wfh-auth-snapshot`; root layout dan halaman auth memakainya sebagai hint render awal, lalu `/api/auth/me` tetap memvalidasi ulang. Cookie ini bukan pengganti sesi. Konsekuensinya route dirender on-demand, bukan static prerender.
- Toggle tema terang/gelap/gunakan sistem lewat `next-themes`; preferensi disimpan dan diterapkan sebelum React render untuk menghindari flash.
- Semua tombol aktif memakai `cursor: pointer`; tombol disabled tetap tidak dapat di-hover.
- Tabel berubah menjadi kartu bertumpuk di bawah `md`; input 40 px, aksi utama 44 px, kontrol tabel padat tetap ringkas; label form, focus ring, dan teks status tidak hanya mengandalkan warna.

## Scripts

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Next.js dev server (Turbopack) |
| `npm run build` | Build produksi Next.js |
| `npm run start` | Menjalankan hasil build |
| `npm run lint` | ESLint (`eslint-config-next`) |
| `npm run typecheck` | Generate route types + TypeScript (`next typegen && tsc --noEmit`) |

## Catatan migrasi dari Vite

- Struktur mengikuti referensi `fina-app`: `src/app` App Router, komponen halaman di `_components`, provider di `providers/`, environment di `src/config/`.
- React Router diganti `next/link` dan `next/navigation`; guard tetap di sisi klien karena sesi demo disimpan di browser.
- Provider tema kustom Vite diganti `next-themes`; fontsource diganti `next/font`.
- Lokasi data auth/absensi tidak berubah: mode mock tetap berjalan penuh di browser, sehingga API backend bisa belum tersedia.
