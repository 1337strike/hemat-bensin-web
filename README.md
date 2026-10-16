# Hemat Bensin (Website)

Website untuk menghitung biaya bensin perjalanan rutin, dengan login dan daftar akun memakai **email/password** dan **Google**. Dibuat dengan Next.js (Node.js) dan Supabase Auth, lalu di-deploy ke Vercel.

Dibuat oleh: Ahsani Taufiq Khawarizmi (23523279)

## Fitur

- Daftar akun dengan nama, email, dan password
- Masuk dengan email/password atau akun Google
- Kalkulator biaya bensin: jarak, sekali jalan atau pulang-pergi, berapa kali per minggu, konsumsi BBM kendaraan, jenis BBM dan harganya
- Hasil per perjalanan, per minggu, dan per bulan (rupiah dan liter)
- Perbandingan biaya bulanan kalau memakai jenis BBM lain
- Tombol keluar (logout)

## Menjalankan di laptop

Butuh Node.js 20 atau lebih baru.

```bash
npm install
cp .env.example .env.local
```

Isi `.env.local` dengan data dari Supabase (**Project Settings → API Keys**):

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=publishable-atau-anon-key
```

Lalu jalankan:

```bash
npm run dev
```

Buka http://localhost:3000

## Pengaturan Supabase (sekali saja)

1. **Authentication → Sign In / Providers → Google**: aktifkan, isi Client ID dan Client Secret dari Google Cloud (OAuth client tipe *Web application* dengan redirect URI `https://xxxxxxxx.supabase.co/auth/v1/callback`).
2. **Authentication → URL Configuration**
   - Site URL: URL Vercel kamu, misalnya `https://hemat-bensin.vercel.app`
   - Redirect URLs, tambahkan:
     - `http://localhost:3000/**`
     - `https://hemat-bensin.vercel.app/**` (ganti dengan URL Vercel kamu)
     - `io.supabase.hematbensin://login-callback/` (untuk app Flutter)
3. Opsional untuk testing: matikan **Confirm email** di Authentication → Sign In / Providers → Email, supaya akun baru bisa langsung masuk tanpa membuka email konfirmasi.

## Deploy ke Vercel

1. Push folder ini ke repository GitHub (file `.env.local` tidak ikut ter-push karena ada di `.gitignore`).
2. Di vercel.com pilih **Add New → Project**, lalu import repository tadi.
3. Di bagian **Environment Variables**, isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` dengan nilai yang sama seperti `.env.local`.
4. Klik **Deploy**.
5. Salin URL hasil deploy, lalu masukkan ke Site URL dan Redirect URLs Supabase (langkah 2 di atas).

## Struktur folder

```
app/
  login/page.tsx       halaman masuk
  register/page.tsx    halaman daftar
  dashboard/page.tsx   halaman kalkulator (hanya untuk user yang sudah login)
components/
  LoginForm.tsx        form masuk + tombol Google
  RegisterForm.tsx     form daftar + tombol Google
  GoogleButton.tsx     login Google lewat Supabase OAuth
  Dashboard.tsx        kalkulator, cek sesi login, tombol keluar
  AuthShell.tsx        tampilan dua kolom halaman masuk/daftar
lib/
  supabase.ts          koneksi Supabase dan pesan error bahasa Indonesia
  fuel.ts              harga BBM dan rumus perhitungan
```

Harga BBM memakai harga Pertamina wilayah Jawa per Oktober 2026 dan bisa diubah langsung di form.
