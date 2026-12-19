<template>
  <div class="site-wrapper relative min-h-screen selection:bg-cyan-500 selection:text-white">
    <AmbientBackground />
    <HeaderNav />

    <main id="main-content" class="docs-page">
      <div class="container">
        <!-- Page Hero -->
        <div class="docs-hero">
          <span class="section-tag">Documentation &amp; Engineering Runbook</span>
          <h1 class="docs-title">
            Idebox <span class="gradient-text">Docs</span>
          </h1>
          <p class="docs-subtitle">
            Dokumentasi lengkap arsitektur Frontend &amp; Backend, daftar fitur, panduan 60+ Developer Tools, infrastruktur VPS Podman Quadlets, alur CI/CD, DNS domain, dan command operasional.
          </p>

          <div class="docs-status-bar">
            <span class="docs-status-pill">
              <span class="docs-dot"></span>
              <span>Powered by idebox-api (PostgreSQL)</span>
            </span>
            <span v-if="docs.length" class="docs-status-meta">
              <strong>{{ docs.length }}</strong> section dokumentasi
            </span>
            <button type="button" class="docs-refresh-btn" :disabled="loading" @click="fetchDocs">
              {{ loading ? 'Memuat...' : 'Muat Ulang' }}
            </button>
          </div>
        </div>

        <!-- Loading State -->
        <div v-if="loading && !docs.length" class="docs-state-card">
          <p class="docs-state-title">Memuat dokumentasi dari api.idebox.my.id...</p>
          <p class="docs-state-sub">Mengambil daftar isi dan konten terbaru dari PostgreSQL.</p>
        </div>

        <!-- Error State -->
        <div v-else-if="error && !docs.length" class="docs-state-card docs-state-error">
          <p class="docs-state-title">Gagal memuat dokumentasi</p>
          <p class="docs-state-sub">{{ error }}</p>
          <button type="button" class="btn btn-primary btn-sm" style="margin-top:0.85rem" @click="fetchDocs">
            Coba Lagi
          </button>
        </div>

        <!-- Main Docs Layout -->
        <div v-else class="docs-layout">
          <!-- Mobile TOC Toggle -->
          <div class="docs-mobile-toc">
            <button type="button" class="docs-mobile-toc-btn" @click="mobileTocOpen = !mobileTocOpen">
              <span>Daftar Isi ({{ filteredDocs.length }} Section)</span>
              <span>{{ mobileTocOpen ? '▲' : '▼' }}</span>
            </button>
            <div v-if="mobileTocOpen" class="docs-mobile-toc-panel">
              <input
                v-model="searchQuery"
                type="search"
                class="docs-search-input"
                placeholder="Cari topik, Podman, DNS, CI/CD, tools..."
              />
              <ol class="toc-list">
                <li v-for="(item, idx) in filteredDocs" :key="`mob-${item.id}`">
                  <a
                    :href="`#${item.slug}`"
                    class="toc-link"
                    :class="{ active: activeSlug === item.slug }"
                    @click.prevent="scrollToSection(item.slug, true)"
                  >
                    <span class="toc-num">{{ String(idx + 1).padStart(2, '0') }}</span>
                    <span class="toc-text">{{ item.title }}</span>
                    <span class="toc-badge">{{ item.badge }}</span>
                  </a>
                </li>
              </ol>
            </div>
          </div>

          <!-- Sticky Sidebar TOC (Desktop) -->
          <aside class="docs-sidebar" aria-label="Daftar Isi Dokumentasi">
            <div class="docs-sidebar-card">
              <div class="toc-header">
                <span class="toc-title">Daftar Isi</span>
                <span class="toc-count">{{ filteredDocs.length }}</span>
              </div>

              <input
                v-model="searchQuery"
                type="search"
                class="docs-search-input"
                placeholder="Cari topik, Podman, DNS..."
              />

              <!-- Category Filter Pills -->
              <div class="toc-categories">
                <button
                  v-for="cat in categories"
                  :key="cat"
                  type="button"
                  class="toc-cat-pill"
                  :class="{ active: selectedCategory === cat }"
                  @click="selectedCategory = cat"
                >
                  {{ cat }}
                </button>
              </div>

              <!-- Section Links -->
              <ol class="toc-list">
                <li v-for="(item, idx) in filteredDocs" :key="item.id">
                  <a
                    :href="`#${item.slug}`"
                    class="toc-link"
                    :class="{ active: activeSlug === item.slug }"
                    @click.prevent="scrollToSection(item.slug)"
                  >
                    <span class="toc-num">{{ String(idx + 1).padStart(2, '0') }}</span>
                    <span class="toc-text">{{ item.title }}</span>
                    <span class="toc-badge">{{ item.badge }}</span>
                  </a>
                </li>
              </ol>

              <div class="toc-footer">
                <RouterLink to="/tools" class="toc-quick-link">Buka Developer Tools →</RouterLink>
                <a
                  href="https://github.com/bie71/idebox-api"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="toc-quick-link"
                >
                  Repo idebox-api ↗
                </a>
              </div>
            </div>
          </aside>

          <!-- Sections Content -->
          <div class="docs-content" @click="onContentClick">
            <div v-if="!filteredDocs.length" class="docs-state-card">
              <p class="docs-state-title">Tidak ada section yang cocok</p>
              <p class="docs-state-sub">Coba ubah kata kunci pencarian atau pilih kategori "Semua".</p>
              <button
                type="button"
                class="btn btn-outline btn-sm"
                style="margin-top:0.75rem"
                @click="searchQuery = ''; selectedCategory = 'Semua'"
              >
                Reset Filter
              </button>
            </div>

            <article
              v-for="(item, idx) in filteredDocs"
              :id="item.slug"
              :key="item.id"
              class="docs-section-card"
            >
              <header class="docs-section-head">
                <div class="docs-section-meta-row">
                  <span class="docs-section-index">Section {{ String(idx + 1).padStart(2, '0') }}</span>
                  <span class="docs-section-cat">{{ item.category }}</span>
                  <span class="docs-section-badge">{{ item.badge }}</span>
                </div>
                <h2 class="docs-section-title">
                  <a :href="`#${item.slug}`" class="docs-anchor" @click.prevent="copySectionLink(item.slug)">#</a>
                  {{ item.title }}
                </h2>
                <p v-if="item.summary" class="docs-section-summary">{{ item.summary }}</p>
              </header>

              <div class="docs-markdown" v-html="renderMarkdown(item.content_md)"></div>

              <footer class="docs-section-foot">
                <span>Diperbarui oleh <strong>@{{ item.updated_by || 'system' }}</strong></span>
                <span>{{ formatDate(item.updated_at) }}</span>
              </footer>
            </article>

            <div v-if="docsHasMore" style="display:flex;justify-content:center;margin-top:1.5rem">
              <button
                type="button"
                class="btn btn-outline btn-sm"
                :disabled="docsLoadingMore"
                @click="loadMoreDocs"
              >
                {{ docsLoadingMore ? 'Memuat...' : 'Muat Lebih Banyak Section' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>

    <FooterSection />
    <ToastNotification />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import AmbientBackground from '../components/AmbientBackground.vue';
import HeaderNav from '../components/HeaderNav.vue';
import FooterSection from '../components/FooterSection.vue';
import ToastNotification from '../components/ToastNotification.vue';
import { useToastStore } from '../stores/toast';
import { API_BASE } from '../config/api';

const route = useRoute();
const toast = useToastStore();

const docs = ref([]);
const loading = ref(false);
const docsLoadingMore = ref(false);
const docsHasMore = ref(false);
const docsNextCursor = ref(null);
const error = ref('');
let docsRequestSeq = 0;
const searchQuery = ref('');
const selectedCategory = ref('Semua');
const activeSlug = ref('');
const mobileTocOpen = ref(false);
let scrollLockTimer = null;
let isProgrammaticScroll = false;

const getHeaderHeight = () => {
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--header-height');
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) ? parsed : 76;
};

marked.setOptions({
  breaks: true,
  gfm: true,
});

const categories = computed(() => {
  const set = new Set(['Semua']);
  docs.value.forEach((d) => {
    if (d.category) set.add(d.category);
  });
  return Array.from(set);
});

const filteredDocs = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return docs.value.filter((item) => {
    if (selectedCategory.value !== 'Semua' && item.category !== selectedCategory.value) {
      return false;
    }
    if (!q) return true;
    const hay = `${item.title} ${item.summary} ${item.category} ${item.badge} ${item.content_md}`.toLowerCase();
    return hay.includes(q);
  });
});

const renderMarkdown = (md) => {
  const rawHtml = marked.parse(md || '');
  const clean = DOMPurify.sanitize(rawHtml);
  // Inject a copy button wrapper into every <pre> code block
  return clean.replace(
    /<pre><code(.*?)>/g,
    '<div class="docs-code-block"><button type="button" class="docs-copy-code" data-copy-code="1">Copy</button><pre><code$1>'
  ).replace(/<\/code><\/pre>/g, '</code></pre></div>');
};

const onContentClick = async (event) => {
  const btn = event.target.closest('[data-copy-code]');
  if (!btn) return;
  const block = btn.closest('.docs-code-block');
  const codeEl = block?.querySelector('code');
  if (!codeEl) return;
  try {
    await navigator.clipboard.writeText(codeEl.textContent || '');
    const orig = btn.textContent;
    btn.textContent = 'Copied!';
    toast.showToast('Command / kode disalin!');
    setTimeout(() => {
      btn.textContent = orig;
    }, 1500);
  } catch {
    toast.showToast('Gagal menyalin kode.');
  }
};

const copySectionLink = async (slug) => {
  scrollToSection(slug);
  const url = `${window.location.origin}/docs#${slug}`;
  try {
    await navigator.clipboard.writeText(url);
    toast.showToast('Link section disalin!');
  } catch {
    // ignore
  }
};

const scrollToSection = (slug, closeMobile = false) => {
  if (closeMobile) mobileTocOpen.value = false;
  activeSlug.value = slug;
  const el = document.getElementById(slug);
  if (el) {
    isProgrammaticScroll = true;
    if (scrollLockTimer) clearTimeout(scrollLockTimer);
    const headerOffset = getHeaderHeight() + 24;
    const targetTop = Math.max(0, el.getBoundingClientRect().top + window.scrollY - headerOffset);
    window.scrollTo({ top: targetTop, behavior: 'smooth' });
    history.replaceState(null, '', `/docs#${slug}`);
    scrollLockTimer = setTimeout(() => {
      isProgrammaticScroll = false;
    }, 750);
  }
};

const formatDate = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const handleScrollSpy = () => {
  if (isProgrammaticScroll) return;
  const list = filteredDocs.value;
  if (!list.length) return;

  const atBottom =
    window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 8;
  if (atBottom) {
    activeSlug.value = list[list.length - 1].slug;
    return;
  }

  const threshold = getHeaderHeight() + 64;
  let current = list[0].slug;
  for (const item of list) {
    const el = document.getElementById(item.slug);
    if (el) {
      const rect = el.getBoundingClientRect();
      if (rect.top <= threshold) {
        current = item.slug;
      }
    }
  }
  activeSlug.value = current;
};

const DOCS_PAGE_LIMIT = 50;

const fetchDocsPage = async (append = false) => {
  if (append && (!docsNextCursor.value || docsLoadingMore.value || loading.value)) return;
  const seq = ++docsRequestSeq;
  if (append) {
    docsLoadingMore.value = true;
  } else {
    loading.value = true;
  }
  error.value = '';
  try {
    const params = new URLSearchParams({ limit: String(DOCS_PAGE_LIMIT) });
    if (append && docsNextCursor.value) params.set('cursor', String(docsNextCursor.value));
    const res = await fetch(`${API_BASE}/v1/docs?${params.toString()}`);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const payload = await res.json();
    if (seq !== docsRequestSeq) return;
    const incoming = Array.isArray(payload.items) ? payload.items : [];
    if (append) {
      const seen = new Set(docs.value.map((d) => d.id));
      docs.value = [...docs.value, ...incoming.filter((d) => !seen.has(d.id))];
    } else {
      docs.value = incoming;
    }
    docsNextCursor.value = payload.next_cursor || null;
    docsHasMore.value = Boolean(payload.has_more && payload.next_cursor);
    if (docs.value.length && !activeSlug.value) {
      activeSlug.value = docs.value[0].slug;
    }
    if (!append) {
      await nextTick();
      if (route.hash) {
        const target = route.hash.replace(/^#/, '');
        if (target) scrollToSection(target);
      }
    }
  } catch (err) {
    if (seq !== docsRequestSeq) return;
    error.value = err.message || 'Tidak dapat terhubung ke server dokumentasi.';
  } finally {
    if (seq === docsRequestSeq) {
      loading.value = false;
      docsLoadingMore.value = false;
    }
  }
};

const fetchDocs = () => fetchDocsPage(false);
const loadMoreDocs = () => fetchDocsPage(true);

onMounted(() => {
  fetchDocs();
  window.addEventListener('scroll', handleScrollSpy, { passive: true });
});

onUnmounted(() => {
  window.removeEventListener('scroll', handleScrollSpy);
  if (scrollLockTimer) clearTimeout(scrollLockTimer);
});
</script>

<style scoped>
.docs-page {
  padding-top: calc(var(--header-height) + 2.5rem);
  padding-bottom: 5rem;
}

.docs-hero {
  text-align: center;
  max-width: 780px;
  margin: 0 auto 2.5rem;
}

.docs-title {
  font-size: clamp(2.1rem, 4.5vw, 3.2rem);
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--text-main);
  margin: 0.75rem 0 0.85rem;
}

.docs-subtitle {
  font-size: 1rem;
  line-height: 1.7;
  color: var(--text-muted);
  margin-bottom: 1.35rem;
}

.docs-status-bar {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
}

.docs-status-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.38rem 0.85rem;
  border-radius: var(--radius-full);
  background: var(--bg-surface-card);
  border: 1px solid var(--border-subtle);
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-main);
}

.docs-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--accent-emerald);
  box-shadow: 0 0 10px var(--accent-emerald);
}

.docs-status-meta {
  font-size: 0.84rem;
  color: var(--text-muted);
}

.docs-refresh-btn {
  padding: 0.38rem 0.85rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface-elevated);
  color: var(--text-main);
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.docs-refresh-btn:hover:not(:disabled) {
  border-color: var(--border-hover);
  color: var(--accent-cyan);
}

.docs-state-card {
  max-width: 560px;
  margin: 2rem auto;
  padding: 2rem;
  text-align: center;
  border-radius: var(--radius-lg);
  background: var(--bg-surface-card);
  border: 1px solid var(--border-subtle);
}

.docs-state-error {
  border-color: rgba(239, 68, 68, 0.35);
}

.docs-state-title {
  font-weight: 700;
  color: var(--text-main);
  margin-bottom: 0.35rem;
}

.docs-state-sub {
  font-size: 0.88rem;
  color: var(--text-muted);
}

/* 2-Column Layout */
.docs-layout {
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr);
  gap: 1.75rem;
  align-items: start;
}

.docs-mobile-toc {
  display: none;
}

.docs-sidebar {
  position: sticky;
  top: calc(var(--header-height) + 1.25rem);
}

.docs-sidebar-card {
  background: var(--bg-surface-card);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: 1.15rem;
  backdrop-filter: blur(16px);
  box-shadow: var(--shadow-subtle);
  max-height: calc(100vh - var(--header-height) - 2.5rem);
  overflow-y: auto;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.docs-sidebar-card::-webkit-scrollbar {
  display: none;
}

.toc-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.75rem;
}

.toc-title {
  font-size: 0.8rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-dim);
}

.toc-count {
  font-family: var(--font-mono);
  font-size: 0.74rem;
  padding: 0.12rem 0.5rem;
  border-radius: 999px;
  background: rgba(56, 189, 248, 0.12);
  color: var(--accent-cyan);
  font-weight: 700;
}

.docs-search-input {
  width: 100%;
  padding: 0.55rem 0.78rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-subtle);
  background: var(--bg-input);
  color: var(--text-main);
  font-size: 0.84rem;
  outline: none;
  margin-bottom: 0.75rem;
}

.docs-search-input:focus {
  border-color: var(--accent-cyan);
}

.toc-categories {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin-bottom: 0.85rem;
}

.toc-cat-pill {
  padding: 0.22rem 0.58rem;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--text-muted);
  background: var(--bg-input);
  border: 1px solid var(--border-subtle);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.toc-cat-pill.active,
.toc-cat-pill:hover {
  color: var(--accent-cyan);
  border-color: var(--border-hover);
  background: rgba(56, 189, 248, 0.1);
}

.toc-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.toc-link {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.62rem;
  border-radius: var(--radius-sm);
  font-size: 0.83rem;
  font-weight: 500;
  color: var(--text-muted);
  text-decoration: none;
  border: 1px solid transparent;
  transition: all var(--transition-fast);
}

.toc-link:hover {
  background: var(--bg-surface-elevated);
  color: var(--text-main);
}

.toc-link.active {
  background: rgba(56, 189, 248, 0.12);
  border-color: rgba(56, 189, 248, 0.3);
  color: var(--accent-cyan);
  font-weight: 700;
}

.toc-num {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--text-dim);
  flex-shrink: 0;
}

.toc-text {
  flex: 1;
  min-width: 0;
  line-height: 1.35;
}

.toc-badge {
  font-family: var(--font-mono);
  font-size: 0.66rem;
  font-weight: 700;
  padding: 0.1rem 0.38rem;
  border-radius: 5px;
  background: var(--bg-input);
  color: var(--text-dim);
  flex-shrink: 0;
}

.toc-footer {
  margin-top: 1rem;
  padding-top: 0.85rem;
  border-top: 1px solid var(--border-subtle);
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.toc-quick-link {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--accent-cyan);
  text-decoration: none;
}

.toc-quick-link:hover {
  text-decoration: underline;
}

/* Section Cards */
.docs-content {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  min-width: 0;
}

.docs-section-card {
  scroll-margin-top: 0.75rem;
  background: var(--bg-surface-card);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: 1.75rem 2rem;
  box-shadow: var(--shadow-elevated);
  backdrop-filter: blur(16px);
}

.docs-section-head {
  padding-bottom: 1.1rem;
  margin-bottom: 1.25rem;
  border-bottom: 1px solid var(--border-subtle);
}

.docs-section-meta-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.55rem;
}

.docs-section-index {
  font-family: var(--font-mono);
  font-size: 0.74rem;
  font-weight: 700;
  color: var(--accent-cyan);
  text-transform: uppercase;
}

.docs-section-cat {
  font-size: 0.74rem;
  font-weight: 600;
  padding: 0.15rem 0.55rem;
  border-radius: 999px;
  background: var(--bg-surface-elevated);
  color: var(--text-muted);
  border: 1px solid var(--border-subtle);
}

.docs-section-badge {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.15rem 0.5rem;
  border-radius: 6px;
  background: rgba(16, 185, 129, 0.12);
  color: var(--accent-emerald);
}

.docs-section-title {
  font-size: clamp(1.3rem, 2.5vw, 1.65rem);
  font-weight: 800;
  color: var(--text-main);
  margin: 0;
  line-height: 1.3;
}

.docs-anchor {
  color: var(--accent-cyan);
  text-decoration: none;
  margin-right: 0.35rem;
  opacity: 0.55;
  transition: opacity var(--transition-fast);
}

.docs-anchor:hover {
  opacity: 1;
}

.docs-section-summary {
  margin-top: 0.45rem;
  font-size: 0.92rem;
  color: var(--text-muted);
  line-height: 1.6;
}

.docs-section-foot {
  margin-top: 1.5rem;
  padding-top: 0.85rem;
  border-top: 1px solid var(--border-subtle);
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.5rem;
  font-size: 0.78rem;
  color: var(--text-dim);
}

/* Markdown Typography */
.docs-markdown {
  color: var(--text-main);
  font-size: 0.94rem;
  line-height: 1.75;
}

.docs-markdown :deep(h2),
.docs-markdown :deep(h3),
.docs-markdown :deep(h4) {
  color: var(--text-main);
  font-weight: 700;
  margin-top: 1.45rem;
  margin-bottom: 0.65rem;
  line-height: 1.35;
}

.docs-markdown :deep(h3) {
  font-size: 1.12rem;
  color: var(--accent-cyan);
}

.docs-markdown :deep(h4) {
  font-size: 0.98rem;
}

.docs-markdown :deep(p) {
  margin-bottom: 0.85rem;
  color: var(--text-muted);
}

.docs-markdown :deep(strong) {
  color: var(--text-main);
  font-weight: 700;
}

.docs-markdown :deep(ul),
.docs-markdown :deep(ol) {
  margin: 0.5rem 0 1rem 1.35rem;
  color: var(--text-muted);
}

.docs-markdown :deep(li) {
  margin-bottom: 0.38rem;
}

.docs-markdown :deep(hr) {
  border: 0;
  border-top: 1px solid var(--border-subtle);
  margin: 1.35rem 0;
}

.docs-markdown :deep(blockquote) {
  margin: 1rem 0;
  padding: 0.85rem 1.1rem;
  border-left: 3px solid var(--accent-cyan);
  background: rgba(56, 189, 248, 0.08);
  border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
  color: var(--text-main);
}

.docs-markdown :deep(blockquote p) {
  margin: 0;
  color: var(--text-main);
}

.docs-markdown :deep(p),
.docs-markdown :deep(li) {
  overflow-wrap: anywhere;
}

.docs-markdown :deep(code) {
  font-family: var(--font-mono);
  font-size: 0.84em;
  padding: 0.14rem 0.42rem;
  border-radius: 5px;
  background: var(--bg-surface-elevated);
  color: var(--accent-cyan);
  border: 1px solid var(--border-subtle);
  overflow-wrap: anywhere;
  word-break: break-word;
  max-width: 100%;
}

.docs-markdown :deep(.docs-code-block) {
  position: relative;
  margin: 0.9rem 0 1.15rem;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  background: var(--bg-input);
  overflow: hidden;
}

.docs-markdown :deep(.docs-copy-code) {
  position: absolute;
  top: 0.55rem;
  right: 0.65rem;
  z-index: 2;
  padding: 0.24rem 0.62rem;
  border-radius: 6px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface-elevated);
  color: var(--accent-cyan);
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.docs-markdown :deep(.docs-copy-code:hover) {
  border-color: var(--border-hover);
}

.docs-markdown :deep(pre) {
  margin: 0;
  padding: 1.05rem 1.15rem;
  padding-right: 4.5rem;
  overflow-x: auto;
  font-family: var(--font-mono);
  font-size: 0.84rem;
  line-height: 1.65;
  color: var(--text-main);
}

.docs-markdown :deep(pre code) {
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font-size: inherit;
}

.docs-markdown :deep(table) {
  width: 100%;
  border-collapse: collapse;
  margin: 0.9rem 0 1.25rem;
  font-size: 0.86rem;
  display: block;
  overflow-x: auto;
}

.docs-markdown :deep(th),
.docs-markdown :deep(td) {
  padding: 0.65rem 0.85rem;
  border: 1px solid var(--border-subtle);
  text-align: left;
  vertical-align: top;
}

.docs-markdown :deep(th) {
  background: var(--bg-surface-elevated);
  color: var(--text-main);
  font-weight: 700;
  white-space: nowrap;
}

.docs-markdown :deep(td) {
  color: var(--text-muted);
}

@media (max-width: 1024px) {
  .docs-layout {
    grid-template-columns: 1fr;
  }

  .docs-sidebar {
    display: none;
  }

  .docs-mobile-toc {
    display: block;
  }

  .docs-mobile-toc-btn {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.85rem 1.1rem;
    border-radius: var(--radius-md);
    background: var(--bg-surface-card);
    border: 1px solid var(--border-subtle);
    color: var(--text-main);
    font-weight: 700;
    font-size: 0.9rem;
    cursor: pointer;
  }

  .docs-mobile-toc-panel {
    margin-top: 0.6rem;
    padding: 1rem;
    border-radius: var(--radius-md);
    background: var(--bg-surface-card);
    border: 1px solid var(--border-subtle);
  }

  .docs-section-card {
    padding: 1.25rem 1.15rem;
  }
}
</style>
