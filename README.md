# ⚡ Habibi (Bie77) - Modern Engineering Portfolio

Website portofolio profesional dan modern karya **Habibi (Bie77)** yang dirancang dengan estetika *Anti-Slop UI*, nuansa gelap berkelas (*classy dark mode* & *clean light mode*), tipografi teknis presisi, serta efek kedalaman *parallax* dan *3D tilt interaction* berkinerja tinggi.

Aplikasi ini dibangun menggunakan arsitektur modern berbasis **Vue 3 (Composition API) + Vite**, dengan sistem token desain kustom dan integrasi **Tailwind CSS**. Dideploy secara otomatis ke **GitHub Pages** menggunakan GitHub Actions Workflow.

🌐 **Live Demo:** [https://bie71.github.io/portofolio/](https://bie71.github.io/portofolio/)

---

## 🚀 Fitur Unggulan & Pengalaman Pengguna (UX)

1. **Anti-Slop UI & Clean Typography:**
   - Menggunakan perpaduan font Google Fonts premium: **Plus Jakarta Sans** untuk keterbacaan teks utama yang elegan dan **JetBrains Mono** untuk aksen rekayasa, metrik, dan partikel kode.
   - Tanpa elemen dekoratif berlebih (*no visual clutter*); layout bento grid dan kartu interaktif yang fungsional dan terstruktur.

2. **Dua Tema Sempurna (Dark & Light Mode Toggle) + Subtle Gradient & Grid:**
   - **Mode Gelap (Default):** Gradasi navy-slate tipis (`--bg-gradient`) dengan aksen radial Cyan/Violet/Emerald, grid blueprint halus (`rgba(148, 163, 184, 0.09)`), permukaan kartu `#0f172a`, dan aksen Cyan (`#38bdf8`), Emerald (`#10b981`), serta Amber (`#f59e0b`).
   - **Mode Terang:** Gradasi soft slate (`#f8fafc` → `#f1f7fe` → `#f5f3ff`) dengan tekstur grid tipis dan kontras teks gelap tegas `#0f172a`.
   - Header saat di-scroll dan Footer memiliki latar belakang yang konsisten.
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

6. **Dev Tools Workspace (`/tools`) — 86 Utilities (100% Client-Side & Zero Storage):**
   - **Privasi Terjamin (Zero Storage):** Seluruh proses berjalan 100% di memori browser tanpa `localStorage`, `sessionStorage`, `IndexedDB`, cookie, maupun upload ke server. Data sensitif otomatis hilang saat pindah tool, klik **Bersihkan Memori**, atau menutup tab.
   - **Top Launcher + `Ctrl+K` Quick Search + Floating Tooltip:** Canvas penuh lebar (`1700px`), navigasi 8 kategori yang bisa di-collapse, pencarian instan lintas 86 tools, dan lazy-loading per kategori agar halaman tetap ringan.
   - **8 Kategori Lengkap:**
     - **Format & Konversi (14 tools):** JSON Beautifier + Collapsible Tree, YAML Formatter, HTML Viewer & Beautifier (**Fullscreen**), Multi-Format (`JSON ↔ YAML / TOML / XML / CSV`), `.env ↔ JSON` (flat/nested), `CSV ↔ Markdown Table`, `INI ↔ JSON`, `Java .properties ↔ JSON`, `JSON → TS / Go / Rust Struct`, JSON Schema Generator & Validator, `Base64 ↔ File / Data URL`, `SQL INSERT / Tabel → JSON`, **SQL CRUD Generator** (SELECT/INSERT/UPDATE/DELETE/UPSERT dengan preset/custom clause), dan `cURL ↔ Fetch / Python / Go / Node / Java`.
     - **Developer Harian (17 tools):** Hex/Base64/URL Codec, JSONPath Tester, Regex Playground (match/group/replace), Diff Teks (line & word), Cron Parser (ID) & Builder, Case Converter, Text Line Utilities, Slug Generator, Lorem Ipsum (ID/EN), Hash Generator (MD5/SHA-1/256/512 single & batch), **UUID v4 / UUID v7 (RFC 9562) / ULID / NanoID**, Password Generator + Entropy, TOTP/2FA Authenticator (Web Crypto HMAC-SHA1), `.gitignore` Generator, `.editorconfig` & Prettier Generator, KLOC & Gzip Ratio, serta Escape/Unescape (HTML/JS/SQL/URL/Shell).
     - **Web & Network (9 tools):** **JWT Inspector, Signer & Verifier** (HS256/384/512 + live expiry countdown), **HTTP Client / Webhook Tester ala Postman** (auto-import **paste cURL**, Params/Headers/Body, badge status hijau/merah, Copy cURL), HTTP Header Parser, User-Agent Parser, URL Parser & Query Breakdown, Cookie Parser/Serializer, MIME Lookup, IPv4/CIDR Subnet Calculator, dan Common Port Reference.
     - **Data & Format Data (11 tools):** **Epoch Unix ↔ Tanggal Lokal** (bolak-balik dengan date-time picker detik, WIB/WITA/WIT, ISO lokal, & preset `+5m/+15m/+1j/+24j` untuk signature API), Timezone Converter, Number Base (BigInt), Byte Converter, Unit Converter, CSV Column Splitter, **Data Table Viewer** (Upload/Drop `.csv`, `.tsv`, `.json`, `.sql`, `.xls`, `.xlsx` via SheetJS + sort/filter + **Fullscreen Table** + export `.xlsx`/`.csv`), Markdown Table Generator, Markdown Live Preview (`marked + DOMPurify`), CSS Minifier/Prefixer Check, dan SVG Optimizer.
     - **Gambar & Media (11 tools — Canvas Lokal):** Base64 ↔ Image (**Fullscreen** + Content-Type Header + EXIF Metadata), Image Compress/Resize/Convert (WebP/JPEG/PNG), Crop/Rotate/Flip, Favicon & `site.webmanifest` Generator, Color Picker (5 Warna Dominan), EXIF Viewer & Stripper, Placeholder Image Generator, QR Code Generator (Text/URL/WiFi/vCard PNG/SVG), QR Reader (`jsQR`), Audio Trimmer → WAV 16-bit, dan GIF Frame Splitter.
     - **Generatif & Helper (7 tools):** Date & Age Calculator, Loan & Interest Calculator (Anuitas & Flat), Currency Converter (estimasi + kurs live opsional), BMI Calculator, Random Data Generator (ID), Mock Data dari JSON Schema, dan Dummy JSON API Builder.
     - **Keamanan Lokal (6 tools):** **Crypto Suite** (AES-GCM Encrypt/Decrypt dengan Secret Key + IV + AAD, SHA-256 / HMAC-SHA256, dan Diffie-Hellman **ECDH P-256/P-384** output Base64/Hex), Password Strength Checker (`zxcvbn`), Hash Compare (constant-time), Basic Auth Header Generator/Decoder, Config Diff & Secret Leak Scanner (`AKIA`, `ghp_`, `sk-`, `AIza`, JWT, Private Key, DB URL), dan URL Sanitizer.
     - **Kalkulator & Referensi (12 tools):** HTTP Status Code (ID), Git Cheatsheet, Docker Cheatsheet, Regex Cheatsheet, Keyboard Shortcuts (Win/Linux/macOS), Chmod Calculator, WCAG Color Contrast Checker, HEX ↔ RGB ↔ HSL, CSS Gradient, Box-Shadow, Border-Radius, dan Flexbox/Grid Playground.

7. **Tech News Radar (`/news`) — Auto-Update Setiap 2 Jam:**
   - Agregasi otomatis berita teknologi & keamanan siber dari **7 sumber kredibel**: **The Hacker News**, **BleepingComputer**, **Ars Technica**, **TechCrunch**, **MIT Technology Review**, **The Verge**, dan **Hacker News (YC)**.
   - Diperbarui otomatis via **GitHub Actions Cron (`0 */2 * * *`)** ke file statis `public/data/news.json` sehingga bebas CORS, loading instan, dan 100% berjalan di GitHub Pages.
   - Dilengkapi pencarian real-time, filter kategori (`Cybersecurity`, `AI & Innovation`, `Tech & Industry`, `Developer`), filter sumber, dan tombol muat ulang.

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
| **Tools & Media Engine** | **Web Crypto API, Canvas, SheetJS (`xlsx`), `exifr`, `qrcode`, `jsqr`, `zxcvbn`, `marked + DOMPurify`** | Pemrosesan kriptografi, media, dokumen, dan validasi 100% lokal di browser (lazy-loaded per kategori) |
| **News Aggregator** | **Node.js Fetch + `fast-xml-parser`** | Script `scripts/fetch-news.mjs` untuk menarik RSS & Hacker News API saat build / cron |
| **Deployment CI/CD** | **GitHub Actions (Push + Cron 2 jam)** | Auto-fetch berita, build + fallback `404.html`, dan deploy ke GitHub Pages |

---

## 📁 Struktur Direktori Proyek

```text
portofolio/
├── .github/
│   └── workflows/
│       └── deploy.yml          # CI/CD GitHub Pages + Cron auto-update berita tiap 2 jam
├── public/
│   ├── data/
│   │   └── news.json           # Feed berita statis hasil agregasi scripts/fetch-news.mjs
│   └── img/                    # Aset statis lokal (boy.png, avatar.png, logo.png)
│       ├── favicon/            # Favicon & Web Manifest icons
│       ├── foto/               # Screenshot & preview gambar proyek (10+ berkas)
│       └── icon/               # SVG icon (gmail, wa, location, dark/light mode)
├── scripts/
│   └── fetch-news.mjs          # Script Node.js fetcher RSS & Hacker News API
├── src/
│   ├── assets/
│   │   ├── main.css            # Tailwind directives
│   │   ├── styles.css          # CSS Tokens, Ambient Gradient & Grid, Dark/Light Themes
│   │   └── tools.css           # Shared stylesheet untuk seluruh modul /tools
│   ├── components/
│   │   ├── tools/              # 8 modul kategori lazy-loaded + ToolRegistry.js + JsonTreeNode.vue
│   │   ├── AmbientBackground.vue   # Ambient glow (3 layer) & blueprint grid canvas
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
│   │   └── index.js            # Vue Router (/, /tools, /news, /admin)
│   ├── stores/
│   │   ├── site.js             # Store data proyek, keahlian, dan konten situs
│   │   ├── theme.js            # Store tema (light/dark) & localStorage sync
│   │   └── toast.js            # Store feedback notifikasi toast
│   ├── utils/
│   │   └── assets.js           # Helper resolver aset dengan base URL
│   ├── views/
│   │   ├── PublicLayout.vue    # Halaman utama portofolio (/)
│   │   ├── ToolsPage.vue       # Dev Tools Workspace (/tools — 86 tools, zero storage)
│   │   ├── NewsPage.vue        # Tech News Radar (/news — auto-updated feed)
│   │   └── AdminDashboard.vue  # Dashboard konfigurasi konten lokal (/admin)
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

3. **Update Berita Tech & Security Secara Manual (Opsional):**
   ```bash
   npm run fetch:news
   ```
   Menarik artikel terbaru dari 7 sumber kredibel ke `public/data/news.json`.

4. **Jalankan Development Server:**
   ```bash
   npm run dev
   ```
   Aplikasi akan berjalan secara lokal di `http://localhost:5173/` (halaman utama `/`, Dev Tools `/tools`, dan Tech News `/news`).

5. **Build untuk Produksi:**
   Mengompilasi seluruh modul (termasuk code splitting per kategori tool dan salinan `dist/404.html` untuk SPA fallback GitHub Pages):
   ```bash
   npm run build
   ```
   Output berkas akan dihasilkan pada folder `./dist`.

6. **Pratinjau Hasil Build (Preview):**
   Uji hasil build produksi secara lokal sebelum melakukan commit atau push:
   ```bash
   npm run preview
   ```

---

## 🚢 Alur Deployment GitHub Pages (CI/CD)

Proyek ini telah dikonfigurasi dengan alur deployment otomatis melalui berkas [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).

Setiap kali branch `main` menerima perubahan (*push*), dijalankan manual (`workflow_dispatch`), atau sesuai jadwal cron **setiap 2 jam (`0 */2 * * *`)**, GitHub Actions akan menjalankan langkah-langkah berikut:
1. Melakukan **Checkout** repositori.
2. Menyiapkan runtime **Node.js versi 24** dengan cache npm aktif.
3. Menjalankan `npm install`.
4. Menjalankan `npm run fetch:news` untuk memperbarui `public/data/news.json` dari 7 sumber berita kredibel.
5. Menjalankan `npm run build` (termasuk membuat `dist/404.html` untuk SPA routing `/tools` & `/news`).
6. Mengunggah folder `./dist` sebagai *pages artifact* dan mempublikasikan otomatis ke **GitHub Pages**.

---

## 📝 Lisensi & Hak Cipta

Dibuat dengan ❤️ dan dedikasi oleh **Habibi (Bie77)**.  
Hak Cipta &copy; 2026 Habibi. Seluruh hak cipta dilindungi.
Lisensi: [MIT License](LICENSE).
