# ⚡ Habibi (Bie77) - Modern Engineering Portfolio

Website portofolio profesional dan modern karya **Habibi (Bie77)** yang dirancang dengan estetika *Anti-Slop UI*, nuansa gelap berkelas (*classy dark mode* & *clean light mode*), tipografi teknis presisi, serta efek kedalaman *parallax* dan *3D tilt interaction* berkinerja tinggi.

Aplikasi ini dibangun menggunakan arsitektur modern berbasis **Vue 3 (Composition API) + Vite**, dengan sistem token desain kustom dan integrasi **Tailwind CSS**. Dideploy secara otomatis ke **GitHub Pages** menggunakan GitHub Actions Workflow.

🌐 **Live Demo:** [https://www.idebox.my.id/](https://www.idebox.my.id/)  
💬 **Idebox Playground (Bun + Vue 3):** [https://playground.idebox.my.id/](https://playground.idebox.my.id/) ([repo](https://github.com/bie71/playground))  
🔌 **Live Utility API (Rust VPS):** [https://api.idebox.my.id/](https://api.idebox.my.id/) ([repo](https://github.com/bie71/idebox-api))  
📊 **Self-Hosted Status & Analytics:** [Uptime Kuma](https://status.idebox.my.id/) • [Umami](https://analytics.idebox.my.id/)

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

5. **Saluran Kontak Interaktif, Anti-Spam & Notifikasi Telegram:**
   - Lokasi domisili resmi: **Serang - Banten**.
   - Fitur **Salin Email** instan ke clipboard dengan notifikasi toast reaktif.
   - Formulir kontak interaktif dengan validasi input (Nama, Email, Telepon/WhatsApp, Pesan) yang terhubung ke **`POST https://api.idebox.my.id/v1/contact`** (Rust + PostgreSQL), dilengkapi **anti-spam honeypot + IP rate limit (5 req / 15 menit)** dan **notifikasi real-time ke Telegram Bot**.
   - **Gunanya:** Menggantikan Google Apps Script `no-cors` agar pesan benar-benar terverifikasi tersimpan di database VPS sendiri, terlindungi dari spam bot, dan langsung masuk ke Telegram saat ada tawaran/pesan baru.

6. **Dev Tools Workspace (`/tools`) — 107 Utilities (103 Lokal Zero-Storage + 4 Live Rust VPS API):**
   - **Privasi Terjamin (Zero Storage):** Seluruh 103 tool lokal berjalan 100% di memori browser tanpa `localStorage`, `sessionStorage`, `IndexedDB`, cookie, maupun upload ke server. Data sensitif otomatis hilang saat pindah tool, klik **Bersihkan Memori**, atau menutup tab.
   - **Top Launcher + `Ctrl+K` Quick Search + Floating Tooltip:** Canvas penuh lebar (`1700px`), navigasi 10 kategori yang bisa di-collapse, pencarian instan lintas 107 tools, dan lazy-loading per kategori agar halaman tetap ringan.
   - **10 Kategori Lengkap:**
     - **Format & Konversi (14 tools):** JSON Beautifier + Collapsible Tree, YAML Formatter, HTML Viewer & Beautifier (**Fullscreen**), Multi-Format (`JSON ↔ YAML / TOML / XML / CSV`), `.env ↔ JSON` (flat/nested), `CSV ↔ Markdown Table`, `INI ↔ JSON`, `Java .properties ↔ JSON`, `JSON → TS / Go / Rust Struct`, JSON Schema Generator & Validator, `Base64 ↔ File / Data URL`, `SQL INSERT / Tabel → JSON`, **SQL CRUD Generator** (SELECT/INSERT/UPDATE/DELETE/UPSERT dengan preset/custom clause), dan `cURL ↔ Fetch / Python / Go / Node / Java`.
     - **Developer Harian (17 tools):** Hex/Base64/URL Codec, JSONPath Tester, Regex Playground (match/group/replace), Diff Teks (line & word), Cron Parser (ID) & Builder, Case Converter, Text Line Utilities, Slug Generator, Lorem Ipsum (ID/EN), Hash Generator (MD5/SHA-1/256/512 single & batch), **UUID v4 / UUID v7 (RFC 9562) / ULID / NanoID**, Password Generator + Entropy, TOTP/2FA Authenticator (Web Crypto HMAC-SHA1), `.gitignore` Generator, `.editorconfig` & Prettier Generator, KLOC & Gzip Ratio, serta Escape/Unescape (HTML/JS/SQL/URL/Shell).
     - **Web & Network (9 tools):** **JWT Inspector, Signer & Verifier** (HS256/384/512 + live expiry countdown), **HTTP Client / Webhook Tester ala Postman** (auto-import **paste cURL**, Params/Headers/Body, badge status hijau/merah, Copy cURL), HTTP Header Parser, User-Agent Parser, URL Parser & Query Breakdown, Cookie Parser/Serializer, MIME Lookup, IPv4/CIDR Subnet Calculator, dan Common Port Reference.
     - **Data & Format Data (11 tools):** **Epoch Unix ↔ Tanggal Lokal** (bolak-balik dengan date-time picker detik, WIB/WITA/WIT, ISO lokal, & preset `+5m/+15m/+1j/+24j` untuk signature API), Timezone Converter, Number Base (BigInt), Byte Converter, Unit Converter, CSV Column Splitter, **Data Table Viewer** (Upload/Drop `.csv`, `.tsv`, `.json`, `.sql`, `.xls`, `.xlsx` via SheetJS + sort/filter + **Fullscreen Table** + export `.xlsx`/`.csv`), Markdown Table Generator, Markdown Live Preview (`marked + DOMPurify`), CSS Minifier/Prefixer Check, dan SVG Optimizer.
     - **Gambar & Media (11 tools — Canvas Lokal):** Base64 ↔ Image (**Fullscreen** + Content-Type Header + EXIF Metadata), Image Compress/Resize/Convert (WebP/JPEG/PNG), Crop/Rotate/Flip, Favicon & `site.webmanifest` Generator, Color Picker (5 Warna Dominan), EXIF Viewer & Stripper, Placeholder Image Generator, QR Code Generator (Text/URL/WiFi/vCard PNG/SVG), QR Reader (`jsQR`), Audio Trimmer → WAV 16-bit, dan GIF Frame Splitter.
     - **Generatif & Helper (7 tools):** Date & Age Calculator, Loan & Interest Calculator (Anuitas & Flat), Currency Converter (estimasi + kurs live opsional), BMI Calculator, Random Data Generator (ID), Mock Data dari JSON Schema, dan Dummy JSON API Builder.
     - **Keamanan Lokal (17 tools):** **Crypto Suite** (AES-GCM Encrypt/Decrypt dengan Secret Key + IV + AAD, SHA-256 / HMAC-SHA256, dan Diffie-Hellman **ECDH P-256/P-384** output Base64/Hex), **DH Encrypt & Decrypt (ECDH P-256 + AES-256-CBC)** (Decrypt cukup secret/private key + public key + payload, Encrypt plaintext + shared key; format `Base64(IV || ciphertext)` + mode Base64URL/query `_s_`/`_p_`/`_e_`), **Decrypt Cusparam** (AES-CBC hex `IV-ciphertext` 2 lapis + mode Base64 `/_`), **Decrypt Hex AES-CBC & Signature Builder** (`token|unix_micro`, `email|name|groups|unix_micro`, token string), **Decrypt Signature** (AES-256-CBC `/_` & IdToken superapp), **Enc/Dec Auth Token** (Bearer token + `GenerateResponseToken`), **Enc/Dec Signature Time** (`x-signature-key` ISO UTC), **Encrypt NIK** (RSA PKCS#1 v1.5 dengan public key PEM milikmu, tanpa hardcode), **GCM Enc/Dec** (standard nonce 12 + custparam nonce 16 dua lapis + validasi timestamp), **Orbit Reference MD5 Brute-Force** (MSISDN / `ID\|MSISDN` dengan progress & stop), **FCM / Firebase OAuth Token Generator** (JWT RS256 + tukar access token Google), **Sanctum Token Helper** (SHA-256, `apiKey`, SQL, payload JSON, cURL), Password Strength Checker (`zxcvbn`), Hash Compare (constant-time), Basic Auth Header Generator/Decoder, Config Diff & Secret Leak Scanner (`AKIA`, `ghp_`, `sk-`, `AIza`, JWT, Private Key, DB URL), dan URL Sanitizer.
     - **Kalkulator & Referensi (12 tools):** HTTP Status Code (ID), Git Cheatsheet, Docker Cheatsheet, Regex Cheatsheet, Keyboard Shortcuts (Win/Linux/macOS), Chmod Calculator, WCAG Color Contrast Checker, HEX ↔ RGB ↔ HSL, CSS Gradient, Box-Shadow, Border-Radius, dan Flexbox/Grid Playground.
     - **PDF Studio (5 tools — 100% Lokal di Browser):** **Merge & Organize PDF** (gabung multi-PDF, drag urutan halaman, rotate, duplikat, hapus + thumbnail render), **Split PDF** (per rentang `1-3, 5` atau pisah per halaman jadi ZIP), **PDF ↔ Gambar** (PDF ke PNG/JPG/WebP per DPI 72–300 + ZIP, dan gambar ke PDF A4/Letter/auto), **Watermark, Nomor Halaman & Metadata** (watermark teks dengan opasitas, nomor halaman 6 posisi & 3 format, baca/ubah/hapus metadata Title/Author/Subject/Keywords), dan **Ekstrak Teks** (per halaman via pdf.js `getTextContent`, deteksi halaman tanpa text-layer, download `.txt`). Engine: `pdf-lib` + `pdfjs-dist` + `fflate`, worker di-bundle via `public/` (bundler-safe).
     - **Live API — Rust VPS (4 tools via `api.idebox.my.id`):** **Live SSL / DNS / HTTP Inspector** (handshake TLS, A/AAAA lookup, redirect hops & security headers), **Live Webhook Inspector / Request Bin** (tangkap & inspeksi webhook real-time dengan auto-refresh), **URL Shortener & Click Stats** (`https://api.idebox.my.id/s/<kode>`), dan **Burn-After-Reading Secret Share** (`/secret/:id` — enkripsi **AES-256-GCM** di browser, server PostgreSQL hanya simpan ciphertext yang otomatis terhapus permanen setelah 1x dibuka atau saat TTL habis; berguna untuk kirim `.env`, API key, atau password tanpa meninggalkan jejak di chat).

7. **Tech News Radar (`/news`) — Live API Rust VPS (Cache 15 Menit):**
   - Agregasi paralel berita teknologi & keamanan siber dari **7 sumber kredibel**: **The Hacker News**, **BleepingComputer**, **Ars Technica**, **TechCrunch**, **MIT Technology Review**, **The Verge**, dan **Hacker News (YC)**.
   - Mengambil data secara live dari **`https://api.idebox.my.id/v1/news`** (Rust Axum + cache 15 menit) dengan fallback otomatis ke file statis `public/data/news.json`.
   - Dilengkapi pencarian real-time, filter kategori (`Cybersecurity`, `AI & Innovation`, `Tech & Industry`, `Developer`), filter sumber, dan tombol muat ulang.

8. **Dokumentasi Terintegrasi (`/docs`) & Grouping Menu Navigasi Dropdown:**
   - **Halaman `/docs`:** Menyajikan dokumentasi arsitektur, tech stack, panduan tools, infrastruktur VPS, dan panduan fitur dalam format Markdown dengan Daftar Isi (TOC) yang dimuat langsung dari `idebox-api` (`GET /v1/docs`).
   - **Menu Grouping Dropdown (`HeaderNav.vue` & `FooterSection.vue`):** Item navigasi mendukung sub-menu (`children`) agar halaman integrasi `idebox-api` (**Tools**, **News**, **Docs**, **Playground**) tertata rapi dalam dropdown **Idebox** di desktop maupun accordion di mobile drawer, tanpa memenuhi navbar.

9. **Idebox Playground ([`playground.idebox.my.id`](https://playground.idebox.my.id/)):**
   - Aplikasi sosial media terpisah berbasis **Bun + Vue 3** yang mewarisi sistem desain & sinkronisasi menu dari portofolio (`GET /v1/site/config`).
   - Pengunjung publik dapat membaca feed (*read-only*), sedangkan akun **Google Sign-In** dapat membuat post teks, *styled text* (kartu warna ala Facebook), upload gambar ke Google Drive / MinIO, memberi 5 jenis reaction, membuat/mengedit/menghapus komentar, serta memakai **Inbox chat pribadi khusus teman mutual** (teks, gambar, foto sekali lihat/view-once, notifikasi pesan baru + suara).

10. **Default 404 Page Not Found (`/:pathMatch(.*)*`):**
   - Menampilkan halaman 404 yang serasi (dark/light mode) saat pengunjung membuka URL yang tidak tersedia, lengkap dengan info path yang diminta serta tombol kembali ke Beranda, Dev Tools, dan Tech News (kompatibel dengan GitHub Pages `404.html` & SPA fallback VPS).

11. **Dashboard Management CMS (`/_manage-data`) + Monitoring Playground & Media Storage CRUD (Google Drive / MinIO):**
   - **Full Section CMS & Menu Dropdown Editor:** Seluruh konten halaman (Hero, Tentang Saya & kartu Bento, Keahlian Teknis, Portofolio & filter kategori, Blog, Kontak, Menu Navigasi termasuk **sub-menu dropdown & urutan**, Brand/Favicon, dan Footer) dapat diedit langsung dari Dashboard dan tersimpan ke PostgreSQL (`idebox-api`).
   - **Tab Monitoring Playground:** Melihat daftar user Google yang terdaftar (foto profil, nama, email, status), filter & lihat seluruh postingan user, melihat jumlah & **siapa saja yang memberi like/reaction**, melihat daftar komentar, memblokir/mengaktifkan akun user, serta menghapus post/komentar bermasalah.
   - **Auto-Hide Saat Kosong:** Jika seluruh isi suatu section dihapus/dikosongkan, tampilan section maupun menu navigasinya di Header & Footer otomatis ikut disembunyikan.
   - **Media Storage & CRUD (Google Drive / MinIO):** Tab **Media Storage** untuk melihat status konfigurasi aktif serta mengubah konfigurasi MinIO/Google Drive langsung dari dashboard—termasuk **Inbox Prefix** (MinIO) dan **Inbox Folder ID** (Google Drive) untuk folder media Inbox chat pribadi Playground—(tersimpan terenkripsi di `idebox-api`, fallback ke env lewat tombol Reset ke ENV), lalu mengunggah file umum apa saja (gambar, favicon, icon, SVG, PDF, arsip — maks 25 MB) ke Google Drive atau MinIO melalui `idebox-api` (label backend mengikuti `storage` dari `/v1/media/status`), lengkap dengan preview, pencarian, *rename*, salin URL proxy (`https://api.idebox.my.id/v1/media/{id}`), hapus, serta tombol **Upload** cepat pada field Gambar Hero, Proyek, Blog, dan Favicon dinamis (tanpa mengganggu file aset existing).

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
| **Live Backend API** | **Rust (Axum + PostgreSQL + rustls)** | Layanan [`idebox-api`](https://github.com/bie71/idebox-api) di Podman Quadlet (`api.idebox.my.id`) untuk SSL/DNS/HTTP Inspector, Webhook Bin, Shortlink, Contact + Telegram, Burn-After-Reading Secret, & Live News |
| **Analytics & Monitoring** | **Umami + Uptime Kuma v2** | Self-hosted di VPS via Podman Quadlet (`analytics.idebox.my.id` & `status.idebox.my.id`) |
| **Deployment CI/CD** | **GitHub Actions (Push / Manual)** | Auto-fetch fallback `news.json`, build + `404.html`, dan deploy ke GitHub Pages (`www.idebox.my.id`) |

---

## 📁 Struktur Direktori Proyek

```text
portofolio/
├── .github/
│   └── workflows/
│       └── deploy.yml          # CI/CD GitHub Pages (build + deploy job terpisah)
├── public/
│   ├── data/
│   │   └── news.json           # Fallback statis feed berita hasil scripts/fetch-news.mjs
│   └── img/                    # Aset statis lokal (boy.png, avatar.png, logo.png, bg.png, profile.png)
│       ├── clients/            # Logo klien (SVG)
│       ├── favicon/            # Favicon & Web Manifest icons
│       ├── foto/               # Screenshot & preview gambar proyek
│       ├── icon/               # SVG icon (gmail, wa, location, dark/light mode)
│       └── loading/            # Aset loading
├── scripts/
│   └── fetch-news.mjs          # Script Node.js fetcher RSS & Hacker News API
├── src/
│   ├── assets/
│   │   ├── admin.css           # Stylesheet Dashboard Admin (/_manage-data)
│   │   ├── main.css            # Tailwind directives
│   │   ├── styles.css          # CSS Tokens, Ambient Gradient & Grid, Dark/Light Themes
│   │   └── tools.css           # Shared stylesheet untuk seluruh modul /tools
│   ├── components/
│   │   ├── admin/
│   │   │   ├── AdminHeader.vue     # Header Dashboard Admin
│   │   │   ├── AdminLogin.vue      # Form login admin
│   │   │   ├── AdminSidebar.vue    # Sidebar navigasi tab admin
│   │   │   ├── adminTabs.js        # Daftar & konfigurasi tab admin
│   │   │   └── tabs/               # 11 tab admin (Docs, Inbox, Logs, Media, Playground, Portfolio, Profile, Settings, Skills, Users, Vps)
│   │   ├── tools/
│   │   │   ├── ToolRegistry.js     # Registry & kategori tools lazy-loaded
│   │   │   ├── JsonCodeEditor.vue  # Editor JSON tools
│   │   │   ├── JsonCodeView.vue    # Viewer JSON tools
│   │   │   ├── JsonTreeNode.vue    # Node tree JSON tools
│   │   │   ├── jsonHighlight.js    # Syntax highlight JSON
│   │   │   ├── useToolCopy.js      # Composable copy-to-clipboard tools
│   │   │   └── Tool*.vue           # Modul tool (CalcReference, DataFormat, DevDaily, FormatConvert, GenerativeHelper, ImageMedia, LiveApi, SecurityLocal, WebNetwork)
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
│   ├── composables/
│   │   └── admin/                  # Composables Dashboard Admin (adminApi, adminFormat, useAdminAuth, Config, Docs, Inbox, Logs, Media, Playground, Users, Vps)
│   ├── config/
│   │   └── api.js              # Konfigurasi base URL & helper API backend
│   ├── constants/
│   │   └── navigation.js       # Konstanta item & grup navigasi
│   ├── router/
│   │   └── index.js            # Vue Router (/, /tools, /news, /docs, /_manage-data, /secret/:id, 404 fallback)
│   ├── stores/
│   │   ├── site.js             # Store data proyek, keahlian, navigasi dropdown & konten situs
│   │   ├── theme.js            # Store tema (light/dark) & localStorage sync
│   │   └── toast.js            # Store feedback notifikasi toast
│   ├── utils/
│   │   ├── assets.js           # Helper resolver aset dengan base URL
│   │   └── secretCrypto.js     # Web Crypto AES-256-GCM helper untuk Burn-After-Reading Secret
│   ├── views/
│   │   ├── PublicLayout.vue    # Halaman utama portofolio (/)
│   │   ├── ToolsPage.vue       # Dev Tools Workspace (/tools — 102 tools: 98 lokal + 4 Live API)
│   │   ├── NewsPage.vue        # Tech News Radar (/news — live via api.idebox.my.id/v1/news)
│   │   ├── DocsPage.vue        # Halaman Dokumentasi Markdown (/docs — live via api.idebox.my.id/v1/docs)
│   │   ├── SecretViewPage.vue  # Halaman penerima Burn-After-Reading Secret (/secret/:id)
│   │   ├── NotFoundPage.vue    # Default halaman 404 untuk path yang tidak tersedia
│   │   └── AdminDashboard.vue  # Dashboard manajemen (/_manage-data — CMS, menu dropdown, Playground monitor, Media Storage, Docs)
│   ├── App.vue                 # Root Vue component
│   └── main.js                 # Entrypoint aplikasi Vue & Pinia
├── index.html                  # HTML template dengan Google Fonts, Open Graph, & Umami Analytics
├── LICENSE                     # Lisensi proyek
├── package.json                # Dependencies & script run commands
├── postcss.config.js           # Konfigurasi PostCSS/Tailwind
├── tailwind.config.js          # Konfigurasi Tailwind CSS
└── vite.config.js              # Konfigurasi Vite (base: '/')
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

Setiap kali branch `main` menerima perubahan (*push*) atau dijalankan manual (`workflow_dispatch`), GitHub Actions akan menjalankan 2 job (`build` → `deploy`):
1. Melakukan **Checkout** repositori.
2. Menyiapkan runtime **Node.js versi 24** dengan cache npm aktif.
3. Menjalankan `npm install`.
4. Menjalankan `npm run fetch:news` untuk memperbarui fallback statis `public/data/news.json`.
5. Menjalankan `npm run build` (termasuk membuat `dist/404.html` untuk SPA routing `/tools` & `/news`).
6. Mengunggah folder `./dist` via `actions/upload-pages-artifact@v5` dan mempublikasikan otomatis ke **GitHub Pages** (`https://www.idebox.my.id/`) via `actions/deploy-pages@v5`.

---

## 📝 Lisensi & Hak Cipta

Dibuat dengan ❤️ dan dedikasi oleh **Habibi (Bie77)**.  
Hak Cipta &copy; 2026 Habibi. Seluruh hak cipta dilindungi.
Lisensi: [MIT License](LICENSE).
