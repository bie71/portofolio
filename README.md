# ⚡ Habibi (Bie77) - Modern Engineering Portfolio

Website portofolio profesional dan modern karya **Habibi (Bie77)** yang dirancang dengan estetika *Anti-Slop UI*, nuansa gelap berkelas (*classy dark mode* & *clean light mode*), tipografi teknis presisi, serta efek kedalaman *parallax* dan *3D tilt interaction* berkinerja tinggi.

Aplikasi ini dibangun menggunakan arsitektur modern berbasis **Vue 3 (Composition API) + Vite**, dengan sistem token desain kustom dan integrasi **Tailwind CSS**. Dideploy secara otomatis ke **GitHub Pages** menggunakan GitHub Actions Workflow.

🌐 **Live Demo:** [https://bie71.github.io/portofolio/](https://bie71.github.io/portofolio/)

---

## 🚀 Fitur Unggulan & Pengalaman Pengguna (UX)

1. **Anti-Slop UI & Clean Typography:**
   - Menggunakan perpaduan font Google Fonts premium: **Plus Jakarta Sans** untuk keterbacaan teks utama yang elegan dan **JetBrains Mono** untuk aksen rekayasa, metrik, dan partikel kode.
   - Tanpa elemen dekoratif berlebih (*no visual clutter*); layout bento grid dan kartu interaktif yang fungsional dan terstruktur.

2. **Dua Tema Sempurna (Dark & Light Mode Toggle):**
   - **Mode Gelap (Default):** Menggunakan palet dasar `#090d16` dengan permukaan kartu `#0f172a` dan aksen Cyan (`#38bdf8`), Emerald (`#10b981`), serta Amber (`#f59e0b`).
   - **Mode Terang:** Latar putih bersih (`#f8fafc` & `#ffffff`) dengan kontras teks gelap tegas `#0f172a`. Nama **"Habibi"** di Hero section dirender tegas tanpa efek transparansi gradient yang memudar, sehingga huruf **"H"** terbaca sangat jelas dan tajam.
   - Header saat di-scroll dan Footer memiliki latar belakang yang konsisten (tidak mismatch hitam/gelap).
   - Preferensi tema disimpan otomatis di `localStorage` (`portfolio-theme`) dan mendeteksi preferensi sistem (`prefers-color-scheme`).

3. **Multi-Layer Parallax & 3D Depth Engine:**
   - **Hero Section:** Dilengkapi dekorasi geometris latar belakang, partikel kode artistik (`<CleanArchitecture />`, `sync.Mutex`, `WAL: PRAGMA`, `HTTP 200 OK`) yang melayang secara eksklusif di zona kanan sekitar kartu avatar tanpa menimpa teks judul profil.
   - **3D Card Tilt Interaction:** Kartu avatar hero dan kartu proyek merespons pergerakan kursor mouse pengguna secara real-time dengan sudut kemiringan perspektif 3D dan pantulan cahaya (*radial glow*).
   - **Typewriter Engine:** Menampilkan rotasi spesialisasi rekayasa secara dinamis (*Golang, Java 17, React Native, Node.js*).

4. **Katalog Proyek Terfilter & Deep-Dive Modal:**
   - Filter tab instan: **Semua Proyek**, **Golang**, **Java**, **Mobile & Offline**, serta **Web & Frontend**.
   - Menampilkan 10 proyek produksi autentik dengan tag teknologi dan tautan langsung ke repositori GitHub.
   - Komponen dialog modal `<dialog>` untuk melihat rincian arsitektur, modul terpakai, dan dokumentasi setiap proyek.

5. **Saluran Kontak Interaktif & Lokasi Domisili:**
   - Lokasi domisili resmi: **Serang - Banten**.
   - Fitur **Salin Email** instan ke clipboard dengan notifikasi toast reaktif.
   - Formulir kontak interaktif dengan validasi input (Nama, Email, Telepon/WhatsApp, Pesan) yang langsung terhubung ke Google Apps Script endpoint.

---

## 🛠️ Tech Stack & Ekosistem Teknologi

| Kategori | Teknologi | Deskripsi |
|---|---|---|
| **Frontend Framework** | **Vue 3** (v3.4+) | Composition API (`<script setup>`), Single-File Components (SFC), Reaktivitas Presisi |
| **Build Tool & Bundler** | **Vite** (v6+) | Fast HMR (Hot Module Replacement), Tree-shaking, Rollup-powered Production Bundling |
| **State Management** | **Pinia** (v2+) | Modular reactive store (`useSiteStore`, `useThemeStore`, `useToastStore`) |
| **Styling & Design Tokens** | **Tailwind CSS + Custom CSS Variables** | CSS Design Tokens (Dark & Light tokens, Glassmorphism, Ambient Gradients) |
| **Animations & Interactions**| **GSAP / Native Parallax Engine** | RequestAnimationFrame (rAF) lerp scroll, 3D tilt math, CSS Scroll-Driven Animations |
| **Runtime & Tooling** | **Node.js versi 24 (LTS)** | Runtime JavaScript modern dengan performa V8 engine terkini |
| **Deployment CI/CD** | **GitHub Actions** | Workflow otomatis deploy static artifacts ke GitHub Pages |

---

## 📁 Struktur Direktori Proyek

```text
portofolio/
├── .github/
│   └── workflows/
│       └── deploy.yml          # CI/CD GitHub Pages deploy workflow (Node 24)
├── public/
│   └── img/                    # Aset statis lokal (boy.png, avatar.png, logo.png)
│       ├── favicon/            # Favicon & Web Manifest icons
│       ├── foto/               # Screenshot & preview gambar proyek (10+ berkas)
│       └── icon/               # SVG icon (gmail, wa, location, dark/light mode)
├── src/
│   ├── assets/
│   │   ├── main.css            # Tailwind directives
│   │   └── styles.css          # CSS Tokens, Ambient Background, Dark/Light Themes
│   ├── components/
│   │   ├── AmbientBackground.vue   # Ambient glow & subtle grid canvas
│   │   ├── HeaderNav.vue           # Navbar, scroll progress, theme toggle, mobile drawer
│   │   ├── HeroSection.vue         # Parallax hero, 3D tilt avatar, code particles, typing
│   │   ├── AboutSection.vue        # Narrative bento grid, core pillars & values
│   │   ├── SkillsSection.vue       # 4 Category skills matrix with badges & pills
│   │   ├── PortfolioSection.vue    # Filterable project grid with 3D tilt cards
│   │   ├── ProjectModal.vue        # Accessible dialog modal for project deep-dive
│   │   ├── BlogSection.vue         # Curated technical articles & reading times
│   │   ├── ContactSection.vue      # Direct channels (Serang - Banten), copy email & contact form
│   │   ├── FooterSection.vue       # Site footer, location badge, back to top button
│   │   └── ToastNotification.vue   # Reactive toast notifications
│   ├── router/
│   │   └── index.js            # Vue Router configuration
│   ├── stores/
│   │   ├── site.js             # Store data proyek, keahlian, dan konten situs
│   │   ├── theme.js            # Store tema (light/dark) & localStorage sync
│   │   └── toast.js            # Store feedback notifikasi toast
│   ├── utils/
│   │   └── assets.js           # Helper resolver aset dengan base URL /portofolio/
│   ├── views/
│   │   ├── PublicLayout.vue    # Halaman utama portofolio
│   │   └── AdminDashboard.vue  # Dashboard konfigurasi konten lokal
│   ├── App.vue                 # Root Vue component
│   └── main.js                 # Entrypoint aplikasi Vue & Pinia
├── index.html                  # HTML template dengan Google Fonts & Open Graph meta
├── package.json                # Dependencies & script run commands
├── tailwind.config.js          # Konfigurasi Tailwind CSS
└── vite.config.js              # Konfigurasi Vite (base: '/portofolio/')
```

---

## 💻 Panduan Instalasi & Setup Lokal

### Prasyarat Sistem
Pastikan perangkat Anda telah terpasang:
- **Node.js**: Versi `24.x` (atau LTS `>= 20.x`)
- **npm**: Versi `10.x` atau yang lebih baru

Periksa versi Node.js dan npm di terminal Anda:
```bash
node -v
npm -v
```

### Langkah-Langkah Menjalankan Proyek

1. **Clone Repositori:**
   ```bash
   git clone https://github.com/bie71/portofolio.git
   cd portofolio
   ```

2. **Instalasi Dependensi:**
   ```bash
   npm install
   ```

3. **Jalankan Development Server:**
   ```bash
   npm run dev
   ```
   Aplikasi akan berjalan secara lokal di: `http://localhost:5173/portofolio/` (sesuai konfigurasi base path Vite).

4. **Build untuk Produksi:**
   Untuk mengompilasi dan mengoptimasi seluruh modul menjadi berkas statis siap pakai (minified CSS & JS, code splitting):
   ```bash
   npm run build
   ```
   Output berkas akan dihasilkan pada folder `./dist`.

5. **Pratinjau Hasil Build (Preview):**
   Uji hasil build produksi secara lokal sebelum melakukan commit atau push:
   ```bash
   npm run preview
   ```

---

## 🚢 Alur Deployment GitHub Pages (CI/CD)

Proyek ini telah dikonfigurasi dengan alur deployment otomatis melalui berkas [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).

Setiap kali branch `main` menerima perubahan (*push* atau *pull request merge*), GitHub Actions akan menjalankan langkah-langkah berikut:
1. Melakukan **Checkout** repositori.
2. Menyiapkan runtime **Node.js versi 24** dengan cache npm aktif.
3. Menjalankan perintah instalasi dependensi:
   ```bash
   npm install
   ```
4. Mengompilasi aplikasi ke folder produksi:
   ```bash
   npm run build
   ```
5. Mengunggah folder `./dist` sebagai *pages artifact*.
6. Mempublikasikan aplikasi secara otomatis ke **GitHub Pages** di URL:
   `https://bie71.github.io/portofolio/`

---

## 📝 Lisensi & Hak Cipta

Dibuat dengan ❤️ dan dedikasi oleh **Habibi (Bie77)**.  
Hak Cipta &copy; 2026 Habibi. Seluruh hak cipta dilindungi.
Lisensi: [MIT License](LICENSE).
