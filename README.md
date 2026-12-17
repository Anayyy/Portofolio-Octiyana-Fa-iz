# Portofolio Octiyana Fa'iz Surya Permana

Portofolio personal berbahasa Indonesia, dibangun dengan Next.js App Router, React, TypeScript, Tailwind CSS 4, Three.js, dan React Three Fiber.

## Jalankan lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`. Produksi: `npm run build` lalu `npm start`. Node.js 20.9 atau lebih baru diperlukan oleh Next.js.

## Fitur

- Tema portofolio interaktif bergaya kartu UNO: merah, kuning, biru, hijau, border tebal, dan hard shadow.
- Hero identity card memakai foto profil Octiyana dan identitas Universitas Nasional, dengan kartu 3D/lanyard React Three Fiber sebagai aksen interaktif.
- Kartu proyek dapat diklik untuk membuka detail modal; deck saat ini menampilkan Anayyy Resto (Inventory, BOM & Financial Dashboard) dan Schedule Manager.
- Kartu sertifikat UNO interaktif menampilkan Python 101 for Data Science (PY0101EN) dari Cognitive Class/IBM Developer Skills Network beserta tautan validasi resminya.
- Preview Anayyy Resto, sertifikat IBM, dan artwork kartu identitas/lanyard hero menggunakan asset dari `public/assets/` dengan fallback visual yang aman.
- Daily Rotation menggunakan Spotify embed.
- Guestbook interaktif menyimpan komentar baru ke `localStorage` browser.
- GSAP digunakan untuk stagger entrance dan scroll reveal; Three.js memakai WebGL hemat daya dengan cleanup dan dukungan reduced motion.
- Tata letak responsif untuk desktop dan mobile, termasuk navigasi mobile.
- Form kontak pada bagian `07 / YOUR TURN` mengirim melalui Route Handler `/api/contact` dan Resend, dengan fallback `mailto:` yang mengisi subjek serta body otomatis.

### Mengaktifkan pengiriman email

Salin `.env.example` menjadi `.env.local`, lalu isi kredensial Resend:

```env
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxx
RESEND_FROM_EMAIL=Portfolio Octiyana <noreply@domain-terverifikasi.com>
```

`RESEND_FROM_EMAIL` harus memakai alamat/domain yang sudah diverifikasi di Resend. Penerima dikunci ke `faiz.surya99@gmail.com` di `app/api/contact/route.ts`. Jangan commit `.env.local` atau API key ke repository. Jika kredensial belum tersedia, tombol `Buka aplikasi email` pada modal tetap bisa digunakan sebagai jalur cadangan.

## Struktur utama

```text
app/                 App Router, metadata, Tailwind CSS dan layout
components/          Scene lanyard 3D React Three Fiber
public/assets/       Aset web yang disajikan Next.js
assets/              Arsip aset sumber
```

Foto profil, preview proyek, sertifikat, dan desain lanyard di `public/assets` digunakan langsung oleh komponen. Jika nama file diubah, perbarui path encoded-nya di `app/page.tsx` dan `components/lanyard-scene.tsx`.

## Profil & privasi

Nama: Octiyana Fa'iz Surya Permana · Program: Informatika, Universitas Nasional · Tanggal lahir: 25 Oktober 2006. Tanggal lahir ditampilkan sesuai permintaan pemilik.

Kontak dan link repositori saat ini dipertahankan dari situs lama; pastikan email/WhatsApp sesuai sebelum memublikasikan.

## Teknologi

Next.js · React · TypeScript · Tailwind CSS 4 · Three.js · React Three Fiber · Drei

## Lisensi

Belum ada lisensi penggunaan ulang. Minta izin sebelum menggunakan foto, sertifikat, atau materi pribadi di repositori ini.
