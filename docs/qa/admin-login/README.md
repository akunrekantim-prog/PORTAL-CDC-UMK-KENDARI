# Review UI/UX — Login Admin CDC UMK

- **Tanggal:** 16 Desember 2026
- **Route:** `/admin/login` (alias `/admin-login`, `/cdc-admin-portal`)
- **File utama:** `src/components/AdminLogin.tsx`
- **Test:** `tests/admin-login.spec.ts`
- **Pendukung:** keyframes `animate-shake` di `src/index.css`

---

## Ringkasan

Halaman login admin dirapikan agar konsisten dengan identitas CDC dan alur login publik: layout split-screen di desktop, satu kolom di ponsel, logo resmi (bukan ikon perisai generik), palet navy–biru–oranye, serta tipografi dan spacing yang lebih terbaca.

Alur penggunaan diperbaiki: validasi inline berbahasa Indonesia, pesan error yang menjelaskan langkah berikutnya, fokus otomatis ke kolom yang bermasalah, status loading yang jelas pada tombol, dan atribut aksesibilitas (`role="alert"`, `aria-live`, `aria-busy`, `aria-invalid`, `aria-describedby`). Logika autentikasi, guard role/status, dan route tersembunyi **tidak diubah**.

---

## Sebelum vs Sesudah

| Aspek | Sebelum | Sesudah |
|---|---|---|
| Layout desktop | Kartu 448px di tengah, ruang kosong besar | Split-screen: panel brand + panel form 430px |
| Identitas | Ikon `Shield` generik | Logo UMK + CDC resmi, badge “Portal Administrator” |
| Warna | Navy–ungu–coklat bercampur | Navy `#10006b`, biru `#0077C6`, aksen oranye |
| Tipografi | Label/subtitle 12px, footer 11px | Label 13px, body 14–15px, input 16px di ponsel |
| Kontras | Placeholder/footer 2.58:1, subtitle 4.09:1 | Semua teks utama ≥5.3:1 |
| Validasi | Bubble browser berbahasa Inggris | Pesan inline Indonesia per field |
| Error server | Generik, fokus hilang ke `BODY` | Pesan spesifik + fokus ke field/alert |
| Loading | Teks berubah, tombol memudar | Spinner + “Memverifikasi akses…”, `aria-busy`, input terkunci |
| Target sentuh | Kembali 32×32, mata 30×46 | Kembali 96×44, mata 44×48 |
| Overflow 360px | Kartu tinggi, perlu scroll | Tanpa overflow horizontal, tombol utama terlihat |
| 1280×720 | Melebihi viewport (perlu scroll) | Pas 720px (tanpa scroll) |

---

## Screenshot

### Sesudah

| Desktop 1440×900 | Ponsel 390×844 |
|---|---|
| ![Desktop](desktop-1440x900.png) | ![Ponsel](mobile-390x844.png) |

| Ponsel 360×640 | Tablet 768×1024 |
|---|---|
| ![Ponsel kecil](mobile-360x640.png) | ![Tablet](tablet-768x1024.png) |

| Error validasi | Error kredensial (mobile) |
|---|---|
| ![Validasi](state-empty-submit.png) | ![Kredensial](state-invalid-creds-mobile.png) |

| Loading | Akses ditolak | Gangguan server |
|---|---|---|
| ![Loading](state-loading.png) | ![Non-admin](state-non-admin.png) | ![Server](state-server-error.png) |

### Sebelum (baseline)

| Desktop | Ponsel 390 | Error kredensial |
|---|---|---|
| ![Sebelum desktop](before/desktop-1440x900.png) | ![Sebelum mobile](before/mobile-390x844.png) | ![Sebelum error](before/state-invalid-creds.png) |

---

## Perubahan utama

1. **Layout** — Panel brand (foto gedung + overlay navy) di `lg+`, form satu kolom di bawahnya; `min-h-dvh`, aman di 360×640.
2. **Identitas** — Logo UMK + CDC di panel brand, badge “Portal Administrator”, judul “Masuk Portal Admin” tanpa ikon perisai.
3. **Form** — Label jelas, helper text, ikon field, toggle sandi dengan `aria-pressed`, `autocomplete="email"` / `"current-password"`, `inputMode="email"`, `noValidate` agar pesan konsisten.
4. **Validasi** — Email kosong/format salah dan sandi kosong ditampilkan inline, `aria-invalid`, fokus ke field pertama yang salah.
5. **Error server** — Pemetaan pesan: kredensial salah, non-admin, akun nonaktif, rate limit (429), gangguan server (500), dan jaringan. Error alert `role="alert"` + `aria-live="assertive"`, fokus ke sandi untuk kredensial salah.
6. **Loading** — Tombol disabled + spinner + teks “Memverifikasi akses…”, `aria-busy` pada form/tombol, kedua input terkunci.
7. **Aksesibilitas** — Landmark, label–input terhubung, kontras teks diperbaiki, target sentuh ≥44px, `motion-safe` untuk animasi getar.
8. **Responsif** — Input 16px di ponsel (mencegah auto-zoom iOS), tanpa overflow horizontal, tombol utama tetap terlihat di 360×640.
9. **Ringkas** — Subtitle teknis, kotak info “Akses terbatas”, dan ikon gembok pada tombol dihapus; tombol utama kini bertuliskan “Masuk”.

---

## Hasil uji

Perintah:

```bash
npx playwright test tests/admin-login.spec.ts --project=chromium
```

Hasil: **8 passed**. Backend dimock (tidak ada `.env`/database di repo), sehingga yang diuji adalah UI, validasi, state, dan kontrak respons API.

| # | Skenario | Status |
|---|---|---|
| 1 | Label, autocomplete, toggle sandi, target sentuh | Lulus |
| 2 | Validasi kosong/format email, tanpa memanggil backend | Lulus |
| 3 | Kredensial salah: pesan, fokus sandi, bisa retry | Lulus |
| 4 | Loading: disabled, `aria-busy`, spinner, input terkunci, redirect sukses | Lulus |
| 5 | Non-admin ditolak, tanpa saran aktivasi yang menyesatkan | Lulus |
| 6 | Rate limit 429 dan server error 500 | Lulus |
| 7 | Desktop 1440×900: panel brand, tanpa overflow, target ≥44px | Lulus |
| 8 | Ponsel 360×640: satu kolom, tanpa overflow, input 16px, tombol terlihat | Lulus |

Pemeriksaan lain:

```bash
npm run lint    # tsc --noEmit — lulus
npm run build   # vite build — lulus (warning chunk lama, bukan dari perubahan ini)
```

### Uji login manual

```bash
npm run dev:all   # frontend + backend (butuh DATABASE_URL, JWT_SECRET, dan admin ter-seed)
```

Buka `http://localhost:3000/admin/login`. Tanpa database, gunakan `npm run dev` dan response API dimock seperti pada test Playwright.

---

## Metrik responsif

| Viewport | Panel brand | Form | Submit | Overflow X |
|---|---|---|---|---|
| 1440×900 | 792px | 430px | y=577, h=48 | Tidak |
| 1280×720 | 704px | 430px | y=487, h=48 | Tidak |
| 768×1024 | disembunyikan | 430px | y=631, h=48 | Tidak |
| 390×844 | disembunyikan | 358px | y=537, h=48 | Tidak |
| 360×640 | disembunyikan | 328px | y=443, h=48 | Tidak |

Kontras teks utama: placeholder 5.63:1, helper 7.16:1, label 9.99:1, tombol putih di navy 17:1, error 7.30:1.

---

## Catatan

- Landscape ponsel 667×375 tetap memerlukan scroll vertikal; semua field dan tombol dapat dijangkau, tidak ada overflow horizontal.
- Belum ada alur reset kata sandi; halaman mengarahkan pengguna menghubungi Super Admin CDC.
- Route login tetap tersembunyi (tidak ditautkan dari navigasi publik).
- Logika autentikasi, fallback dev, dan validasi role/status tidak diubah.
