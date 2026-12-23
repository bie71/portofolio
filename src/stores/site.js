import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { resolveAssetUrl } from '../utils/assets';
import { API_BASE, ARCADE_URL, PLAYGROUND_URL } from '../config/api';

export const hasText = (val) => typeof val === 'string' && val.trim().length > 0;

export const defaultSiteData = {
  brand: {
    name: 'Bie77',
    sub: 'dev',
    status: 'Open for Work',
    headerCtaText: '',
    headerCtaTarget: 'contact',
    logo: 'img/logo.png',
    favicon: '',
    playgroundFavicon: '',
  },
  navLinks: [
    { id: 'hero', label: 'Beranda', href: '#hero', to: '', children: [] },
    { id: 'about', label: 'Tentang', href: '#about', to: '', children: [] },
    { id: 'skills', label: 'Keahlian', href: '#skills', to: '', children: [] },
    { id: 'portfolio', label: 'Proyek', href: '#portfolio', to: '', children: [] },
    { id: 'blog', label: 'Blog', href: '#blog', to: '', children: [] },
    {
      id: 'idebox',
      label: 'Idebox',
      href: '',
      to: '',
      children: [
        { id: 'tools', label: 'Tools', href: '', to: '/tools' },
        { id: 'news', label: 'News', href: '', to: '/news' },
        { id: 'docs', label: 'Docs', href: '', to: '/docs' },
        { id: 'playground', label: 'Playground', href: PLAYGROUND_URL, to: '' },
        { id: 'arcade', label: 'Arcade', href: ARCADE_URL, to: '' },
      ],
    },
    { id: 'contact', label: 'Kontak', href: '#contact', to: '', children: [] },
  ],
  socials: [
    { id: 'github', label: 'GitHub', url: 'https://github.com/bie71', icon: 'github' },
    { id: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/in/77habibi/', icon: 'linkedin' },
    { id: 'instagram', label: 'Instagram', url: 'https://instagram.com/biie.7', icon: 'instagram' },
  ],
  hero: {
    badge: '⚡ Software Engineer • Backend & Mobile',
    greeting: 'Halo Semua 👋, Saya',
    name: 'Habibi',
    rolePrefix: 'Fokus Rekayasa:',
    roles: ['Software Engineer', 'Backend Engineer', 'Mobile Developer'],
    typingRoles: [
      'Golang • Fiber & Gorm',
      'Java 17 • Spring Boot 3',
      'React Native • SQLite WAL',
      'Node.js • Clean Architecture',
    ],
    subtitle: 'Membangun aplikasi mobile offline-first dan sistem backend tangguh.',
    description:
      'Membangun aplikasi mobile offline-first, sistem pelacakan lokasi real-time, dan arsitektur backend tangguh berskala produksi yang siap mendukung pertumbuhan bisnis Anda.',
    cta: {
      text: 'Hubungi via Email',
      href: 'mailto:bie77.habibi@gmail.com?subject=Tawaran%20Kolaborasi',
      icon: 'img/icon/gmail.svg',
    },
    secondaryCta: {
      text: 'Lihat Proyek Pilihan',
      href: '#portfolio',
    },
    githubCta: {
      text: 'GitHub',
      href: 'https://github.com/bie71',
    },
    heroImage: 'img/boy.png',
    backgroundShapeColor: '#0ea5e9',
    avatar: 'img/boy.png',
    scrollHint: 'Gulir ke bawah',
    codeChips: ['<CleanArchitecture />', 'sync.Mutex', 'WAL: PRAGMA', 'HTTP 200 OK'],
    stats: [
      { number: '10+', label: 'Proyek Produksi' },
      { number: '4+', label: 'Tech Stack Utama' },
      { number: '100%', label: 'Clean Architecture' },
    ],
    floatingBadges: [
      {
        id: 'badge-1',
        title: 'Backend Architect',
        sub: 'Golang Fiber & Spring Boot',
        type: 'top-left',
        icon: 'server',
      },
      {
        id: 'badge-2',
        title: 'Offline-First Mobile',
        sub: 'React Native & SQLite WAL',
        type: 'bottom-right',
        icon: 'mobile',
      },
      {
        id: 'badge-3',
        title: 'Clean Architecture',
        sub: 'Domain Driven & Modular',
        type: 'bottom-left',
        icon: 'box',
      },
    ],
  },
  about: {
    tag: 'Tentang Saya',
    title: 'Tentang Saya',
    heading: 'Menghubungkan Ide Bisnis dengan Solusi Perangkat Lunak',
    subtitle:
      'Membangun sistem perangkat lunak yang tidak hanya berfungsi di demo, tetapi tahan banting di lingkungan produksi dengan beban nyata dan konektivitas dinamis.',
    description:
      'Saya adalah Software Engineer yang berdedikasi membangun aplikasi web dan mobile berskala produksi. Dengan spesialisasi di Golang, Node.js, Java, dan React Native, saya merancang arsitektur aplikasi bersih (Clean Architecture), sistem sinkronisasi asinkron, pelacakan lokasi real-time, serta basis data offline-first yang andal untuk menyelesaikan masalah bisnis nyata.',
    narrativeHeading: 'Filosofi Rekayasa & Dedikasi Kualitas',
    narrativeParagraphs: [
      'Saya adalah Software Engineer yang berdedikasi membangun aplikasi web dan mobile berskala produksi. Dengan spesialisasi di Golang, Node.js, Java, dan React Native, saya merancang arsitektur aplikasi bersih (Clean Architecture), sistem sinkronisasi asinkron, pelacakan lokasi real-time, serta basis data offline-first yang andal untuk menyelesaikan masalah bisnis nyata.',
      'Saya percaya bahwa kode yang baik adalah kode yang mudah dipelihara, diuji secara komprehensif, dan hemat alokasi memori. Dari penanganan status transaksi perbankan hingga kompresi berkas native Rust berkecepatan milidetik, setiap baris kode dirancang untuk keandalan jangka panjang.',
    ],
    collaborationIcon: '🤝',
    friendTitle: 'Mari Berkolaborasi',
    friendDescription:
      'Apakah Anda memiliki ide produk baru, membutuhkan pengembang untuk memperkuat tim inti, atau sekadar ingin berdiskusi teknis seputar arsitektur sistem? Saya terbuka untuk diskusi.',
    collaborationTitle: 'Mari Berkolaborasi',
    collaborationDesc:
      'Apakah Anda memiliki ide produk baru, membutuhkan pengembang untuk memperkuat tim inti, atau sekadar ingin berdiskusi teknis seputar arsitektur sistem? Saya terbuka untuk diskusi.',
    bentoFeatures: [
      {
        id: 'feature-1',
        title: 'Backend Architecture',
        desc: 'Desain RESTful API berkinerja tinggi dengan Golang (Fiber, Gorm) dan Java 17 Spring Boot 3, lengkap dengan isolasi layer domain, service, dan repository.',
        tags: ['Go Fiber', 'Spring Boot 3', 'Clean Arch'],
        icon: 'server',
        color: '#38bdf8',
      },
      {
        id: 'feature-2',
        title: 'Offline-First Mobile',
        desc: 'Aplikasi mobile React Native & Expo dengan database lokal SQLite Write-Ahead Logging (WAL), background sync 2 arah, dan pelacakan GPS real-time.',
        tags: ['React Native', 'SQLite WAL', 'Native Rust'],
        icon: 'smartphone',
        color: '#10b981',
      },
      {
        id: 'feature-3',
        title: 'Data & Realtime Systems',
        desc: 'Manajemen relasional PostgreSQL, Supabase Realtime WebSocket, Redis caching untuk latensi rendah, serta antrean pesan RabbitMQ.',
        tags: ['PostgreSQL', 'Supabase', 'Redis'],
        icon: 'database',
        color: '#f59e0b',
      },
      {
        id: 'feature-4',
        title: 'Testing & DevOps Readiness',
        desc: 'Disiplin unit testing dengan JUnit 5 & Jest, orkestrasi kontainerisasi Docker Compose, serta dokumentasi interaktif OpenAPI / Swagger UI.',
        tags: ['Docker', 'JUnit 5', 'Swagger UI'],
        icon: 'check',
        color: '#a855f7',
      },
    ],
  },
  skills: {
    tag: 'Keahlian Teknis',
    title: 'Teknologi & Perangkat Lunak',
    subtitle:
      'Perangkat kerja teruji yang secara aktif saya gunakan untuk memecahkan tantangan rekayasa harian.',
    categories: [
      {
        id: 'backend',
        title: 'Backend & Arsitektur',
        icon: 'code',
        skills: [
          { name: 'Golang', badge: 'Fiber • Gorm' },
          { name: 'Java 17', badge: 'Spring Boot 3 • JPA' },
          { name: 'Node.js', badge: 'Express • Hapi' },
          { name: 'Clean Architecture', badge: 'SOLID • DDD' },
          { name: 'RESTful API Design', badge: 'OpenAPI / Swagger' },
          { name: 'Message Queue', badge: 'RabbitMQ' },
        ],
      },
      {
        id: 'mobile',
        title: 'Mobile & Offline-First',
        icon: 'mobile',
        skills: [
          { name: 'React Native', badge: 'Expo SDK 57' },
          { name: 'Embedded Database', badge: 'SQLite WAL Mode' },
          { name: 'Native Rust Bridge', badge: 'Fast Compression' },
          { name: 'GIS & Mapping', badge: 'LeafletJS • OSRM API' },
          { name: 'Background Service', badge: 'GPS Location Tracking' },
          { name: 'Cloud Sync', badge: 'Google Drive & Sheets' },
        ],
      },
      {
        id: 'database',
        title: 'Database & Infrastruktur',
        icon: 'database',
        skills: [
          { name: 'PostgreSQL', badge: 'Indexing & Schema' },
          { name: 'Supabase', badge: 'Realtime & Auth' },
          { name: 'Redis', badge: 'In-Memory Caching' },
          { name: 'Docker', badge: 'Docker Compose' },
          { name: 'Git & GitHub', badge: 'Version Control' },
          { name: 'Testing', badge: 'JUnit 5 • Postman' },
        ],
      },
      {
        id: 'frontend',
        title: 'Web & Frontend Interaktif',
        icon: 'globe',
        skills: [
          { name: 'Vue 3', badge: 'Composition API' },
          { name: 'Vite', badge: 'Build Tooling' },
          { name: 'Tailwind CSS', badge: 'Utility Styling' },
          { name: 'Modern JavaScript', badge: 'ESNext • Async/Await' },
          { name: 'GSAP & CSS Motion', badge: 'High Performance' },
          { name: 'Semantic Web', badge: 'Accessibility & SEO' },
        ],
      },
    ],
  },
  portfolio: {
    tag: 'Portofolio Pilihan',
    title: 'Rekayasa Nyata & Solusi Produksi',
    subtitle:
      'Koleksi implementasi sistem backend berskala tinggi, aplikasi mobile offline-first, dan antarmuka web interaktif yang telah diuji di lingkungan sebenarnya.',
    categories: [
      { id: 'all', label: 'Semua Proyek' },
      { id: 'rust', label: 'Rust & Infra' },
      { id: 'go', label: 'Golang' },
      { id: 'java', label: 'Java' },
      { id: 'mobile', label: 'Mobile & Offline' },
      { id: 'web', label: 'Web & Frontend' },
    ],
    items: [
      {
        id: 'project-12',
        title: 'Idebox Playground (Bun Social Space)',
        category: 'web',
        categoryLabel: 'Bun • Vue 3 Social',
        image: 'img/foto/idebox-playground.svg',
        description:
          'Ruang sosial media ringan berbasis Bun + Vue 3 + Tailwind CSS yang mewarisi sistem desain portofolio dan ditenagai idebox-api. Mendukung akses publik read-only, login wajib akun Google (GIS), posting teks/styled-text/foto ke Google Drive / MinIO (anti-spam & magic-bytes check), 5 reaction, komentar editable, infinite scroll, serta monitoring & moderasi dari Admin Dashboard.',
        tags: ['Bun', 'Vue 3', 'Tailwind CSS', 'Google Sign-In', 'Google Drive / MinIO', 'idebox-api'],
        link: 'https://github.com/bie71/playground',
      },
      {
        id: 'project-11',
        title: 'Idebox API (Rust Backend & Infra)',
        category: 'rust',
        categoryLabel: 'Rust • Axum & Podman',
        image: 'img/foto/idebox-api.svg',
        description:
          'Backend API produksi ultra-ringan berbasis Rust (Axum 0.8 + Tokio + SQLx PostgreSQL 16 + rustls) yang menggerakkan api.idebox.my.id. Menyediakan Live SSL/DNS/HTTP Inspector (SSRF guard), Webhook Request Bin, URL Shortener, Burn-After-Reading Secret Share (Zero-Knowledge), News Aggregator, Contact + Telegram Bot, Argon2id Auth/RBAC, serta CMS Site & Docs dengan auto-deploy CI/CD ke Podman Quadlet.',
        tags: ['Rust', 'Axum 0.8', 'PostgreSQL 16', 'Podman Quadlet', 'GitHub Actions', 'Caddy'],
        link: 'https://github.com/bie71/idebox-api',
      },
      {
        id: 'project-10',
        title: 'Spring Boot PostgreSQL CRUD',
        category: 'java',
        categoryLabel: 'Java • Enterprise',
        image: 'img/foto/springboot-crud.jpg',
        description:
          'Aplikasi REST API CRUD Produk Toko berbasis Spring Boot 3, Spring Data JPA, database PostgreSQL, containerization Docker Compose, serta dokumentasi interaktif Swagger UI. Dirancang dengan pola arsitektur layer (Controller, Service, Repository) serta penanganan validasi dan HTTP status code presisi.',
        tags: ['Spring Boot 3', 'Java 17', 'PostgreSQL', 'Docker Compose', 'Swagger UI', 'Spring Data JPA'],
        link: 'https://github.com/bie71/springboot-crud',
      },
      {
        id: 'project-9',
        title: 'NexusBank CLI',
        category: 'java',
        categoryLabel: 'Java • OOP CLI',
        image: 'img/foto/nexusbank-cli.jpg',
        description:
          'Aplikasi perbankan Command-Line Interface (CLI) berbasis Java 17 & OOP murni. Dilengkapi kustom exception handling (InsuffientBalanceException, AccountNotFoundException), unit testing menggunakan JUnit 5, dan enkapsulasi file persistence JSON dengan pustaka Jackson.',
        tags: ['Java 17', 'OOP', 'JUnit 5', 'Jackson JSON', 'Maven', 'CLI Architecture'],
        link: 'https://github.com/bie71/java-nexusBank-cli',
      },
      {
        id: 'project-3',
        title: 'Application Game Store',
        category: 'go',
        categoryLabel: 'Golang • Clean Arch',
        image: 'img/foto/Game-store.png',
        description:
          'Aplikasi backend pengelola kupon dan voucher game otomatis dengan implementasi arsitektur bersih (Clean Architecture). Menyediakan logika pembuatan prefix kode fleksibel, kriteria persentase diskon, batas kuota transaksi, dan minimum pembelian.',
        tags: ['Golang', 'Clean Architecture', 'PostgreSQL', 'Gorm', 'Domain Driven'],
        link: 'https://github.com/bie71/assignment-final-project',
      },
      {
        id: 'project-4',
        title: 'eMeeting - Room Booking System',
        category: 'go',
        categoryLabel: 'Golang • Cloud Fiber',
        image: 'img/foto/emeeting.png',
        description:
          'Sistem pemesanan ruang rapat tangguh dengan framework Fiber di Golang, integrasi Supabase Database berkecepatan tinggi, manajemen konfigurasi environment terisolasi via Viper, dan dokumentasi Swagger UI otomatis.',
        tags: ['Golang', 'Fiber', 'Supabase', 'Swagger', 'Postman', 'Viper Config'],
        link: 'https://github.com/bie71/e-meeting',
      },
      {
        id: 'project-8',
        title: 'OrderLite',
        category: 'mobile',
        categoryLabel: 'Mobile • Native Rust Bridge',
        image: 'img/foto/orderlite.png',
        description:
          'Aplikasi pencatatan pesanan & katalog produk offline-first dengan modul kompresi gambar native Rust milidetik, generator ekspor resi pengiriman PNG instan, serta integrasi pencadangan data Google Drive REST API dengan OAuth2.',
        tags: ['React Native', 'Expo', 'SQLite WAL', 'Native Rust Bridge', 'Google Drive REST API'],
        link: 'https://github.com/bie71/order-lite',
      },
      {
        id: 'project-6',
        title: 'KumpulKuy Meetup Coordinator',
        category: 'mobile',
        categoryLabel: 'Mobile • Realtime GPS',
        image: 'img/foto/kumpulkuy.png',
        description:
          'Platform koordinasi janji temu dan rute konvoi real-time terintegrasi LeafletJS Map, routing jalan OSRM, pelacakan GPS di latar belakang (background location tracking), dan obrolan grup interaktif dengan status centang baca (✓✓).',
        tags: ['React Native', 'Expo SDK 57', 'Supabase Realtime', 'LeafletJS', 'OSRM API'],
        link: 'https://github.com/bie71/kumpulkuy',
      },
      {
        id: 'project-5',
        title: 'Gudang App',
        category: 'mobile',
        categoryLabel: 'Mobile • Offline Inventory',
        image: 'img/foto/gudang-app.png',
        description:
          'Aplikasi manajemen inventori offline-first untuk toko retail dan pergudangan dengan progres stok visual dinamis, kalkulator estimasi profit cerdas, sinkronisasi asinkron 2 arah Google Sheets, serta pembuatan laporan PDF dan CSV langsung di perangkat.',
        tags: ['React Native', 'Expo', 'SQLite', 'Google Sheets Sync', 'PDF Export'],
        link: 'https://github.com/bie71/gudang-app',
      },
      {
        id: 'project-2',
        title: 'Open Music API',
        category: 'web',
        categoryLabel: 'Node.js • Event-Driven',
        image: 'img/foto/Open-music-api.png',
        description:
          'RESTful API untuk platform streaming dan katalog musik dengan fitur autentikasi JWT token, otorisasi kolaborasi playlist, unggah berkas cover album, dan sistem ekspor data berbasis antrean pesan RabbitMQ serta in-memory caching Redis.',
        tags: ['Node.js', 'PostgreSQL', 'Redis', 'JWT', 'RabbitMQ', 'Clean REST API'],
        link: 'https://github.com/bie71/open_music_api',
      },
      {
        id: 'project-7',
        title: 'SmartSeller Lite',
        category: 'go',
        categoryLabel: 'Vue 3 • Golang Fullstack',
        image: 'img/foto/smartseller.png',
        description:
          'Manajer pesanan ritel & dropship untuk melacak transaksi penjualan harian, mengoordinasikan pesanan ke pihak supplier, menghitung laba bersih harian, dan mengekspor riwayat pembukuan kas.',
        tags: ['Vue 3', 'Golang', 'PostgreSQL', 'Dropship Management', 'Fullstack'],
        link: 'https://github.com/bie71/smartseller-lite',
      },
      {
        id: 'project-1',
        title: 'Personal Web Portfolio',
        category: 'web',
        categoryLabel: 'Vue 3 • Bento Design',
        image: 'img/foto/portfolio-web.png',
        imageMobile: 'img/foto/portfolio-mobile.png',
        description:
          'Web portfolio modern berbasis Vue 3 dan Tailwind CSS dengan tema dark mode elegan, animasi transisi GSAP yang mulus, dan bento grid layout responsif yang memudahkan eksplorasi portofolio rekayasa.',
        tags: ['Vue 3', 'Vite', 'Tailwind CSS', 'GSAP', 'AOS', 'Responsive UI'],
        link: 'https://github.com/bie71/portofolio',
      },
    ],
  },
  clients: {
    title: 'Clients',
    subtitle: 'Yang Pernah Bekerja Sama',
    description: 'Hanya Sebagai Contoh',
    items: [],
  },
  blog: {
    tag: 'Blog & Wawasan',
    title: 'Tulisan Terkini & Rekomendasi',
    subtitle:
      'Rekomendasi bacaan seputar pengembangan perangkat lunak, ekosistem teknologi modern, dan praktik terbaik coding.',
    categories: ['Programming', 'Teknologi Backend', 'Desain UI'],
    items: [
      {
        id: 'blog-1',
        title: 'Tips Belajar Programming',
        category: 'Programming',
        readTime: '5 menit baca',
        label: 'Rekomendasi Terpilih',
        description:
          'Belajar pemrograman itu mudah jika tahu langkahnya. Panduan ini merangkum tips praktis agar lebih konsisten belajar dan membangun portofolio solid.',
        image: 'img/foto/programming.jpg',
        link: 'https://www.petanikode.com/tips-belajar-pemrograman/',
      },
      {
        id: 'blog-2',
        title: 'Mengenal Ekosistem Node.js',
        category: 'Teknologi Backend',
        readTime: '7 menit baca',
        label: 'Dokumentasi Resmi',
        description:
          'Ringkasan tooling, runtime, dan pustaka esensial di Node.js untuk merancang layanan backend tangguh yang siap melayani beban produksi.',
        image: 'img/foto/keyboard.jpg',
        link: 'https://nodejs.org/en/learn',
      },
      {
        id: 'blog-3',
        title: 'Belajar Dasar Tailwind CSS',
        category: 'Desain UI',
        readTime: '4 menit baca',
        label: 'Panduan Desain',
        description:
          'Tailwind CSS mempermudah proses styling modern dengan filosofi utility-first. Pahami konsep kelas utilitas penting untuk antarmuka yang presisi.',
        image: 'img/foto/coffee.jpg',
        link: 'https://tailwindcss.com/docs/utility-first',
      },
    ],
  },
  contact: {
    tag: 'Kontak & Kolaborasi',
    title: 'Mari Berdiskusi atau Berkolaborasi',
    subtitle:
      'Kirimkan pesan langsung melalui formulir di bawah ini atau hubungi saluran kontak resmi saya.',
    infoTitle: 'Saluran Langsung',
    infoDesc:
      'Saya selalu antusias menyambut peluang baru, diskusi arsitektur perangkat lunak, maupun kesempatan berkontribusi pada produk skala tinggi.',
    formTitle: 'Kirim Pesan',
    description: 'Silakan isi formulir di bawah ini dengan detail kebutuhan Anda.',
    submitText: 'Kirim Pesan Sekarang',
    email: 'bie77.habibi@gmail.com',
    location: 'Serang - Banten',
    availability: 'Tersedia untuk Kontrak & Full-time',
    scriptUrl:
      'https://script.google.com/macros/s/AKfycbyKS-gHzhkmTulHFq1HYfCCgz5emp7Ph0_sJSFgs-fnb0w6yDQQrky21c1m6NMRLaHN/exec',
    fields: [
      { id: 'name', label: 'Nama', type: 'text', name: 'nama', placeholder: 'Nama', required: true },
      { id: 'email', label: 'Email', type: 'email', name: 'email', placeholder: 'Email', required: true },
      { id: 'tel', label: 'Telepon', type: 'tel', name: 'telepon', placeholder: 'Telepon', required: true },
      { id: 'message', label: 'Pesan', type: 'textarea', name: 'pesan', placeholder: 'Pesan', required: true },
    ],
    socials: [
      { id: 'github', label: 'GitHub', url: 'https://github.com/bie71', icon: 'github' },
      { id: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/in/77habibi/', icon: 'linkedin' },
      { id: 'instagram', label: 'Instagram', url: 'https://instagram.com/biie.7', icon: 'instagram' },
    ],
  },
  footer: {
    brand: 'Bie77.dev',
    email: 'bie77.habibi@gmail.com',
    location: 'Serang - Banten',
    mapUrl: '',
    tagline: 'Rekayasa perangkat lunak modern dengan standar performa, keamanan, dan arsitektur bersih.',
    copyright: '© 2026 Habibi (Bie77 Habibi). Dikembangkan dengan performa tinggi & tanpa bloat.',
    backToTopLabel: 'Ke Atas',
  },
};

const SITE_CONFIG_API = `${API_BASE}/v1/site/config`;
const SECTION_IDS = new Set(['hero', 'about', 'skills', 'portfolio', 'blog', 'contact']);

function cloneDefaultData() {
  return JSON.parse(JSON.stringify(defaultSiteData));
}

function deepMerge(target, source) {
  if (!source || typeof source !== 'object' || Array.isArray(source)) {
    return target;
  }
  const output = { ...target };
  for (const key of Object.keys(source)) {
    const srcVal = source[key];
    const tgtVal = target[key];
    if (
      srcVal &&
      typeof srcVal === 'object' &&
      !Array.isArray(srcVal) &&
      tgtVal &&
      typeof tgtVal === 'object' &&
      !Array.isArray(tgtVal)
    ) {
      output[key] = deepMerge(tgtVal, srcVal);
    } else if (srcVal !== undefined) {
      output[key] = srcVal;
    }
  }
  return output;
}

function normalizeLoadedData(merged, rawSource = {}) {
  if (Array.isArray(merged.navLinks)) {
    const isLegacyNav =
      !rawSource.navLinksManaged &&
      merged.navLinks.some((item) => item && 'target' in item && !('to' in item));

    if (isLegacyNav) {
      merged.navLinks = JSON.parse(JSON.stringify(defaultSiteData.navLinks));
    } else {
      merged.navLinks = merged.navLinks.map((item, idx) => {
        const href = item?.href || '';
        const to = item?.to || '';
        const derivedId =
          item?.id ||
          (href.startsWith('#') ? href.slice(1) : to ? to.replace(/^\//, '') : `nav-${idx}`);
        const children = Array.isArray(item?.children)
          ? item.children.map((child, cIdx) => {
              const cHref = child?.href || '';
              const cTo = child?.to || '';
              const cId =
                child?.id ||
                (cHref.startsWith('#')
                  ? cHref.slice(1)
                  : cTo
                    ? cTo.replace(/^\//, '')
                    : `${derivedId}-sub-${cIdx}`);
              return {
                id: cId,
                label: child?.label ?? '',
                href: cHref,
                to: cTo,
              };
            })
          : [];
        return {
          id: derivedId,
          label: item?.label ?? '',
          href,
          to,
          children,
        };
      });
    }
  }
  return merged;
}

export const useSiteStore = defineStore('site', () => {
  const data = ref(cloneDefaultData());
  const remoteLoaded = ref(false);
  const lastUpdatedAt = ref(null);

  const resolveImage = (path) => resolveAssetUrl(path);

  const validSocials = computed(() =>
    (data.value.socials || []).filter((s) => hasText(s?.label) && hasText(s?.url))
  );

  const sectionVisibility = computed(() => {
    const d = data.value || {};
    const hero = d.hero || {};
    const about = d.about || {};
    const skills = d.skills || {};
    const portfolio = d.portfolio || {};
    const blog = d.blog || {};
    const contact = d.contact || {};

    const hasHero =
      hasText(hero.badge) ||
      hasText(hero.greeting) ||
      hasText(hero.name) ||
      hasText(hero.description) ||
      (hero.typingRoles || []).some(hasText) ||
      (hero.stats || []).some((s) => hasText(s?.number) || hasText(s?.label)) ||
      hasText(hero.cta?.text) ||
      hasText(hero.heroImage) ||
      (hero.floatingBadges || []).some((b) => hasText(b?.title) || hasText(b?.sub));

    const hasAbout =
      hasText(about.tag) ||
      hasText(about.heading) ||
      hasText(about.subtitle) ||
      hasText(about.narrativeHeading) ||
      (about.narrativeParagraphs || []).some(hasText) ||
      hasText(about.collaborationTitle) ||
      hasText(about.collaborationDesc) ||
      (about.bentoFeatures || []).some((f) => hasText(f?.title) || hasText(f?.desc));

    const hasSkills = (skills.categories || []).some(
      (cat) =>
        hasText(cat?.title) ||
        (cat?.skills || []).some((sk) => hasText(sk?.name) || hasText(sk?.badge))
    );

    const hasPortfolio = (portfolio.items || []).some(
      (p) => hasText(p?.title) || hasText(p?.description) || hasText(p?.image)
    );

    const hasBlog = (blog.items || []).some(
      (b) => hasText(b?.title) || hasText(b?.description) || hasText(b?.link)
    );

    const hasContact =
      hasText(contact.email) ||
      hasText(contact.location) ||
      hasText(contact.availability) ||
      hasText(contact.infoTitle) ||
      hasText(contact.infoDesc) ||
      (contact.fields || []).length > 0;

    return {
      hero: hasHero,
      about: hasAbout,
      skills: hasSkills,
      portfolio: hasPortfolio,
      blog: hasBlog,
      contact: hasContact,
    };
  });

  const isSingleNavVisible = (item, vis) => {
    if (!hasText(item?.label)) return false;
    if (hasText(item?.to)) return true;
    const href = (item?.href || '').trim();
    const targetId = href.startsWith('#') ? href.slice(1) : item?.id || '';
    if (SECTION_IDS.has(targetId)) {
      return Boolean(vis[targetId]);
    }
    return hasText(href);
  };

  const visibleNavItems = computed(() => {
    const links = data.value.navLinks || [];
    const vis = sectionVisibility.value;
    return links.reduce((acc, item) => {
      if (!hasText(item?.label)) return acc;
      const rawChildren = Array.isArray(item?.children) ? item.children : [];
      if (rawChildren.length > 0) {
        const visibleChildren = rawChildren.filter((child) => isSingleNavVisible(child, vis));
        if (visibleChildren.length > 0 || isSingleNavVisible(item, vis)) {
          acc.push({
            ...item,
            children: visibleChildren,
          });
        }
        return acc;
      }
      if (isSingleNavVisible(item, vis)) {
        acc.push({ ...item, children: [] });
      }
      return acc;
    }, []);
  });

  const hasFooterContent = computed(() => {
    const f = data.value.footer || {};
    return (
      hasText(f.brand) ||
      hasText(f.tagline) ||
      hasText(f.copyright) ||
      hasText(f.location) ||
      hasText(f.backToTopLabel) ||
      visibleNavItems.value.length > 0
    );
  });

  const clearSection = (sectionKey) => {
    const d = data.value;
    if (sectionKey === 'hero') {
      d.hero.badge = '';
      d.hero.greeting = '';
      d.hero.name = '';
      d.hero.rolePrefix = '';
      d.hero.roles = [];
      d.hero.typingRoles = [];
      d.hero.subtitle = '';
      d.hero.description = '';
      d.hero.cta = { text: '', href: '', icon: '' };
      d.hero.secondaryCta = { text: '', href: '' };
      d.hero.githubCta = { text: '', href: '' };
      d.hero.heroImage = '';
      d.hero.avatar = '';
      d.hero.scrollHint = '';
      d.hero.codeChips = [];
      d.hero.stats = [];
      d.hero.floatingBadges = [];
    } else if (sectionKey === 'about') {
      d.about.tag = '';
      d.about.title = '';
      d.about.heading = '';
      d.about.subtitle = '';
      d.about.description = '';
      d.about.narrativeHeading = '';
      d.about.narrativeParagraphs = [];
      d.about.collaborationIcon = '';
      d.about.collaborationTitle = '';
      d.about.collaborationDesc = '';
      d.about.friendTitle = '';
      d.about.friendDescription = '';
      d.about.bentoFeatures = [];
    } else if (sectionKey === 'skills') {
      d.skills.tag = '';
      d.skills.title = '';
      d.skills.subtitle = '';
      d.skills.categories = [];
    } else if (sectionKey === 'portfolio') {
      d.portfolio.tag = '';
      d.portfolio.title = '';
      d.portfolio.subtitle = '';
      d.portfolio.categories = [];
      d.portfolio.items = [];
    } else if (sectionKey === 'blog') {
      d.blog.tag = '';
      d.blog.title = '';
      d.blog.subtitle = '';
      d.blog.categories = [];
      d.blog.items = [];
    } else if (sectionKey === 'contact') {
      d.contact.tag = '';
      d.contact.title = '';
      d.contact.subtitle = '';
      d.contact.infoTitle = '';
      d.contact.infoDesc = '';
      d.contact.formTitle = '';
      d.contact.description = '';
      d.contact.submitText = '';
      d.contact.email = '';
      d.contact.location = '';
      d.contact.availability = '';
      d.contact.fields = [];
    } else if (sectionKey === 'footer') {
      d.footer.brand = '';
      d.footer.email = '';
      d.footer.location = '';
      d.footer.mapUrl = '';
      d.footer.tagline = '';
      d.footer.copyright = '';
      d.footer.backToTopLabel = '';
    }
  };

  const loadRemoteConfig = async (force = false) => {
    if (remoteLoaded.value && !force) return;
    try {
      const res = await fetch(SITE_CONFIG_API);
      if (!res.ok) return;
      const payload = await res.json();
      if (payload?.configured && payload?.data) {
        data.value = normalizeLoadedData(deepMerge(cloneDefaultData(), payload.data), payload.data);
        lastUpdatedAt.value = payload.updated_at || null;
      }
      remoteLoaded.value = true;
    } catch {
      // Fallback silently to defaultSiteData when offline/unreachable
    }
  };

  const saveRemoteConfig = async (token) => {
    const payloadToSave = {
      ...data.value,
      navLinksManaged: true,
    };
    const res = await fetch(SITE_CONFIG_API, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payloadToSave),
    });
    const payload = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(payload.error || `Gagal menyimpan (HTTP ${res.status})`);
    }
    lastUpdatedAt.value = payload.updated_at || new Date().toISOString();
    remoteLoaded.value = true;
    return payload;
  };

  const resetRemoteConfig = async (token) => {
    const res = await fetch(SITE_CONFIG_API, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (!res.ok && res.status !== 204) {
      throw new Error(`Gagal reset konfigurasi (HTTP ${res.status})`);
    }
    data.value = cloneDefaultData();
    lastUpdatedAt.value = null;
  };

  const resetData = () => {
    data.value = cloneDefaultData();
  };

  return {
    data,
    remoteLoaded,
    lastUpdatedAt,
    validSocials,
    sectionVisibility,
    visibleNavItems,
    hasFooterContent,
    resolveImage,
    clearSection,
    loadRemoteConfig,
    saveRemoteConfig,
    resetRemoteConfig,
    resetData,
  };
});
