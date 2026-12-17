<template>
  <div>
    <!-- Reading Progress Bar -->
    <div
      id="scroll-progress"
      class="scroll-progress-bar"
      :style="{ width: `${scrollProgress}%` }"
      aria-hidden="true"
    ></div>

    <!-- Main Navigation Bar -->
    <header id="navbar" class="site-header" :class="{ scrolled: isScrolled }">
      <div class="container header-container">
        <!-- Brand Logo -->
        <RouterLink v-if="hasBrand" to="/" class="brand-logo" :aria-label="`${store.data.brand.name || 'Home'} Homepage`">
          <span v-if="hasText(store.data.brand.name) || hasText(store.data.brand.sub)" class="logo-text">
            {{ store.data.brand.name }}<template v-if="hasText(store.data.brand.sub)"><span class="accent-dot">.</span><span class="logo-sub">{{ store.data.brand.sub }}</span></template>
          </span>
          <span v-if="hasText(store.data.brand.status)" class="availability-badge" :title="store.data.brand.status">
            <span class="pulse-dot"></span>
            <span class="status-label">{{ store.data.brand.status }}</span>
          </span>
        </RouterLink>

        <!-- Desktop Navigation Menu -->
        <nav v-if="navItems.length > 0" ref="desktopNavRef" class="desktop-nav" aria-label="Navigasi Utama">
          <ul class="nav-list">
            <li
              v-for="item in navItems"
              :key="item.id"
              :class="{
                'nav-dropdown': item.children && item.children.length > 0,
                'is-open': isDropdownOpen(item.id),
              }"
              @mouseenter="item.children?.length ? openHover(item.id) : null"
              @mouseleave="item.children?.length ? scheduleCloseHover(item.id) : null"
            >
              <template v-if="item.children && item.children.length > 0">
                <button
                  type="button"
                  class="nav-link nav-dropdown-trigger"
                  :class="{ active: isGroupActive(item) || isDropdownOpen(item.id) }"
                  :aria-expanded="isDropdownOpen(item.id) ? 'true' : 'false'"
                  aria-haspopup="true"
                  @click="togglePin(item.id)"
                >
                  <span>{{ item.label }}</span>
                  <svg
                    class="nav-chevron"
                    :class="{ rotated: isDropdownOpen(item.id) }"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    aria-hidden="true"
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>
                <div class="nav-dropdown-panel">
                  <ul class="nav-dropdown-menu">
                    <li v-for="child in item.children" :key="child.id">
                      <RouterLink
                        v-if="child.to"
                        :to="child.to"
                        class="nav-dropdown-link"
                        :class="{ active: isNavActive(child) }"
                        @click="closeDropdownNow"
                      >
                        {{ child.label }}
                      </RouterLink>
                      <a
                        v-else-if="child.href && child.href.startsWith('#')"
                        :href="child.href"
                        class="nav-dropdown-link"
                        :class="{ active: isNavActive(child) }"
                        @click.prevent="closeDropdownNow(); navigateSection(child.href.slice(1))"
                      >
                        {{ child.label }}
                      </a>
                      <a
                        v-else-if="isSameOriginPath(child.href)"
                        :href="child.href"
                        class="nav-dropdown-link"
                        @click="closeDropdownNow"
                      >
                        {{ child.label }}
                      </a>
                      <a
                        v-else
                        :href="child.href"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="nav-dropdown-link"
                        @click="closeDropdownNow"
                      >
                        {{ child.label }}
                      </a>
                    </li>
                  </ul>
                </div>
              </template>
              <RouterLink
                v-else-if="item.to"
                :to="item.to"
                class="nav-link"
                :class="{ active: isNavActive(item) }"
              >
                {{ item.label }}
              </RouterLink>
              <a
                v-else-if="item.href && item.href.startsWith('#')"
                :href="item.href"
                class="nav-link"
                :class="{ active: isNavActive(item) }"
                @click.prevent="navigateSection(item.href.slice(1))"
              >
                {{ item.label }}
              </a>
              <a
                v-else-if="isSameOriginPath(item.href)"
                :href="item.href"
                class="nav-link"
              >
                {{ item.label }}
              </a>
              <a
                v-else
                :href="item.href"
                target="_blank"
                rel="noopener noreferrer"
                class="nav-link"
              >
                {{ item.label }}
              </a>
            </li>
          </ul>
        </nav>

        <!-- Header Action -->
        <div class="header-action">
          <!-- Theme Toggle Button -->
          <button
            id="theme-toggle"
            class="theme-toggle-btn"
            type="button"
            :aria-label="themeStore.theme === 'dark' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'"
            title="Ganti Tema"
            @click="themeStore.toggleTheme"
          >
            <!-- Sun icon (shown in dark mode) -->
            <svg
              class="sun-icon"
              xmlns="http://www.w3.org/2000/svg"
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
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2" />
              <path d="M12 20v2" />
              <path d="m4.93 4.93 1.41 1.41" />
              <path d="m17.66 17.66 1.41 1.41" />
              <path d="M2 12h2" />
              <path d="M20 12h2" />
              <path d="m6.34 17.66-1.41 1.41" />
              <path d="m19.07 4.93-1.41 1.41" />
            </svg>
            <!-- Moon icon (shown in light mode) -->
            <svg
              class="moon-icon"
              xmlns="http://www.w3.org/2000/svg"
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
              <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
            </svg>
          </button>

          <!-- Contact CTA -->
          <a
            v-if="showHeaderCta"
            :href="`/#${headerCtaTarget}`"
            class="btn btn-outline btn-sm"
            @click.prevent="navigateSection(headerCtaTarget)"
          >
            {{ store.data.brand.headerCtaText }}
          </a>

          <!-- Mobile Hamburger Toggle -->
          <button
            v-if="hasMobileDrawerContent"
            id="menu-toggle"
            class="menu-toggle-btn"
            type="button"
            :aria-expanded="isMobileMenuOpen ? 'true' : 'false'"
            aria-controls="mobile-nav"
            aria-label="Buka menu navigasi"
            @click="toggleMobileMenu"
          >
            <span class="hamburger-bar"></span>
            <span class="hamburger-bar"></span>
            <span class="hamburger-bar"></span>
          </button>
        </div>
      </div>

      <!-- Mobile Drawer Navigation -->
      <div
        v-if="hasMobileDrawerContent"
        id="mobile-nav"
        class="mobile-nav-drawer"
        :class="{ open: isMobileMenuOpen }"
        :aria-hidden="isMobileMenuOpen ? 'false' : 'true'"
      >
        <div class="mobile-nav-inner">
          <ul v-if="navItems.length > 0" class="mobile-nav-list">
            <li v-for="item in navItems" :key="`mob-${item.id}`">
              <template v-if="item.children && item.children.length > 0">
                <button
                  type="button"
                  class="mobile-nav-link mobile-nav-group-btn"
                  :class="{ active: isGroupActive(item) }"
                  :aria-expanded="openMobileGroupId === item.id ? 'true' : 'false'"
                  @click="toggleMobileGroup(item.id)"
                >
                  <span>{{ item.label }}</span>
                  <svg
                    class="nav-chevron"
                    :class="{ rotated: openMobileGroupId === item.id }"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    aria-hidden="true"
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>
                <ul v-show="openMobileGroupId === item.id" class="mobile-nav-sublist">
                  <li v-for="child in item.children" :key="`mob-sub-${child.id}`">
                    <RouterLink
                      v-if="child.to"
                      :to="child.to"
                      class="mobile-nav-sublink"
                      :class="{ active: isNavActive(child) }"
                      @click="closeMobileMenu"
                    >
                      {{ child.label }}
                    </RouterLink>
                    <a
                      v-else-if="child.href && child.href.startsWith('#')"
                      :href="child.href"
                      class="mobile-nav-sublink"
                      :class="{ active: isNavActive(child) }"
                      @click.prevent="navigateSection(child.href.slice(1), true)"
                    >
                      {{ child.label }}
                    </a>
                    <a
                      v-else-if="isSameOriginPath(child.href)"
                      :href="child.href"
                      class="mobile-nav-sublink"
                      @click="closeMobileMenu"
                    >
                      {{ child.label }}
                    </a>
                    <a
                      v-else
                      :href="child.href"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="mobile-nav-sublink"
                      @click="closeMobileMenu"
                    >
                      {{ child.label }}
                    </a>
                  </li>
                </ul>
              </template>
              <RouterLink
                v-else-if="item.to"
                :to="item.to"
                class="mobile-nav-link"
                :class="{ active: isNavActive(item) }"
                @click="closeMobileMenu"
              >
                {{ item.label }}
              </RouterLink>
              <a
                v-else-if="item.href && item.href.startsWith('#')"
                :href="item.href"
                class="mobile-nav-link"
                :class="{ active: isNavActive(item) }"
                @click.prevent="navigateSection(item.href.slice(1), true)"
              >
                {{ item.label }}
              </a>
              <a
                v-else-if="isSameOriginPath(item.href)"
                :href="item.href"
                class="mobile-nav-link"
                @click="closeMobileMenu"
              >
                {{ item.label }}
              </a>
              <a
                v-else
                :href="item.href"
                target="_blank"
                rel="noopener noreferrer"
                class="mobile-nav-link"
                @click="closeMobileMenu"
              >
                {{ item.label }}
              </a>
            </li>
          </ul>
          <div v-if="hasText(mobileEmail) || store.validSocials.length > 0" class="mobile-nav-footer">
            <p v-if="hasText(mobileEmail)" class="text-muted text-sm">{{ mobileEmail }}</p>
            <div v-if="store.validSocials.length > 0" class="mobile-social-row">
              <a
                v-for="social in store.validSocials"
                :key="social.id || social.label"
                :href="social.url"
                target="_blank"
                rel="noopener noreferrer"
                class="social-icon-btn"
                :aria-label="social.label"
                :title="social.label"
              >
                <svg v-if="social.icon === 'github'" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path
                    d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.1-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"
                  />
                </svg>
                <svg v-else-if="social.icon === 'linkedin'" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path
                    d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76c.94 0 1.7-.76 1.7-1.7 0-.93-.76-1.7-1.7-1.7-.93 0-1.7.77-1.7 1.7 0 .94.77 1.7 1.7 1.7m1.4 9.74v-8.37H5.06v8.37h2.8z"
                  />
                </svg>
                <svg v-else-if="social.icon === 'instagram'" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path
                    d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"
                  />
                </svg>
                <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                  <polyline points="15 3 21 3 21 9" />
                  <line x1="10" y1="14" x2="21" y2="3" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>
    </header>
  </div>
</template>

<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useThemeStore } from '../stores/theme';
import { hasText, useSiteStore } from '../stores/site';

const themeStore = useThemeStore();
const store = useSiteStore();
const route = useRoute();
const router = useRouter();

const navItems = computed(() => store.visibleNavItems);
const hasBrand = computed(
  () =>
    hasText(store.data.brand?.name) ||
    hasText(store.data.brand?.sub) ||
    hasText(store.data.brand?.status)
);
const headerCtaTarget = computed(() => (store.data.brand?.headerCtaTarget || 'contact').replace(/^#/, ''));
const showHeaderCta = computed(() => {
  if (!hasText(store.data.brand?.headerCtaText)) return false;
  const target = headerCtaTarget.value;
  if (target in store.sectionVisibility) {
    return store.sectionVisibility[target];
  }
  return true;
});
const mobileEmail = computed(() => store.data.contact?.email || store.data.footer?.email || '');
const hasMobileDrawerContent = computed(
  () => navItems.value.length > 0 || hasText(mobileEmail.value) || store.validSocials.length > 0
);

const desktopNavRef = ref(null);
const isScrolled = ref(false);
const scrollProgress = ref(0);
const isMobileMenuOpen = ref(false);
const hoveredDropdownId = ref(null);
const pinnedDropdownId = ref(null);
const openMobileGroupId = ref(null);
const activeSection = ref('hero');
let closeDropdownTimer = null;

const isDropdownOpen = (id) => hoveredDropdownId.value === id || pinnedDropdownId.value === id;

const clearCloseDropdownTimer = () => {
  if (closeDropdownTimer) {
    clearTimeout(closeDropdownTimer);
    closeDropdownTimer = null;
  }
};

const openHover = (id) => {
  clearCloseDropdownTimer();
  hoveredDropdownId.value = id;
};

const closeDropdownNow = () => {
  clearCloseDropdownTimer();
  hoveredDropdownId.value = null;
  pinnedDropdownId.value = null;
};

const scheduleCloseHover = (id) => {
  clearCloseDropdownTimer();
  closeDropdownTimer = setTimeout(() => {
    if (hoveredDropdownId.value === id) {
      hoveredDropdownId.value = null;
    }
  }, 300);
};

const isSameOriginPath = (href) =>
  typeof href === 'string' &&
  (href.trim().startsWith('/') || href.trim().startsWith('https://playground.idebox.my.id'));

const isNavActive = (item) => {
  if (item.to) return route.path === item.to;
  const targetId = item.href?.startsWith('#') ? item.href.slice(1) : item.id;
  return route.path === '/' && activeSection.value === targetId;
};

const isGroupActive = (item) =>
  Array.isArray(item?.children) && item.children.some((child) => isNavActive(child));

const togglePin = (id) => {
  clearCloseDropdownTimer();
  pinnedDropdownId.value = pinnedDropdownId.value === id ? null : id;
};

const toggleMobileGroup = (id) => {
  openMobileGroupId.value = openMobileGroupId.value === id ? null : id;
};

const handleOutsideClick = (event) => {
  if (
    (pinnedDropdownId.value || hoveredDropdownId.value) &&
    desktopNavRef.value &&
    !desktopNavRef.value.contains(event.target)
  ) {
    closeDropdownNow();
  }
};

const handleKeyDown = (event) => {
  if (event.key === 'Escape') {
    closeDropdownNow();
  }
};

const navigateSection = async (sectionId, fromMobile = false) => {
  if (fromMobile) closeMobileMenu();
  if (route.path !== '/') {
    await router.push({ path: '/', hash: `#${sectionId}` });
    return;
  }
  const el = document.getElementById(sectionId);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth' });
  }
};

const toggleMobileMenu = () => {
  isMobileMenuOpen.value = !isMobileMenuOpen.value;
};

const closeMobileMenu = () => {
  isMobileMenuOpen.value = false;
};

const handleScroll = () => {
  const scrollY = window.scrollY || window.pageYOffset;
  isScrolled.value = scrollY > 20;

  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  if (docHeight > 0) {
    scrollProgress.value = Math.min(100, Math.max(0, (scrollY / docHeight) * 100));
  }

  // Active section spy
  const sectionIds = ['hero', 'about', 'skills', 'portfolio', 'blog', 'contact'];
  for (const id of sectionIds) {
    const el = document.getElementById(id);
    if (el) {
      const rect = el.getBoundingClientRect();
      if (rect.top <= 140 && rect.bottom >= 140) {
        activeSection.value = id;
        break;
      }
    }
  }
};

onMounted(() => {
  themeStore.initTheme();
  store.loadRemoteConfig();
  handleScroll();
  window.addEventListener('scroll', handleScroll, { passive: true });
  document.addEventListener('click', handleOutsideClick);
  document.addEventListener('keydown', handleKeyDown);
});

onUnmounted(() => {
  clearCloseDropdownTimer();
  window.removeEventListener('scroll', handleScroll);
  document.removeEventListener('click', handleOutsideClick);
  document.removeEventListener('keydown', handleKeyDown);
});
</script>
