# Revan Kurniawan — Portfolio

Portofolio personal berbasis **Astro 5 + GSAP**, dengan desain dark editorial, aksen lime, tipografi Manrope dan Instrument Serif, serta konten terpusat di `src/config/site.ts`.

## Fitur

- Hero dengan ilustrasi wireframe 3D berbasis SVG, tanpa library 3D tambahan.
- Tiga highlight rekayasa terbaru: AI Lead Generation BYRU, RUKUN, dan WebVR 360° E-Ticketing.
- Arsip lima proyek dengan filter web/mobile dan halaman studi kasus lengkap.
- Profil Full-Stack Engineer / AI Applications / R&D yang diselaraskan dengan CV terbaru, termasuk pengalaman BYRU, pendidikan, sertifikasi, program, dan bahasa.
- Gambar WebP responsif yang dioptimasi saat build oleh Astro.
- Header dengan identitas yang tetap terlihat di ponsel, tablet, dan desktop; menu hamburger fullscreen hingga 960px dengan tiga tautan berukuran besar, transisi ikon/panel/teks, focus trap, scroll lock, dan Escape.
- Tautan email langsung, salin email dengan feedback, serta tautan sosial.
- Animasi reveal ringan yang mengikuti `prefers-reduced-motion`.
- Konten, navigasi, dan tautan proyek tetap dapat digunakan tanpa JavaScript.
- Pengujian browser otomatis untuk seluruh halaman, breakpoint header 320–1440 piksel, dan layar landscape pendek.

## Menjalankan proyek

Gunakan Node.js yang didukung Astro 5 (Node 22 LTS atau lebih baru direkomendasikan). Repository menggunakan lockfile Yarn Classic.

```bash
npx --yes yarn@1.22.22 install --frozen-lockfile --non-interactive
npm run dev
```

Server lokal tersedia di `http://localhost:4321`.

| Perintah | Kegunaan |
| --- | --- |
| `npm run dev` | Menjalankan dev server Astro dengan hot reload |
| `npm run build` | Menghasilkan situs statis dan gambar teroptimasi di `dist/` |
| `npm run preview` | Memeriksa hasil build produksi secara lokal |
| `npm test` | Menjalankan pengujian browser Playwright |

## Halaman

- `/` — perkenalan, statistik, karya, keahlian, dan kontak.
- `/about` — profil dan perjalanan profesional.
- `/projects/web-portfolio`
- `/projects/puson`
- `/projects/kasir-leci`
- `/projects/naradev`
- `/projects/prabu-maju-sukses`

Tautan `/#projects` dan `/#contact` dapat dibuka langsung maupun dari halaman lain.

## Struktur utama

```text
src/
  assets/projects/        # Sumber gambar untuk optimasi Astro
  components/
    HeroGSAP.astro         # Hero dan ilustrasi wireframe
    StatsGSAP.astro        # Statistik yang selalu terbaca
    ProjectsGSAP.astro     # Galeri dan filter proyek
    ProjectImage.astro     # WebP, srcset, dan lazy loading
    Approach.astro         # Perkenalan dan keahlian
    ContactGSAP.astro      # Kontak dan salin email
    Icon.astro             # Ikon SVG bersama
  config/site.ts           # Identitas, proyek, About, keahlian, kontak
  layouts/Layout.astro     # Navigasi, footer, metadata, animasi reveal
  pages/                   # Halaman statis
  styles/global.css        # Token warna, tipografi, dan utilitas UI
public/favicon.svg         # Monogram personal
playwright.config.ts
tests/portfolio.spec.ts
```

Komponen eksperimen lama tetap ada di `src/components/`, tetapi tidak dimuat oleh halaman aktif.

## Kustomisasi

### Konten

Edit `src/config/site.ts` untuk memperbarui identitas, tautan sosial, headline hero, statistik, proyek, keahlian, dan profil. Gunakan alamat email biasa untuk `SITE.email`; `SOCIAL_LINKS.email` berisi URL `mailto:` lengkap.

`PROJECTS.highlights` berisi ringkasan pekerjaan terbaru sesuai CV; `PROJECTS.items` mempertahankan lima studi kasus beserta gambar dan slug yang sudah ada. Highlight tidak membutuhkan screenshot atau tautan demo/repository yang tidak tersedia. Statistik mencantumkan konteks agar batas “hingga 80%”, kontribusi uptime, dan skor SUS tidak disalahartikan.

Data pendidikan, sertifikasi (termasuk status kedaluwarsa Alibaba Cloud), program, dan bahasa tersedia di `ABOUT`.

### Gambar proyek

Simpan gambar di `src/assets/projects/` dan import ke konfigurasi:

```ts
import preview from "../assets/projects/my-project.png";

// Di dalam item PROJECTS:
image: preview,
```

`ProjectImage.astro` menghasilkan WebP dan `srcset` sesuai ukuran sumber, tanpa memperbesar gambar kecil. Gambar galeri dimuat secara lazy; preview utama studi kasus dimuat eager. File dalam `public/` hanya digunakan untuk aset yang tidak memerlukan optimasi.

### Desain dan animasi

Token di `src/styles/global.css` mengatur warna, font, tombol, fokus keyboard, dan container responsif. Gaya khusus komponen tetap scoped. Font diambil dari Google Fonts dengan fallback lokal serif/sans-serif.

Tambahkan `data-reveal` pada elemen untuk animasi scroll ringan dari layout bersama. Konten harus tetap terlihat secara default; jangan menambahkan `opacity: 0` permanen, preloader penghalang, atau ketergantungan JavaScript untuk navigasi.

## Pengujian

```bash
npx playwright install chromium
npm run build
npm test
```

Untuk runner Linux baru yang belum memiliki library sistem browser, gunakan `npx playwright install --with-deps chromium`.

Playwright menggunakan dev server yang sudah berjalan pada `http://localhost:4321` atau memulai server test sendiri. Suite memeriksa data CV terbaru, filter arsip, navigasi dan keyboard mobile/tablet, menu pada layar pendek, clipboard sukses/gagal, semua gambar dan halaman studi kasus, keamanan tautan eksternal, reduced motion, navigasi tanpa JavaScript, serta overflow dan keterbacaan judul pada lima ukuran layar. Screenshot dan trace kegagalan disimpan di `test-results/` dan tidak masuk Git.

## Deployment

Jalankan `npm run build`, lalu deploy direktori `dist/` ke hosting statis seperti Vercel atau Netlify. Tidak ada backend, database, atau secret yang dibutuhkan.

Panduan ringkas: [QUICK_START.md](../QUICK_START.md).
