<template>
  <footer class="site-footer">
    <div class="container footer-container">
      <div class="footer-top">
        <div class="footer-brand">
          <RouterLink to="/" class="brand-logo" aria-label="Habibi Homepage">
            <span class="logo-text">Bie77<span class="accent-dot">.</span><span class="logo-sub">dev</span></span>
          </RouterLink>
          <p class="footer-tagline">
            Rekayasa perangkat lunak modern dengan standar performa, keamanan, dan arsitektur bersih.
          </p>
        </div>

        <nav class="footer-nav" aria-label="Navigasi Footer">
          <ul class="footer-links">
            <li><RouterLink to="/#hero">Beranda</RouterLink></li>
            <li><RouterLink to="/#about">Tentang</RouterLink></li>
            <li><RouterLink to="/#skills">Keahlian</RouterLink></li>
            <li><RouterLink to="/#portfolio">Proyek</RouterLink></li>
            <li><RouterLink to="/#blog">Blog</RouterLink></li>
            <li><RouterLink to="/tools">Tools</RouterLink></li>
            <li><RouterLink to="/news">News</RouterLink></li>
            <li><RouterLink to="/#contact">Kontak</RouterLink></li>
          </ul>
        </nav>
      </div>

      <div class="footer-divider"></div>

      <div class="footer-bottom">
        <p class="copyright-text">
          &copy; 2026 Habibi (Bie77 Habibi). Dikembangkan dengan performa tinggi & tanpa bloat.
        </p>
        <div class="footer-location">
          <span class="location-dot"></span>
          <span>Serang - Banten</span>
        </div>
        <button
          id="back-to-top"
          type="button"
          class="back-to-top-btn"
          aria-label="Kembali ke atas"
          @click="scrollToTop"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 15l-6-6-6 6" />
          </svg>
          <span>Ke Atas</span>
        </button>
      </div>
    </div>
  </footer>
</template>

<script setup>
const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth',
  });
};
</script>
