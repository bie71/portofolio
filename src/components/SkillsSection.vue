<template>
  <section id="skills" class="section skills-section">
    <div class="container">
      <div class="section-header">
        <span class="section-tag">Keahlian Teknis</span>
        <h2 class="section-title">Teknologi & Perangkat Lunak</h2>
        <p class="section-subtitle">
          Perangkat kerja teruji yang secara aktif saya gunakan untuk memecahkan tantangan rekayasa harian.
        </p>
      </div>

      <div class="skills-category-grid">
        <!-- Category 1: Backend Engineering -->
        <div class="skill-category-card">
          <div class="category-header">
            <div class="cat-badge-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="16 18 22 12 16 6" />
                <polyline points="8 6 2 12 8 18" />
              </svg>
            </div>
            <h3 class="cat-title">Backend & Arsitektur</h3>
          </div>
          <ul class="skill-pill-list">
            <li class="skill-pill">
              <span class="pill-name">Golang</span>
              <span class="pill-badge">Fiber • Gorm</span>
            </li>
            <li class="skill-pill">
              <span class="pill-name">Java 17</span>
              <span class="pill-badge">Spring Boot 3 • JPA</span>
            </li>
            <li class="skill-pill">
              <span class="pill-name">Node.js</span>
              <span class="pill-badge">Express • Hapi</span>
            </li>
            <li class="skill-pill">
              <span class="pill-name">Clean Architecture</span>
              <span class="pill-badge">SOLID • DDD</span>
            </li>
            <li class="skill-pill">
              <span class="pill-name">RESTful API Design</span>
              <span class="pill-badge">OpenAPI / Swagger</span>
            </li>
            <li class="skill-pill">
              <span class="pill-name">Message Queue</span>
              <span class="pill-badge">RabbitMQ</span>
            </li>
          </ul>
        </div>

        <!-- Category 2: Mobile & Offline -->
        <div class="skill-category-card">
          <div class="category-header">
            <div class="cat-badge-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="5" y="2" width="14" height="20" rx="2" />
                <line x1="12" y1="18" x2="12.01" y2="18" />
              </svg>
            </div>
            <h3 class="cat-title">Mobile & Offline-First</h3>
          </div>
          <ul class="skill-pill-list">
            <li class="skill-pill">
              <span class="pill-name">React Native</span>
              <span class="pill-badge">Expo SDK 57</span>
            </li>
            <li class="skill-pill">
              <span class="pill-name">Embedded Database</span>
              <span class="pill-badge">SQLite WAL Mode</span>
            </li>
            <li class="skill-pill">
              <span class="pill-name">Native Rust Bridge</span>
              <span class="pill-badge">Fast Compression</span>
            </li>
            <li class="skill-pill">
              <span class="pill-name">GIS & Mapping</span>
              <span class="pill-badge">LeafletJS • OSRM API</span>
            </li>
            <li class="skill-pill">
              <span class="pill-name">Background Service</span>
              <span class="pill-badge">GPS Location Tracking</span>
            </li>
            <li class="skill-pill">
              <span class="pill-name">Cloud Sync</span>
              <span class="pill-badge">Google Drive & Sheets</span>
            </li>
          </ul>
        </div>

        <!-- Category 3: Database & Cloud -->
        <div class="skill-category-card">
          <div class="category-header">
            <div class="cat-badge-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <ellipse cx="12" cy="5" rx="9" ry="3" />
                <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
                <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
              </svg>
            </div>
            <h3 class="cat-title">Database & Infrastruktur</h3>
          </div>
          <ul class="skill-pill-list">
            <li class="skill-pill">
              <span class="pill-name">PostgreSQL</span>
              <span class="pill-badge">Indexing & Schema</span>
            </li>
            <li class="skill-pill">
              <span class="pill-name">Supabase</span>
              <span class="pill-badge">Realtime & Auth</span>
            </li>
            <li class="skill-pill">
              <span class="pill-name">Redis</span>
              <span class="pill-badge">In-Memory Caching</span>
            </li>
            <li class="skill-pill">
              <span class="pill-name">Docker</span>
              <span class="pill-badge">Docker Compose</span>
            </li>
            <li class="skill-pill">
              <span class="pill-name">Git & GitHub</span>
              <span class="pill-badge">Version Control</span>
            </li>
            <li class="skill-pill">
              <span class="pill-name">Testing</span>
              <span class="pill-badge">JUnit 5 • Postman</span>
            </li>
          </ul>
        </div>

        <!-- Category 4: Web & Frontend -->
        <div class="skill-category-card">
          <div class="category-header">
            <div class="cat-badge-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10" />
                <path d="M2 12h20" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
            </div>
            <h3 class="cat-title">Web & Frontend Interaktif</h3>
          </div>
          <ul class="skill-pill-list">
            <li class="skill-pill">
              <span class="pill-name">Vue 3</span>
              <span class="pill-badge">Composition API</span>
            </li>
            <li class="skill-pill">
              <span class="pill-name">Vite</span>
              <span class="pill-badge">Build Tooling</span>
            </li>
            <li class="skill-pill">
              <span class="pill-name">Tailwind CSS</span>
              <span class="pill-badge">Utility Styling</span>
            </li>
            <li class="skill-pill">
              <span class="pill-name">Modern JavaScript</span>
              <span class="pill-badge">ESNext • Async/Await</span>
            </li>
            <li class="skill-pill">
              <span class="pill-name">GSAP & CSS Motion</span>
              <span class="pill-badge">High Performance</span>
            </li>
            <li class="skill-pill">
              <span class="pill-name">Semantic Web</span>
              <span class="pill-badge">Accessibility & SEO</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
// Static Skills Matrix
</script>
