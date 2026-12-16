<template>
  <div class="site-wrapper relative min-h-screen flex flex-col selection:bg-cyan-500 selection:text-white">
    <AmbientBackground />
    <HeaderNav />

    <main id="main-content" class="not-found-page flex-1">
      <div class="container">
        <div class="not-found-card">
          <span class="section-tag not-found-tag">
            <span class="status-pulse" aria-hidden="true"></span>
            HTTP 404 • Route Not Found
          </span>

          <div class="error-code-wrap" aria-hidden="true">
            <span class="error-code gradient-text">404</span>
          </div>

          <h1 class="not-found-title">Halaman Tidak Ditemukan</h1>

          <p class="not-found-desc">
            Maaf, halaman yang kamu cari tidak tersedia, sudah dipindahkan, atau URL yang dimasukkan kurang tepat.
          </p>

          <div class="requested-path" title="URL yang diminta">
            <span class="path-label">GET</span>
            <code class="path-value">{{ requestedPath }}</code>
            <span class="path-status">404</span>
          </div>

          <div class="not-found-actions">
            <RouterLink to="/" class="btn btn-primary">
              <svg
                class="btn-icon-svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
              <span>Kembali ke Beranda</span>
            </RouterLink>

            <button type="button" class="btn btn-outline" @click="goBack">
              <svg
                class="btn-icon-svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="m12 19-7-7 7-7" />
                <path d="M19 12H5" />
              </svg>
              <span>Halaman Sebelumnya</span>
            </button>
          </div>

          <div class="quick-links-section">
            <p class="quick-links-heading">Atau kunjungi halaman utama:</p>
            <div class="quick-links-grid">
              <RouterLink to="/" class="quick-link-card">
                <span class="quick-link-title">Beranda</span>
                <span class="quick-link-sub">Profil, proyek & kontak</span>
              </RouterLink>
              <RouterLink to="/tools" class="quick-link-card">
                <span class="quick-link-title">Dev Tools</span>
                <span class="quick-link-sub">Utilitas developer lokal</span>
              </RouterLink>
              <RouterLink to="/news" class="quick-link-card">
                <span class="quick-link-title">Tech News</span>
                <span class="quick-link-sub">Radar berita teknologi</span>
              </RouterLink>
            </div>
          </div>
        </div>
      </div>
    </main>

    <FooterSection />
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import AmbientBackground from '../components/AmbientBackground.vue';
import HeaderNav from '../components/HeaderNav.vue';
import FooterSection from '../components/FooterSection.vue';
import { useThemeStore } from '../stores/theme';

const route = useRoute();
const router = useRouter();
const themeStore = useThemeStore();

const requestedPath = computed(() => route.fullPath || '/');

let previousTitle = '';

const goBack = () => {
  if (window.history.length > 1) {
    router.back();
  } else {
    router.push('/');
  }
};

onMounted(() => {
  themeStore.initTheme();
  previousTitle = document.title;
  document.title = '404 - Halaman Tidak Ditemukan | Habibi';
});

onUnmounted(() => {
  if (previousTitle) {
    document.title = previousTitle;
  }
});
</script>

<style scoped>
.site-wrapper {
  background-color: var(--bg-base);
  background-image: var(--bg-gradient);
  background-attachment: fixed;
  color: var(--text-main);
  transition: background-color var(--transition-normal), color var(--transition-normal);
}

.not-found-page {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: calc(var(--header-height) + 48px) 0 72px;
  min-height: calc(100vh - 120px);
}

.not-found-card {
  max-width: 680px;
  margin: 0 auto;
  padding: 48px 32px;
  text-align: center;
  background: var(--bg-surface-card);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-elevated);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
}

.not-found-tag {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
}

.status-pulse {
  width: 8px;
  height: 8px;
  border-radius: 9999px;
  background-color: var(--accent-amber);
  box-shadow: 0 0 10px rgba(245, 158, 11, 0.7);
}

.error-code-wrap {
  line-height: 1;
  margin-bottom: 12px;
}

.error-code {
  font-family: var(--font-mono);
  font-size: clamp(4.5rem, 14vw, 7.5rem);
  font-weight: 800;
  letter-spacing: -0.04em;
  display: inline-block;
}

.not-found-title {
  font-size: clamp(1.5rem, 3.5vw, 2rem);
  font-weight: 700;
  color: var(--text-main);
  margin-bottom: 12px;
  letter-spacing: -0.02em;
}

.not-found-desc {
  color: var(--text-muted);
  font-size: 0.98rem;
  max-width: 500px;
  margin: 0 auto 24px;
  line-height: 1.65;
}

.requested-path {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  max-width: 100%;
  padding: 10px 14px;
  margin-bottom: 28px;
  background: var(--bg-input);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  font-family: var(--font-mono);
  font-size: 0.85rem;
}

.path-label {
  color: var(--accent-cyan);
  font-weight: 700;
  flex-shrink: 0;
}

.path-value {
  color: var(--text-main);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 360px;
}

.path-status {
  color: var(--accent-amber);
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 6px;
  background: rgba(245, 158, 11, 0.12);
  flex-shrink: 0;
}

.not-found-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-bottom: 36px;
}

.quick-links-section {
  padding-top: 24px;
  border-top: 1px solid var(--border-subtle);
}

.quick-links-heading {
  font-size: 0.85rem;
  color: var(--text-dim);
  margin-bottom: 14px;
}

.quick-links-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.quick-link-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
  padding: 12px 14px;
  border-radius: var(--radius-md);
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
  transition: border-color var(--transition-fast), transform var(--transition-fast);
}

.quick-link-card:hover {
  border-color: var(--border-hover);
  transform: translateY(-2px);
}

.quick-link-title {
  font-size: 0.92rem;
  font-weight: 600;
  color: var(--text-main);
  margin-bottom: 2px;
}

.quick-link-sub {
  font-size: 0.78rem;
  color: var(--text-muted);
}

@media (max-width: 640px) {
  .not-found-card {
    padding: 36px 20px;
  }

  .path-value {
    max-width: 170px;
  }

  .quick-links-grid {
    grid-template-columns: 1fr;
  }
}
</style>
