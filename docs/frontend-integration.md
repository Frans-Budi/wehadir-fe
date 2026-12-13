# Integrasi Frontend ↔ Backend (Wehadir)

Panduan untuk Tim Frontend: cara menghubungkan aplikasi ini ke backend Wehadir yang sebenarnya (mode `real`), menjalankannya, menguji alur end-to-end, dan mengatasi masalah umum.

> Baca sekali saja jika ingin cepat: **[Langkah 1–4 di bagian "Cara integrasi"](#3-cara-integrasi-langkah-demi-langkah)** — cukup 5 menit.

---

## 1. Gambaran besar

Backend berjalan sebagai **4 service dalam satu monorepo**, tapi frontend **hanya perlu tahu satu pintu**: `api-gateway`.

```text
┌──────────────────────────────┐         ┌──────────────────────────────┐
│  Frontend (repo ini) :3000   │  HTTP   │  api-gateway :3001           │
│  mode mock | mode real       │ ──────► │  satu pintu /api/*           │
│  cookie HttpOnly ikut        │         └──────────┬───────────────────┘
│  terkirim normal             │                    │ introspeksi sesi (cache 30s)
└──────────────────────────────┘       ┌────────────┼────────────┐
                                       ▼            ▼            ▼
                              auth-service   hr-service   attendance-service
                                  :4001        :4002          :4003
```

Yang penting dipahami:

| Hal | Penjelasan |
|---|---|
| **Satu origin API** | Semua request `/api/*` dari frontend ditujukan ke gateway — baik lokal (`http://localhost:3001`) maupun VPS (`https://wehadir.fransbudi.my.id`). Service `:4001–:4003` tidak pernah diakses langsung dari browser. |
| **Sesi via cookie HttpOnly** | Cookie dibuat saat login, browser otomatis menyimpannya; frontend **tidak pernah** menyimpan/membaca token. `credentials: "include"` yang sudah ada di `src/lib/api-client.ts` sudah benar. |
| **Mock tetap ada** | Mode `mock` tidak tersentuh perubahan ini. Kapan pun bisa kembali ke mock tanpa backend. |
| **Error berbahasa Indonesia** | Pesan `error.message` dari API dirancang untuk dirender langsung ke UI — tidak perlu diterjemahkan lagi. |

---

## 2. Pilih sumber API: VPS (siap pakai) atau lokal

Ada dua sumber API yang bisa dipakai frontend. **Mulai dari VPS** — tidak perlu menyalakan apa pun; lokal hanya bila perlu mengubah kode backend.

### Opsi A — API yang sudah di-deploy di VPS (disarankan untuk mulai)

```text
Base URL: https://wehadir.fransbudi.my.id
```

Sudah berjalan di belakang Cloudflare, semua service sehat:

```bash
curl https://wehadir.fransbudi.my.id/api/health
# {"status":"ok","services":{"auth":true,"hr":true,"attendance":true}, ...}
```

**Catatan penting soal akun di VPS:** database di VPS tidak berisi akun seed demo yang sama seperti lokal — login `hr@absensi.test` / `password123` masih mengembalikan 401 `INVALID_CREDENTIALS` saat pengecekan terakhir. Untuk mencoba API ini, daftarkan perusahaan + akun sendiri lewat alur `/register` (US1), atau koordinasikan dengan pemilik VPS untuk men-seed akun demo. Lihat bagian [5](#5-alur-uji-end-to-end-yang-disarankan) untuk alur register.

### Opsi B — backend lokal (untuk development backend)

Backend berada di repo terpisah: `../absensi-wfh-backend`. Jalankan sekali untuk setup:

```bash
# di repo backend
docker compose up -d          # MySQL 8.4 di localhost:3306
npm install

cd packages/db
npm run db:migrate            # skema + tabel
npm run db:seed               # data demo (akun di bawah)
cd ../..

# 4 terminal (atau 4 tab) di root repo backend
npm run dev:gateway           # :3001  ← SATU-SATUNYA yang diakses frontend
npm run dev:auth              # :4001
npm run dev:hr                # :4002
npm run dev:attendance        # :4003
```

Cek semua service hidup:

```bash
curl http://localhost:3001/api/health
# { "status": "ok", "services": { "auth": true, "hr": true, "attendance": true }, ... }
```

**Akun demo hasil seed** (password semua: `password123`):

| Peran | Email | Catatan |
|---|---|---|
| HR Admin | `hr@absensi.test` | untuk halaman `/admin/*` |
| Karyawan | `budi@absensi.test` | untuk `/absensi`, clock in/out |
| Karyawan | `rina@absensi.test` | karyawan kedua |
| Karyawan nonaktif | `agus@absensi.test` | untuk menguji penolakan login (403 `ACCOUNT_INACTIVE`) |

> Re-seed kapan pun (`npm run db:seed` di `packages/db`) akan mengembalikan data demo ke kondisi awal.

---

## 3. Cara integrasi (langkah demi langkah)

### Langkah 1 — Buat `.env.local` di repo ini

```bash
cp .env.example .env.local
```

Lalu isi (contoh memakai API VPS — Opsi A):

```dotenv
NEXT_PUBLIC_API_MODE=real

# Kosong: URL API diatur lewat API_PROXY_TARGET di Langkah 2.
NEXT_PUBLIC_API_BASE_URL=

# API VPS — pakai ini untuk menguji API sungguhan tanpa menjalankan backend lokal
API_PROXY_TARGET=https://wehadir.fransbudi.my.id

# API lokal — ganti dengan ini bila memakai Opsi B
# API_PROXY_TARGET=http://localhost:3001
```

`NEXT_PUBLIC_API_BASE_URL` **dibiarkan kosong** — alasan di Langkah 2.

### Langkah 2 — Tambah rewrite `/api/*` → API di `next.config.ts`

Frontend (`:3000`) dan API berada di origin berbeda. **Jangan** mengisi `NEXT_PUBLIC_API_BASE_URL` dengan `https://wehadir.fransbudi.my.id`: request jadi cross-origin, dan browser akan memblokirnya — gateway belum memasang header CORS (sudah diverifikasi: preflight `OPTIONS` dijawab 204 tanpa `Access-Control-Allow-Origin`). Solusi yang direkomendasikan — dan keputusan arsitektur resmi (backend `docs/architecture.md` D8) — adalah **proxy same-origin**: Next.js meneruskan `/api/*` ke API, sehingga cookie tetap same-origin dan tidak butuh CORS sama sekali. Jalur ini juga sudah diverifikasi lolos pengecekan `Origin` di auth-service (Better Auth `trustedOrigins`) saat request dibungkus proxy.

Tambahkan ke `next.config.ts`:

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  typedRoutes: true,
  allowedDevOrigins: ["192.168.1.8"],

  // Proxy /api/* ke API Wehadir (VPS atau lokal) — cookie tetap
  // same-origin, tanpa CORS.
  async rewrites() {
    // kosong = pakai default http://localhost:3001 (backend lokal)
    const target = process.env.API_PROXY_TARGET ?? "http://localhost:3001";
    return [
      {
        source: "/api/:path*",
        destination: `${target}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
```

Catatan penting:

- `API_PROXY_TARGET` adalah variabel **server-side** (tidak diawali `NEXT_PUBLIC_`) — tidak terbaca browser, aman disimpan di `.env.local`.
- `credentials: "include"` di `src/lib/api-client.ts` **tidak perlu diubah** — pada request same-origin cookie terkirim apa adanya.
- URL foto Cloudinary yang dikembalikan API (bukti foto absensi) diakses **langsung dari domain Cloudinary**, bukan lewat proxy ini — sudah ditangani backend lewat endpoint `photo-url`.

### Langkah 3 — Jalankan frontend

```bash
npm run dev    # di repo ini — cukup satu terminal
```

Bila memakai **Opsi B (backend lokal)**, pastikan dulu 4 service backend hidup (bagian 2, Opsi B) sebelum membuka halaman login.

### Langkah 4 — Uji cepat

Bila memakai **Opsi A (VPS)** — buat akun sendiri lewat alur register (akun seed demo belum ada di VPS):

1. Buka `http://localhost:3000/register`, daftarkan perusahaan + akun pemilik.
2. Verifikasi OTP 4 digit — kode dikirim via email; di dev lokal bisa diambil dengan `npx tsx apps/auth-service/scripts/otp-dev.ts <email>` (hanya untuk backend lokal; untuk VPS baca email yang terkirim).
3. Setelah verifikasi, otomatis masuk sebagai HR Admin → `/admin/dashboard` dengan data nyata.
4. Tambah karyawan di `/admin/employees`, lalu coba login karyawan tersebut di `/login`.

Bila memakai **Opsi B (lokal)** — akun seed sudah tersedia:

1. Buka `http://localhost:3000/login`, login `hr@absensi.test` / `password123`.
2. Harus masuk `/admin/dashboard` dengan data nyata dari database (bukan data mock di localStorage).
3. Logout, login sebagai `budi@absensi.test` → halaman karyawan `/absensi` tersedia.
4. Coba **Clock in** dengan memilih foto JPG/PNG (≤5 MB) → catatan absensi muncul dengan status hari ini.

Jika alur di atas lancar, integrasi selesai. Sisanya bagian referensi.

### Alternatif: memanggil API langsung dari browser (butuh CORS di gateway)

| Opsi | Status | Alasan |
|---|---|---|
| Proxy same-origin (Langkah 2) | ✅ direkomendasikan | Tanpa CORS, cookie selalu same-origin, jalan untuk VPS maupun lokal |
| `NEXT_PUBLIC_API_BASE_URL=https://wehadir.fransbudi.my.id` | ✅ bisa, bila origin FE ada di allowlist gateway | Gateway sudah mendukung CORS lewat env `CORS_ALLOWED_ORIGINS` (allowlist, bukan wildcard). Pastikan origin FE — mis. `https://wehadir-app.fransbudi.my.id` — tercantum di env gateway, lalu redeploy. Berlaku juga untuk `http://localhost:3000` saat FE dev memanggil API VPS langsung. Catatan: cookie sesi `SameSite=Lax` tetap terkirim antar subdomain `*.fransbudi.my.id` (same-site), tapi TIDAK terkirim dari `localhost` (different site) — untuk FE dev lokal, tetap pakai proxy. |
| Menembak service `:4001–:4003` langsung dari browser | ❌ dilarang | Bypass gateway = tidak ada introspeksi sesi, context header tidak dibuat. Semua endpoint service-nya juga mengharuskan header internal gateway. |

---

## 4. Referensi kontrak yang paling relevan

Kontrak lengkap ada di README repo ini (tabel "Kontrak API yang diharapkan") dan di dokumentasi interaktif backend. Yang berikut adalah detail yang sering salah dipahami.

### 4.1 Endpoint yang BELUM tercantum di README frontend (tambahan baru di backend)

Selain tabel kontrak di README, backend kini juga punya endpoint berikut — tipe-nya sudah tersedia di `src/types/models.ts` jika diperlukan:

| Method | Endpoint | Akses | Keterangan |
|---|---|---|---|
| `GET` | `/api/attendance/history` | Karyawan | Riwayat absensi pribadi, terbaru dulu |
| `POST` | `/api/attendance/check-out` | Karyawan | Multipart `photo` (+ `note`) — melengkapi baris clock-in hari ini |
| `GET` | `/api/attendance/corrections/me` | Karyawan | Pengajuan "Lupa Absen" milik sendiri |
| `POST` | `/api/attendance/corrections` | Karyawan | Ajukan koreksi lupa absen (tanggal ≤ hari ini) |
| `GET` | `/api/attendance/corrections?status=` | HR | Antrean koreksi (`pending\|approved\|rejected\|all`) |
| `PATCH` | `/api/attendance/corrections/:id` | HR | Setujui/tolak koreksi |
| `GET` | `/api/leaves/:id` | HR / pemilik | Detail satu pengajuan |

> Dokumentasi OpenAPI per service (untuk membaca skema request/response penuh) hanya tersedia di backend lokal:
> auth `http://localhost:4001/api/docs` · HR `http://localhost:4002/api/docs` · attendance `http://localhost:4003/api/docs`
> Kumpulan request Postman siap-jalan juga ada di workspace Postman (koleksi **Wehadir**).

### 4.2 Envelope error — sudah ditangani `api-error.ts`, ini kode yang mungkin muncul

```json
{ "error": { "code": "ATTENDANCE_ALREADY_EXISTS", "message": "Anda sudah clock in hari ini. …", "details": { "workDate": "2026-12-12" } } }
```

Kode yang paling sering ditemui dan arti praktisnya di UI:

| Kode | HTTP | Kapan |
|---|---|---|
| `UNAUTHENTICATED` | 401 | Sesi habis/belum login → redirect `/login?from=…` (sudah ditangani event `AUTH_UNAUTHORIZED_EVENT`) |
| `FORBIDDEN` | 403 | Salah peran → `/403` |
| `EMAIL_NOT_VERIFIED` | 403 | Login akun belum verifikasi OTP |
| `ACCOUNT_INACTIVE` | 403 | Login akun nonaktif (contoh: `agus@absensi.test`) |
| `INVALID_CREDENTIALS` | 401 | Email/password salah (pesan sama untuk email tak dikenal — anti-enumeration) |
| `ATTENDANCE_ALREADY_EXISTS` | 409 | Clock in dua kali sehari |
| `CLOCK_IN_TOO_EARLY` | 400 | Belum masuk jendela clock in (60 menit sebelum jam masuk perusahaan) |
| `CLOCK_OUT_TOO_EARLY` / `CLOCK_OUT_TOO_LATE` | 400 | Di luar jendela clock out (mulai jam keluar s.d. +60 menit) → arahkan ke alur "Lupa Absen" |
| `PHOTO_REQUIRED` / `INVALID_PHOTO` / `PHOTO_TOO_LARGE` | 400 | Masalah file foto clock |
| `LEAVE_OVERLAPS` | 409 | Ada pengajuan pending yang tumpang-tindih rentangnya |
| `VALIDATION_ERROR` | 400 | Field tidak valid; `details.field` menyebut field-nya |

### 4.3 Upload foto clock in/out (multipart)

```ts
const form = new FormData();
form.append("photo", file);        // WAJIB — JPG/PNG, maks 5 MB
form.append("note", "Sudah mulai kerja"); // opsional, string
// apiClient sudah punya jalur options.formData — tinggal dipakai
```

Aturan yang ditegakkan backend (sudah sesuai dengan yang mock tirukan):

- Field wajib bernama `photo`; `Content-Type` multipart dikelola otomatis oleh `fetch`.
- Diterima hanya `image/jpeg` / `image/png` yang magic bytes-nya benar (rename `.exe` → `.jpg` tidak lolos), maks **5 MB**.
- Metadata kamera (EXIF/PNG metadata) dihapus backend sebelum disimpan — frontend tidak perlu melakukannya.
- Respons clock in berisi `photoUrl` sementara; untuk menampilkan foto di detail gunakan **`GET /api/attendance/:id/photo-url`** (opsional `?clock=check_out`), yang mengembalikan `{ url, expiresAt }`. URL foto adalah **URL berumut pendek** — jangan disimpan/di-cache di frontend; panggil ulang endpoint ini setiap kali menampilkan detail.

### 4.4 Pagination & tanggal

- List (employees, attendance HR, leaves) memakai `page` + parameter filter lain; respons selalu `{ items, page, pageSize, total, totalPages, summary? }`.
- Parameter tanggal (`?date=`) berformat `YYYY-MM-DD` dan dihitung di zona **Asia/Jakarta** — backend yang menentukan "hari ini"; frontend cukup meneruskan tanggal yang dipilih user.

---

## 5. Alur uji end-to-end yang disarankan

Urutan ini mencakup semua alur PRD (US1–US8) dengan data nyata. Catatan: akun seed demo (`hr@absensi.test` dst.) hanya ada di **backend lokal** — di VPS mulai dari langkah 1 (register).

1. **Registrasi perusahaan (US1)** — `/register` isi data → halaman `/register/otp` minta kode 4 digit. Kode dikirim via email (Brevo); di dev lokal bisa diambil dengan:
   ```bash
   cd ../absensi-wfh-backend/apps/auth-service
   npx tsx scripts/otp-dev.ts <email yang didaftarkan>
   ```
   Setelah verifikasi, akun otomatis jadi HR Admin perusahaan baru.
2. **HR: tambah karyawan (US2)** — `/admin/employees` → tambah karyawan (password sementara dikirim via email, tidak pernah muncul di UI/response).
3. **Karyawan: clock in/out (US3)** — login karyawan → `/absensi` → clock in dengan foto → (setelah jam keluar perusahaan) clock out dengan foto.
4. **Karyawan: ajukan cuti/izin (US4)** dan **koreksi lupa absen** — pengajuan masuk ke antrean HR.
5. **HR: review (US5–US6)** — `/admin/attendance` (rekap harian: hadir/terlambat/belum hadir/cuti), `/admin/leaves` (setujui/tolak), antrean koreksi.
6. **Role guard (US8)** — login karyawan lalu buka `/admin/employees` → harus terjadi 403 → `/403`.

---

## 6. Troubleshooting

| Gejala | Penyebab paling mungkin | Solusi |
|---|---|---|
| Login 401 terus padahal akun benar | Gateway/service belum jalan, **atau** memakai VPS yang belum punya akun seed | Lokal: `curl https://…` ganti `http://localhost:3001/api/health` dan hidupkan service yang `false`. VPS: akun seed demo tidak ada — daftar akun sendiri lewat `/register` (bagian 5) |
| Request `/api/*` balik HTML/404 dari `:3000` | Rewrite `next.config.ts` belum dipasang | Lihat Langkah 2 |
| Browser console: `CORS` / `Failed to fetch` | `NEXT_PUBLIC_API_BASE_URL` terisi tetapi origin FE belum ada di `CORS_ALLOWED_ORIGINS` gateway | Tambahkan origin FE ke env `CORS_ALLOWED_ORIGINS` gateway (dipisah koma) lalu redeploy — atau kembali pakai jalur proxy same-origin |
| Setelah login tetap dianggap belum login | Cookie tidak terkirim karena request lintas origin | Sama di atas — pastikan lewat proxy `:3000` |
| Clock in gagal `PHOTO_REQUIRED` | File belum dipilih / field FormData bukan `photo` | Cek nama field `photo` |
| Clock in gagal `CLOCK_IN_TOO_EARLY` | Belum 60 menit sebelum jam masuk perusahaan | Ubah jam kerja via `/admin/settings` (akun HR) atau tunggu |
| Clock out gagal `CLOCK_OUT_TOO_EARLY` | Sebelum jam keluar perusahaan | Sesuai desain; uji dengan menyetel jam kerja lebih awal |
| Foto tidak tampil di detail | URL foto kedaluwarsa (berumut pendek) | Panggil ulang `photo-url` sebelum render |
| OTP tidak datang | Email Brevo belum terkirim (dev) | Pakai `npx tsx apps/auth-service/scripts/otp-dev.ts <email>` |
| Frontend masih menampilkan data lama aneh | Sisa state mock di localStorage | Hapus site data (localStorage) sekali setelah pindah ke `real` |

---

## 7. Ringkasan file yang berubah di frontend

Integrasi ini **hanya menyentuh konfigurasi**, tidak mengubah komponen/feature:

1. `.env.local` — `NEXT_PUBLIC_API_MODE=real`, `NEXT_PUBLIC_API_BASE_URL` kosong, `API_PROXY_TARGET=https://wehadir.fransbudi.my.id` (atau `http://localhost:3001` untuk backend lokal).
2. `next.config.ts` — tambah `rewrites` `/api/:path*` → target di atas.

Semua kode di `src/lib/api-client.ts`, `src/lib/api-error.ts`, guards, dan features sudah dirancang untuk kedua mode — tidak ada perubahan kode yang diharuskan.
