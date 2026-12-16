# Catatan Deploy — Login Admin CDC

- **Commit:** `feat: redesign UI/UX login admin CDC`
- **Ruang lingkup:** frontend saja (`src/components/AdminLogin.tsx`, `src/index.css`) + test & dokumentasi QA.

## Yang tidak berubah

- Tidak ada perubahan skema database atau file migrasi Prisma.
- Tidak ada perubahan endpoint API (`POST /api/login`, guard role/status tetap sama).
- Tidak ada environment variable baru.
- Route login tetap tersembunyi (tidak ditautkan dari navigasi publik).
- Logika autentikasi, cookie/JWT, dan fallback dev tidak diubah.

## Langkah deploy

```bash
git pull origin main
npm ci
npm run build
# restart service Node (pm2/systemd) sesuai prosedur server kampus
```

Tidak perlu menjalankan `prisma migrate` untuk perubahan ini. Tidak perlu mengubah `.env` produksi.

## Smoke test setelah deploy

1. Buka `/admin/login` (desktop dan lebar 360px).
2. Login dengan akun admin aktif → harus masuk ke `/admin/ringkasan`.
3. Login dengan password salah → pesan “Email atau kata sandi tidak cocok”, fokus kembali ke kolom sandi.
4. Login dengan akun non-admin → pesan “Akses ditolak”, tetap di halaman login.
5. Pastikan tidak ada overflow horizontal di ponsel dan tombol “Masuk” terlihat.

## Rollback

`git revert <commit-hash>` lalu build dan restart ulang. Tidak ada rollback database karena tidak ada perubahan skema/data.

## Catatan

- Jangan menyetel `VITE_ENABLE_FAST_AUTH` di build produksi.
- Screenshot dan laporan di `docs/qa/admin-login/` hanya dokumentasi, tidak ikut ke bundle aplikasi.
- Verifikasi login nyata disarankan di staging/copy database kampus sebelum deploy produksi.
