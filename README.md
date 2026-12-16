# E-Galeri Kota Batu

Portal informasi & reservasi galeri seni / event space di Kota Batu.
Dibangun dengan **Next.js 16 + Tailwind CSS + Supabase**, di-deploy **gratis** ke **Vercel**.

**Website online:** https://e-galeribatu.vercel.app

| Peran | Bisa apa |
|---|---|
| **Penyewa Galeri** | Daftar/login (nomor HP + password, atau Google), cari & bandingkan galeri, ajukan reservasi 4 langkah (Data → Pilih Tanggal → Detail → Pembayaran QRIS), unggah bukti pelunasan, lihat status reservasi |
| **Pengelola Galeri** (sekaligus admin) | Daftar galeri + foto, dashboard, edit profil, perbarui informasi galeri, atur kalender tersedia/tidak tersedia, konfirmasi / batalkan / reschedule reservasi, lihat bukti pelunasan |

Alur aplikasi mengikuti flowchart: Mulai → login/daftar → dashboard → detail galeri → reservasi → cek ketersediaan → minimal 7 hari → ringkasan → pembayaran QRIS → bukti → "Pengajuan Berhasil Dikirim" → Lihat Reservasi / Kembali ke Beranda → hubungi pengelola via WhatsApp.

---

## 1. Siapkan Supabase (gratis)

1. Buka project Supabase Anda.
2. **SQL Editor → New query** → salin seluruh isi file [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql) → **Run**.
   Ini membuat tabel, keamanan (RLS), kalender, aturan minimal 7 hari, dan tempat penyimpanan foto/bukti bayar.
   Lalu **New query** lagi → salin isi [`supabase/migrations/0002_grants.sql`](supabase/migrations/0002_grants.sql) → **Run** (izin akses tabel; wajib untuk project Supabase baru).
   Jika database dibuat dari versi lama 0001, jalankan juga [`0003_kolom_tambahan.sql`](supabase/migrations/0003_kolom_tambahan.sql) (aman dijalankan berulang).
   Lalu [`0004_batas_peserta.sql`](supabase/migrations/0004_batas_peserta.sql): batas maksimal 100 peserta & tidak melebihi kapasitas galeri.
   Lalu [`0005_hapus_galeri.sql`](supabase/migrations/0005_hapus_galeri.sql): fitur Hapus Galeri untuk pengelola.
3. Ambil kunci di **Project Settings → API Keys** (di versi lama: **Project Settings → API**):
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL` (ada di **Project Settings → Data API**, bentuknya `https://xxxx.supabase.co` — **tanpa** `/rest/v1/` di belakang)
   - **Publishable key** (`sb_publishable_…`) atau **anon public** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **Secret key** (`sb_secret_…`) atau **service_role** → `SUPABASE_SERVICE_ROLE_KEY` ⚠️ rahasia, jangan dibagikan

## 2. Isi file `.env.local`

File `.env.local` **sudah dibuat** di folder proyek ini (sejajar dengan `package.json`).
File ini **bukan** dari Supabase — Anda yang mengisinya. Buka dengan Notepad / VS Code, lalu isi:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
SUPABASE_SERVICE_ROLE_KEY=sb_secret_...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_ADMIN_WHATSAPP=6281234567890
# Opsional, nanti: QRIS statis asli milik pengelola/admin
# QRIS_STATIC=00020101021126...
```

> Di Windows, file yang namanya diawali titik kadang tersembunyi. Di File Explorer: **View → Show → Hidden items**.

## 3. Jalankan di komputer

```powershell
npm install
```
```powershell
npm run seed
```
```powershell
npm run dev
```

Buka http://localhost:3000. `npm run seed` mengisi 3 galeri contoh dari desain Figma + 2 akun demo:

| Akun | Nomor HP | Password |
|---|---|---|
| Pengelola (Budi Subianto) | 085123456789 | `demo12345` |
| Penyewa (Cahyo) | 0899112233 | `demo12345` |

Hapus/ganti akun demo sebelum website dipakai publik.

## 4. Login Google (gratis)

1. https://console.cloud.google.com → buat project → **APIs & Services → OAuth consent screen** (External) → isi nama aplikasi & email.
2. **Credentials → Create credentials → OAuth client ID → Web application**.
   - *Authorized redirect URIs*: `https://xxxx.supabase.co/auth/v1/callback` (ganti `xxxx` dengan project Anda)
3. Salin **Client ID** & **Client secret** → Supabase **Authentication → Sign In / Providers → Google** → aktifkan, tempel, simpan.
4. Supabase **Authentication → URL Configuration**:
   - *Site URL*: `https://NAMA-ANDA.vercel.app` (setelah deploy; sementara `http://localhost:3000`)
   - *Redirect URLs*: tambahkan `http://localhost:3000/**` dan `https://NAMA-ANDA.vercel.app/**`

Akun Google otomatis menjadi **Penyewa** dan diminta melengkapi nomor HP sekali.

## 5. Publish gratis ke Vercel

1. Buat repository di GitHub (gratis), lalu upload/push folder ini (file `.env.local` otomatis tidak ikut).
2. https://vercel.com → login dengan GitHub → **Add New → Project** → pilih repository → **Deploy**.
3. Sebelum/ sesudah deploy: **Settings → Environment Variables** → masukkan semua isi `.env.local`,
   ganti `NEXT_PUBLIC_SITE_URL` menjadi `https://NAMA-ANDA.vercel.app` → **Redeploy**.
4. Perbarui *Site URL* & *Redirect URLs* di Supabase (langkah 4.4) dengan domain Vercel.

## Batas paket gratis (perlu diketahui)

- **Supabase Free**: database 500 MB, storage 1 GB. Project **dijeda otomatis bila 7 hari tidak ada aktivitas** — cukup klik *Restore* di dashboard. Foto otomatis dikompres ke WebP di browser agar hemat.
- **Vercel Hobby**: gratis, ditujukan untuk penggunaan non-komersial. Optimasi gambar Vercel dimatikan (gambar sudah dikompres) agar tidak memakai kuota.
- **QRIS**: tanpa payment gateway (tanpa potongan biaya). Sistem membuat QRIS bernominal dari QRIS statis (`QRIS_STATIC`). Selama variabel ini kosong, QR yang tampil adalah **QRIS contoh (demo) — jangan dibayar**. Verifikasi pelunasan dilakukan pengelola dari bukti yang diunggah.
- **Lupa password**: tanpa SMS berbayar, reset dibantu admin lewat WhatsApp.

## Struktur singkat

```
src/app/                 halaman (App Router)
  page.tsx               01  Mulai
  masuk/                 login popup + login penyewa/pengelola
  daftar/                daftar penyewa / pengelola
  beranda/               04  Beranda / Portal
  galeri/                katalog + 05 detail + 06–09 reservasi
  reservasi/             10 berhasil, 11 status, daftar reservasi
  profil/                12  Profil Penyewa
  pengelola/             07 dashboard, 08 profil, informasi galeri, kalender, reservasi
  actions/               server actions (auth, reservasi, pengelola)
src/components/          header, kartu galeri, kalender, sidebar, dll.
supabase/migrations/     skema database + keamanan
scripts/seed.mjs         data contoh
```
