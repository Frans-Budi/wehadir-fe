# Kontrak API Wehadir

Endpoint yang diharapkan frontend, diimplementasikan backend Wehadir dan diakses lewat proxy same-origin `/api/*` di `next.config.ts` (`API_PROXY_TARGET` → gateway `:3001`). Browser tidak pernah mengakses service internal (`:4001–:4003`) maupun gateway secara langsung.

> Frontend tidak menyimpan token apa pun: sesi berjalan via cookie `HttpOnly` yang dibuat backend saat login dan dikirim otomatis (`credentials: "include"`). Cookie, validasi peran, dan URL foto bertanda tangan adalah tanggung jawab backend.

## Autentikasi

| Method | Endpoint | Akses | Catatan |
|---|---|---|---|
| `POST` | `/api/auth/login` | Publik | Email + password → sesi |
| `POST` | `/api/auth/register` | Publik | Daftar perusahaan + akun pemilik → tantangan verifikasi email |
| `POST` | `/api/auth/verify-email` | Publik | Kode OTP 4 digit → buat perusahaan + HR Admin, lalu sesi |
| `POST` | `/api/auth/resend-verification` | Publik | Kirim ulang kode OTP |
| `POST` | `/api/auth/logout` | Sesi aktif | |
| `GET` | `/api/auth/me` | Sesi aktif | Validasi/refresh sesi saat hydrate |
| `PATCH` | `/api/auth/profile` | Sesi aktif | Ubah nama akun |

## Karyawan

| Method | Endpoint | Akses | Catatan |
|---|---|---|---|
| `GET` | `/api/employees` | HR | Daftar + pencarian/filter/paginasi (`page`, `pageSize`) |
| `POST` | `/api/employees` | HR | Buat karyawan (+ akun login) |
| `PATCH` | `/api/employees/:id` | HR | Perbarui data, termasuk status aktif/nonaktif |
| `DELETE` | `/api/employees/:id` | HR | Hapus permanen (akun login + riwayat terkait) |

## Absensi

| Method | Endpoint | Akses | Catatan |
|---|---|---|---|
| `POST` | `/api/attendance/check-in` | Karyawan | Multipart `photo` (+ `note`); 409 untuk check-in ganda |
| `POST` | `/api/attendance/check-out` | Karyawan | Multipart `photo` (+ `note`) |
| `GET` | `/api/attendance/me?date=` | Karyawan | Record sendiri untuk satu tanggal kerja |
| `GET` | `/api/attendance/history` | Karyawan | Riwayat sendiri, tanggal kerja terbaru dulu |
| `GET` | `/api/attendance` | HR | Daftar absensi harian (`date`, `page`, `pageSize`) |
| `GET` | `/api/attendance/:id` | HR / pemilik | Detail satu record |
| `GET` | `/api/attendance/:id/photo-url` | HR / pemilik | Signed URL foto (auth Cloudflare) |
| `GET` | `/api/attendance/daily-summary?date=` | HR | Rekap hadir/terlambat/belum hadir/cuti satu hari |
| `GET` | `/api/attendance/corrections` | HR | Antrean "lupa absen" (`status`, `page`, `pageSize`) |
| `GET` | `/api/attendance/corrections/me` | Karyawan | Pengajuan lupa absen sendiri |
| `PATCH` | `/api/attendance/corrections/:id` | HR | Setujui/tolak koreksi jam (`approved`/`rejected`) |

## Cuti & Izin

| Method | Endpoint | Akses | Catatan |
|---|---|---|---|
| `GET` | `/api/leaves` | HR | Daftar + ringkasan status (`status`, `page`, `pageSize`) |
| `POST` | `/api/leaves` | Karyawan | Ajukan cuti/izin/sakit — harian (`startDate`/`endDate`) atau per jam (`startTime`/`endTime`) + lampiran |
| `GET` | `/api/leaves/:id` | HR / pemilik | Detail satu pengajuan |
| `PATCH` | `/api/leaves/:id` | HR | Setujui/tolak pengajuan menunggu (`approved`/`rejected`) |

## Perusahaan

| Method | Endpoint | Akses | Catatan |
|---|---|---|---|
| `GET` | `/api/company` | Semua pengguna | Profil + jam kerja & toleransi keterlambatan |
| `PATCH` | `/api/company` | HR | Ubah profil, jam kerja & toleransi |

## Konvensi respons

- **Error**: pesan berbahasa Indonesia siap dirender ke UI, dengan struktur `status`, `code`, `message`, dan `details.field` untuk error per-field. Lihat `src/lib/api-error.ts`.
- **Paginasi**: parameter `page` + `pageSize`, respons `{ items, … }`.
- **File upload**: `multipart/form-data` via `api.postForm` di `src/lib/api-client.ts`; foto/lampiran disimpan backend (object storage + signed URL), bukan data URL.
- **Zona waktu**: semua tanggal kerja diinterpretasi di `Asia/Jakarta`.
