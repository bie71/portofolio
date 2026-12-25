<template>
  <footer v-if="store.hasFooterContent" class="site-footer">
    <div class="container footer-container">
      <div v-if="hasFooterTop" class="footer-top">
        <div v-if="hasText(store.data.footer.brand) || hasText(store.data.footer.tagline)" class="footer-brand">
          <RouterLink v-if="hasText(store.data.footer.brand)" to="/" class="brand-logo" :aria-label="`${store.data.footer.brand} Homepage`">
            <span class="logo-text">
              {{ footerBrandParts.main }}<template v-if="footerBrandParts.sub"><span class="accent-dot">.</span><span class="logo-sub">{{ footerBrandParts.sub }}</span></template>
            </span>
          </RouterLink>
          <p v-if="hasText(store.data.footer.tagline)" class="footer-tagline">
            {{ store.data.footer.tagline }}
          </p>
        </div>

        <nav v-if="flatNavItems.length > 0" class="footer-nav" aria-label="Navigasi Footer">
          <ul class="footer-links">
            <li v-for="item in flatNavItems" :key="item.id">
              <RouterLink v-if="item.to" :to="item.to">
                {{ item.label }}
              </RouterLink>
              <a
                v-else-if="item.href && item.href.startsWith('#')"
                :href="`/${item.href}`"
                @click.prevent="navigateSection(item.href.slice(1))"
              >
                {{ item.label }}
              </a>
              <a
                v-else-if="item.href && (item.href.startsWith('/') || item.href.startsWith(playgroundUrl) || item.href.startsWith(arcadeUrl))"
                :href="item.href"
              >
                {{ item.label }}
              </a>
              <a
                v-else
                :href="item.href"
                target="_blank"
                rel="noopener noreferrer"
              >
                {{ item.label }}
              </a>
            </li>
          </ul>
        </nav>
      </div>

      <div v-if="hasFooterTop && hasFooterBottom" class="footer-divider"></div>

      <div v-if="hasFooterBottom" class="footer-bottom">
        <p v-if="hasText(store.data.footer.copyright)" class="copyright-text">
          {{ store.data.footer.copyright }}
        </p>
        <div v-if="hasText(store.data.footer.location)" class="footer-location">
          <span class="location-dot"></span>
          <a
            v-if="hasText(store.data.footer.mapUrl)"
            :href="store.data.footer.mapUrl"
            target="_blank"
            rel="noopener noreferrer"
          >
            {{ store.data.footer.location }}
          </a>
          <span v-else>{{ store.data.footer.location }}</span>
        </div>
        <button
          v-if="hasText(store.data.footer.backToTopLabel)"
          id="back-to-top"
          type="button"
          class="back-to-top-btn"
          aria-label="Kembali ke atas"
          @click="scrollToTop"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 15l-6-6-6 6" />
          </svg>
          <span>{{ store.data.footer.backToTopLabel }}</span>
        </button>
      </div>

      <div class="footer-legal">
        <a href="/privacy/">Kebijakan Privasi</a>
        <span aria-hidden="true">&middot;</span>
        <a href="/terms/">Syarat &amp; Ketentuan</a>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { computed, nextTick, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { hasText, useSiteStore } from '../stores/site';
import { ARCADE_URL, PLAYGROUND_URL } from '../config/api';

const playgroundUrl = PLAYGROUND_URL;
const arcadeUrl = ARCADE_URL;
const route = useRoute();
const router = useRouter();
const store = useSiteStore();

const navItems = computed(() => store.visibleNavItems);
const flatNavItems = computed(() =>
  navItems.value.flatMap((item) => {
    if (Array.isArray(item.children) && item.children.length > 0) {
      return item.children;
    }
    return [item];
  })
);

const footerBrandParts = computed(() => {
  const raw = (store.data.footer?.brand || '').trim();
  const dotIdx = raw.indexOf('.');
  if (dotIdx > 0 && dotIdx < raw.length - 1) {
    return { main: raw.slice(0, dotIdx), sub: raw.slice(dotIdx + 1) };
  }
  return { main: raw, sub: '' };
});

const hasFooterTop = computed(
  () =>
    hasText(store.data.footer?.brand) ||
    hasText(store.data.footer?.tagline) ||
    navItems.value.length > 0
);

const hasFooterBottom = computed(
  () =>
    hasText(store.data.footer?.copyright) ||
    hasText(store.data.footer?.location) ||
    hasText(store.data.footer?.backToTopLabel)
);

const navigateSection = async (sectionId) => {
  if (route.path !== '/') {
    await router.push('/');
    await nextTick();
    // biarkan router menyelesaikan scrollBehavior-nya dulu, baru kita gulir ke section
    await new Promise((resolve) => setTimeout(resolve, 80));
  }
  for (let i = 0; i < 30; i += 1) {
    const target = document.getElementById(sectionId);
    if (target) {
      if (Math.abs(target.getBoundingClientRect().top) > 8) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }
    await new Promise((resolve) => requestAnimationFrame(resolve));
  }
};

const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth',
  });
};

onMounted(() => {
  store.loadRemoteConfig();
});
</script>
