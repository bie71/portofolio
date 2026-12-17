<template>
  <section
    v-if="store.sectionVisibility.hero"
    id="hero"
    ref="heroSectionRef"
    class="hero-section parallax-wrapper"
    aria-label="Bagian Pengenalan"
  >
    <!-- Parallax Background Layer 0 -->
    <div
      class="parallax-layer layer-back"
      :style="{ transform: `translate3d(0, ${parallaxOffsets.bg}px, 0)` }"
      aria-hidden="true"
    >
      <div class="geo-decor circle-large"></div>
      <div class="geo-decor square-rotated"></div>
    </div>

    <div class="container hero-container relative z-10">
      <!-- Left Column: Typography & CTAs -->
      <div
        class="hero-content"
        :style="{ transform: `translate3d(0, ${parallaxOffsets.content}px, 0)` }"
      >
        <div v-if="hasText(hero.badge)" class="hero-badge">
          <span>{{ hero.badge }}</span>
        </div>

        <h1 v-if="hasText(hero.greeting) || hasText(hero.name)" class="hero-title">
          <template v-if="hasText(hero.greeting)">{{ hero.greeting }}</template><template v-if="hasText(hero.greeting) && hasText(hero.name)">{{ ' ' }}</template><span v-if="hasText(hero.name)" class="gradient-text">{{ hero.name }}</span>
        </h1>

        <div v-if="typingWords.length > 0" class="hero-role-wrapper">
          <span v-if="hasText(hero.rolePrefix)" class="role-prefix">{{ hero.rolePrefix }}</span>
          <span class="typing-role">{{ currentTypingText }}<span class="typing-cursor">|</span></span>
        </div>

        <p v-if="hasText(hero.description)" class="hero-description">
          {{ hero.description }}
        </p>

        <!-- Action Buttons -->
        <div v-if="showPrimaryCta || showSecondaryCta || showGithubCta" class="hero-cta-group">
          <a
            v-if="showPrimaryCta"
            :href="hero.cta.href || '#'"
            class="btn btn-primary"
          >
            <img
              v-if="hasText(hero.cta.icon)"
              :src="resolveAssetUrl(hero.cta.icon)"
              alt=""
              class="btn-icon-svg"
              width="20"
              height="20"
            />
            <span>{{ hero.cta.text }}</span>
          </a>
          <a
            v-if="showSecondaryCta"
            :href="hero.secondaryCta.href || '#portfolio'"
            class="btn btn-secondary"
          >
            <span>{{ hero.secondaryCta.text }}</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M7 13l5 5 5-5M7 6l5 5 5-5" />
            </svg>
          </a>
          <a
            v-if="showGithubCta"
            :href="hero.githubCta.href"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-ghost"
            :aria-label="hero.githubCta.text"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path
                d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.1-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"
              />
            </svg>
            <span>{{ hero.githubCta.text }}</span>
          </a>
        </div>

        <!-- Quick Metrics Bar -->
        <div v-if="validStats.length > 0" class="hero-stats-row">
          <template v-for="(stat, idx) in validStats" :key="`stat-${idx}`">
            <div v-if="idx > 0" class="stat-divider"></div>
            <div class="stat-item">
              <div class="stat-number">{{ stat.number }}</div>
              <div class="stat-label">{{ stat.label }}</div>
            </div>
          </template>
        </div>
      </div>

      <!-- Right Column: Interactive 3D Depth Card with Parallax Badges & Code Particles -->
      <div v-if="hasVisualCol" class="hero-visual-col">
        <!-- Floating Code Particles -->
        <div
          v-if="validCodeChips.length > 0"
          class="code-particles-zone"
          :style="{ transform: `translate3d(0, ${parallaxOffsets.particles}px, 0)` }"
          aria-hidden="true"
        >
          <span
            v-for="(chip, idx) in validCodeChips.slice(0, 4)"
            :key="`chip-${idx}`"
            class="code-chip"
            :class="`chip-${idx + 1}`"
          >
            {{ chip }}
          </span>
        </div>

        <div
          ref="tiltCardRef"
          class="hero-tilt-card tilt-element"
          :style="cardStyle"
          @mouseenter="onMouseEnter"
          @mousemove="onMouseMove"
          @mouseleave="onMouseLeave"
        >
          <!-- Glow backdrop -->
          <div class="tilt-glow" :style="glowStyle"></div>

          <!-- Hero Image Wrapper -->
          <div v-if="hasText(hero.heroImage)" class="hero-avatar-frame">
            <img
              :src="resolveAssetUrl(hero.heroImage)"
              :alt="hero.name || 'Ilustrasi Developer'"
              class="hero-avatar-img"
              width="420"
              height="420"
              fetchpriority="high"
            />
          </div>

          <!-- Floating Parallax Badges -->
          <div
            v-for="(badge, idx) in validFloatingBadges"
            :key="badge.id || `badge-${idx}`"
            class="floating-badge"
            :class="`badge-${badge.type || (idx === 0 ? 'top-left' : idx === 1 ? 'bottom-right' : 'bottom-left')}`"
            :style="{ transform: `translate3d(0, ${badgeParallaxOffset(idx)}px, 0)` }"
          >
            <div class="badge-icon-box" :class="badgeColorClass(badge.icon)">
              <svg
                v-if="badge.icon === 'mobile'"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#10b981"
                stroke-width="2"
              >
                <rect x="5" y="2" width="14" height="20" rx="2" />
                <line x1="12" y1="18" x2="12.01" y2="18" />
              </svg>
              <svg
                v-else-if="badge.icon === 'box'"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#f59e0b"
                stroke-width="2"
              >
                <path d="M12 2l9 4.9V17L12 22 3 17V6.9L12 2z" />
                <path d="M12 12l9-4.9M12 12v10M12 12L3 7.1" />
              </svg>
              <svg
                v-else
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#38bdf8"
                stroke-width="2"
              >
                <rect x="2" y="2" width="20" height="8" rx="2" />
                <rect x="2" y="14" width="20" height="8" rx="2" />
                <line x1="6" y1="6" x2="6.01" y2="6" />
                <line x1="6" y1="18" x2="6.01" y2="18" />
              </svg>
            </div>
            <div class="badge-meta">
              <div class="badge-heading">{{ badge.title }}</div>
              <div v-if="hasText(badge.sub)" class="badge-sub">{{ badge.sub }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Scroll Indicator Down -->
    <a
      v-if="hasText(hero.scrollHint) && nextSectionHref"
      :href="nextSectionHref"
      class="scroll-down-indicator"
      aria-label="Scroll ke bagian berikutnya"
    >
      <span class="mouse-icon">
        <span class="wheel-icon"></span>
      </span>
      <span class="scroll-hint">{{ hero.scrollHint }}</span>
    </a>
  </section>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { resolveAssetUrl } from '../utils/assets';
import { hasText, useSiteStore } from '../stores/site';

const store = useSiteStore();
const hero = computed(() => store.data.hero || {});

const typingWords = computed(() =>
  (hero.value.typingRoles || []).map((w) => String(w || '').trim()).filter(Boolean)
);

const validStats = computed(() =>
  (hero.value.stats || []).filter((s) => hasText(s?.number) || hasText(s?.label))
);

const validCodeChips = computed(() =>
  (hero.value.codeChips || []).map((c) => String(c || '').trim()).filter(Boolean)
);

const validFloatingBadges = computed(() =>
  (hero.value.floatingBadges || []).filter((b) => hasText(b?.title) || hasText(b?.sub))
);

const showPrimaryCta = computed(() => hasText(hero.value.cta?.text));
const showSecondaryCta = computed(() => {
  if (!hasText(hero.value.secondaryCta?.text)) return false;
  const href = (hero.value.secondaryCta?.href || '').trim();
  if (href.startsWith('#')) {
    const id = href.slice(1);
    if (id in store.sectionVisibility) return store.sectionVisibility[id];
  }
  return true;
});
const showGithubCta = computed(
  () => hasText(hero.value.githubCta?.text) && hasText(hero.value.githubCta?.href)
);

const hasVisualCol = computed(
  () =>
    hasText(hero.value.heroImage) ||
    validCodeChips.value.length > 0 ||
    validFloatingBadges.value.length > 0
);

const nextSectionHref = computed(() => {
  const order = ['about', 'skills', 'portfolio', 'blog', 'contact'];
  const next = order.find((id) => store.sectionVisibility[id]);
  return next ? `#${next}` : '';
});

const badgeColorClass = (icon) => {
  if (icon === 'mobile') return 'bg-emerald-subtle';
  if (icon === 'box') return 'bg-amber-subtle';
  return 'bg-blue-subtle';
};

// --- Typewriter Effect ---
const currentTypingText = ref('');
let wordIndex = 0;
let charIndex = 0;
let isDeleting = true;
let typingTimeout = null;

const stopTyping = () => {
  if (typingTimeout) {
    clearTimeout(typingTimeout);
    typingTimeout = null;
  }
};

const typeStep = () => {
  const words = typingWords.value;
  if (!words.length) {
    currentTypingText.value = '';
    return;
  }
  if (wordIndex >= words.length) wordIndex = 0;
  const currentWord = words[wordIndex];

  if (isDeleting) {
    charIndex = Math.max(0, charIndex - 1);
    currentTypingText.value = currentWord.substring(0, charIndex);
  } else {
    charIndex = Math.min(currentWord.length, charIndex + 1);
    currentTypingText.value = currentWord.substring(0, charIndex);
  }

  let delay = isDeleting ? 40 : 90;

  if (!isDeleting && charIndex === currentWord.length) {
    delay = 2000;
    isDeleting = true;
  } else if (isDeleting && charIndex === 0) {
    isDeleting = false;
    wordIndex = (wordIndex + 1) % words.length;
    delay = 400;
  }

  typingTimeout = setTimeout(typeStep, delay);
};

const restartTyping = () => {
  stopTyping();
  const words = typingWords.value;
  if (!words.length) {
    currentTypingText.value = '';
    return;
  }
  wordIndex = 0;
  charIndex = words[0].length;
  isDeleting = true;
  currentTypingText.value = words[0];
  if (words.length > 1) {
    typingTimeout = setTimeout(typeStep, 1800);
  }
};

watch(
  () => typingWords.value.join('||'),
  () => {
    restartTyping();
  }
);

// --- 3D Card Tilt Interaction ---
const tiltCardRef = ref(null);
const tiltX = ref(0);
const tiltY = ref(0);
const glowX = ref(50);
const glowY = ref(50);
const isHovering = ref(false);

const cardStyle = computed(() => {
  if (!isHovering.value) {
    return {
      transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
      transition: 'transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1)',
    };
  }
  return {
    transform: `perspective(1000px) rotateX(${tiltX.value}deg) rotateY(${tiltY.value}deg) scale3d(1.02, 1.02, 1.02)`,
    transition: 'transform 0.1s ease-out',
  };
});

const glowStyle = computed(() => ({
  background: `radial-gradient(circle at ${glowX.value}% ${glowY.value}%, rgba(56, 189, 248, 0.25), transparent 70%)`,
}));

const onMouseEnter = () => {
  isHovering.value = true;
};

const onMouseMove = (e) => {
  if (!tiltCardRef.value) return;
  const rect = tiltCardRef.value.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  const centerX = rect.width / 2;
  const centerY = rect.height / 2;

  const maxTilt = 12;
  tiltX.value = -((y - centerY) / centerY) * maxTilt;
  tiltY.value = ((x - centerX) / centerX) * maxTilt;

  glowX.value = (x / rect.width) * 100;
  glowY.value = (y / rect.height) * 100;
};

const onMouseLeave = () => {
  isHovering.value = false;
  tiltX.value = 0;
  tiltY.value = 0;
};

// --- Smooth Parallax Scroll Effect ---
const heroSectionRef = ref(null);
const currentScrollY = ref(0);
let targetScrollY = 0;
let rafId = null;
let heroObserver = null;
let isHeroVisible = true;

const parallaxOffsets = computed(() => {
  const y = currentScrollY.value;
  return {
    bg: -(y * 0.15).toFixed(2),
    content: -(y * 0.06).toFixed(2),
    particles: -(y * 0.22).toFixed(2),
    badge1: -(y * 0.35).toFixed(2),
    badge2: -(y * 0.48).toFixed(2),
    badge3: -(y * 0.28).toFixed(2),
  };
});

const badgeParallaxOffset = (idx) => {
  if (idx === 0) return parallaxOffsets.value.badge1;
  if (idx === 1) return parallaxOffsets.value.badge2;
  return parallaxOffsets.value.badge3;
};

const updateParallax = () => {
  targetScrollY = window.scrollY || 0;
  currentScrollY.value += (targetScrollY - currentScrollY.value) * 0.12;

  if (isHeroVisible && Math.abs(targetScrollY - currentScrollY.value) > 0.05) {
    rafId = requestAnimationFrame(updateParallax);
  } else if (isHeroVisible) {
    rafId = requestAnimationFrame(updateParallax);
  } else {
    rafId = null;
  }
};

const onWindowScroll = () => {
  if (isHeroVisible && !rafId) {
    rafId = requestAnimationFrame(updateParallax);
  }
};

onMounted(() => {
  restartTyping();

  if (typeof window !== 'undefined') {
    window.addEventListener('scroll', onWindowScroll, { passive: true });
    if ('IntersectionObserver' in window && heroSectionRef.value) {
      heroObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isHeroVisible = entry.isIntersecting;
            if (isHeroVisible && !rafId) {
              rafId = requestAnimationFrame(updateParallax);
            }
          });
        },
        { threshold: 0 }
      );
      heroObserver.observe(heroSectionRef.value);
    }
    rafId = requestAnimationFrame(updateParallax);
  }
});

onUnmounted(() => {
  stopTyping();
  if (typeof window !== 'undefined') {
    window.removeEventListener('scroll', onWindowScroll);
  }
  if (heroObserver) {
    heroObserver.disconnect();
  }
  if (rafId) {
    cancelAnimationFrame(rafId);
  }
});
</script>

<style scoped>
.typing-cursor {
  display: inline-block;
  margin-left: 2px;
  animation: blink 0.9s infinite;
  color: var(--accent-cyan);
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}
</style>
