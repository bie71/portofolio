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
            <li v-for="item in navItems" :key="item.id">
              <RouterLink v-if="item.to" :to="item.to">
                {{ item.label }}
              </RouterLink>
              <a
                v-else
                :href="`/${item.href}`"
                @click.prevent="navigateSection(item.id)"
              >
                {{ item.label }}
              </a>
            </li>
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
import { useRoute, useRouter } from 'vue-router';
import { NAV_ITEMS } from '../constants/navigation';

const route = useRoute();
const router = useRouter();
const navItems = NAV_ITEMS;

const navigateSection = async (sectionId) => {
  if (route.path !== '/') {
    await router.push({ path: '/', hash: `#${sectionId}` });
    return;
  }
  const el = document.getElementById(sectionId);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth' });
  }
};

const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth',
  });
};
</script>
