# Quick start

## 1. Install dan jalankan

```bash
npx --yes yarn@1.22.22 install --frozen-lockfile --non-interactive
npm run dev
```

Buka `http://localhost:4321`.

## 2. Ubah konten

Edit `src/config/site.ts`:

| Konfigurasi | Konten |
| --- | --- |
| `SITE`, `SOCIAL_LINKS` | Nama, metadata, email, media sosial |
| `NAV_LINKS` | Navigasi antarhalaman dan anchor |
| `HERO` | Headline, deskripsi, dan CTA beranda |
| `STATS` | Angka, suffix, label, dan konteks capaian |
| `PROJECTS.highlights`, `PROJECTS.items` | Pekerjaan terbaru dan arsip studi kasus |
| `EXPERTISE` | Tiga bidang keahlian pada beranda |
| `CONTACT` | Pengantar dan metode kontak |
| `ABOUT` | Biografi, keahlian, pengalaman, pendidikan, sertifikasi, program, dan bahasa |

Untuk statistik, pisahkan angka dan suffix serta pertahankan konteks sumbernya: `{ number: "50", suffix: "+", label: "Students mentored", context: "Telkom University" }`.

## 3. Ganti gambar

Simpan gambar sumber di `src/assets/projects/`, lalu import pada `site.ts`. Gunakan metadata hasil import sebagai `project.image`, bukan string URL dari `public/`. Komponen `ProjectImage` mengurus WebP, ukuran responsif, dan dimensi untuk mencegah layout bergeser.

## 4. Ubah gaya

- **Warna, font, tombol, dan container:** `src/styles/global.css`.
- **Navigasi, footer, dan reveal bersama:** `src/layouts/Layout.astro`.
- **State, focus trap, dan scroll lock menu fullscreen:** `src/scripts/navigation.ts`.
- **Gaya bagian tertentu:** blok `<style>` pada komponen terkait.
- **Ikon:** `src/components/Icon.astro`.

Gunakan tautan native, misalnya `<a href="/#contact">Let's talk</a>`. Untuk animasi reveal, gunakan `data-reveal`; konten tetap terlihat ketika JavaScript dinonaktifkan atau reduced motion digunakan.

## 5. Verifikasi

```bash
npx playwright install chromium
npm run build
npm test
```

Review manual:

1. Periksa headline, CTA, dan statistik pada `/`.
2. Periksa tiga highlight pekerjaan terbaru, lalu coba filter **All case studies**, **Web development**, dan **Mobile apps** pada arsip.
3. Buka proyek dan periksa gambar, studi kasus, dan navigasi kembali.
4. Buka `/about` dan periksa keahlian, timeline, kelulusan, dan sertifikasi.
5. Pada ponsel/tablet, buka menu fullscreen, periksa transisi hamburger dan teks besar, coba Tab/Escape, pindah ke Contact, dan salin email. Coba juga menu setelah scrolling dan dalam orientasi landscape.
6. Aktifkan reduced motion dan pastikan konten tetap terbaca.

## 6. Deploy

Deploy hasil `npm run build` dari direktori `dist/` ke hosting statis. Untuk melihat hasil build secara lokal, jalankan `npm run preview`.

Lihat [panduan proyek](./docs/portfolio.md) untuk detail struktur proyek dan pengujian.
