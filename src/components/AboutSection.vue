<template>
  <section id="about" class="section about-section">
    <div class="container">
      <div class="section-header">
        <span class="section-tag">Tentang Saya</span>
        <h2 class="section-title">Menghubungkan Ide Bisnis dengan Solusi Perangkat Lunak</h2>
        <p class="section-subtitle">
          Membangun sistem perangkat lunak yang tidak hanya berfungsi di demo, tetapi tahan banting di lingkungan produksi dengan beban nyata dan konektivitas dinamis.
        </p>
      </div>

      <div class="about-grid">
        <!-- Main Narrative Card -->
        <div class="about-narrative-card">
          <h3 class="narrative-heading">Filosofi Rekayasa & Dedikasi Kualitas</h3>
          <p class="narrative-p">
            Saya adalah <strong>Software Engineer</strong> yang berdedikasi membangun aplikasi web dan mobile berskala produksi. Dengan spesialisasi di <strong>Golang</strong>, <strong>Node.js</strong>, <strong>Java</strong>, dan <strong>React Native</strong>, saya merancang arsitektur aplikasi bersih (Clean Architecture), sistem sinkronisasi asinkron, pelacakan lokasi real-time, serta basis data offline-first yang andal untuk menyelesaikan masalah bisnis nyata.
          </p>
          <p class="narrative-p">
            Saya percaya bahwa kode yang baik adalah kode yang mudah dipelihara, diuji secara komprehensif, dan hemat alokasi memori. Dari penanganan status transaksi perbankan hingga kompresi berkas native Rust berkecepatan milidetik, setiap baris kode dirancang untuk keandalan jangka panjang.
          </p>

          <div class="collaboration-banner">
            <div class="collab-icon">🤝</div>
            <div class="collab-text">
              <h4>Mari Berkolaborasi</h4>
              <p>
                Apakah Anda memiliki ide produk baru, membutuhkan pengembang untuk memperkuat tim inti, atau sekadar ingin berdiskusi teknis seputar arsitektur sistem? Saya terbuka untuk diskusi.
              </p>
            </div>
          </div>
        </div>

        <!-- Bento Features Grid -->
        <div class="bento-features">
          <!-- Feature 1: Backend Architecture -->
          <div
            class="bento-card tilt-element"
            @mousemove="onCardMove"
            @mouseleave="onCardLeave"
          >
            <div class="bento-icon-wrapper">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2">
                <rect x="2" y="2" width="20" height="8" rx="2" />
                <rect x="2" y="14" width="20" height="8" rx="2" />
                <line x1="6" y1="6" x2="6.01" y2="6" />
                <line x1="6" y1="18" x2="6.01" y2="18" />
              </svg>
            </div>
            <h4 class="bento-title">Backend Architecture</h4>
            <p class="bento-desc">
              Desain RESTful API berkinerja tinggi dengan Golang (Fiber, Gorm) dan Java 17 Spring Boot 3, lengkap dengan isolasi layer domain, service, dan repository.
            </p>
            <div class="bento-tags">
              <span>Go Fiber</span>
              <span>Spring Boot 3</span>
              <span>Clean Arch</span>
            </div>
          </div>

          <!-- Feature 2: Offline-First Mobile -->
          <div
            class="bento-card tilt-element"
            @mousemove="onCardMove"
            @mouseleave="onCardLeave"
          >
            <div class="bento-icon-wrapper">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2">
                <path d="M12 18h.01M8 21h8a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2z" />
              </svg>
            </div>
            <h4 class="bento-title">Offline-First Mobile</h4>
            <p class="bento-desc">
              Aplikasi mobile React Native & Expo dengan database lokal SQLite Write-Ahead Logging (WAL), background sync 2 arah, dan pelacakan GPS real-time.
            </p>
            <div class="bento-tags">
              <span>React Native</span>
              <span>SQLite WAL</span>
              <span>Native Rust</span>
            </div>
          </div>

          <!-- Feature 3: Data & Realtime Systems -->
          <div
            class="bento-card tilt-element"
            @mousemove="onCardMove"
            @mouseleave="onCardLeave"
          >
            <div class="bento-icon-wrapper">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2">
                <ellipse cx="12" cy="5" rx="9" ry="3" />
                <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
                <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
              </svg>
            </div>
            <h4 class="bento-title">Data & Realtime Systems</h4>
            <p class="bento-desc">
              Manajemen relasional PostgreSQL, Supabase Realtime WebSocket, Redis caching untuk latensi rendah, serta antrean pesan RabbitMQ.
            </p>
            <div class="bento-tags">
              <span>PostgreSQL</span>
              <span>Supabase</span>
              <span>Redis</span>
            </div>
          </div>

          <!-- Feature 4: Testing & DevOps Readiness -->
          <div
            class="bento-card tilt-element"
            @mousemove="onCardMove"
            @mouseleave="onCardLeave"
          >
            <div class="bento-icon-wrapper">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#a855f7" stroke-width="2">
                <path d="M9 11l3 3L22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </div>
            <h4 class="bento-title">Testing & DevOps Readiness</h4>
            <p class="bento-desc">
              Disiplin unit testing dengan JUnit 5 & Jest, orkestrasi kontainerisasi Docker Compose, serta dokumentasi interaktif OpenAPI / Swagger UI.
            </p>
            <div class="bento-tags">
              <span>Docker</span>
              <span>JUnit 5</span>
              <span>Swagger UI</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
const onCardMove = (e) => {
  const card = e.currentTarget;
  const rect = card.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  const centerX = rect.width / 2;
  const centerY = rect.height / 2;
  const rotateX = -((y - centerY) / centerY) * 6;
  const rotateY = ((x - centerX) / centerX) * 6;
  card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.015, 1.015, 1.015)`;
};

const onCardLeave = (e) => {
  const card = e.currentTarget;
  card.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
  card.style.transition = 'transform 0.4s ease-out';
};
</script>
