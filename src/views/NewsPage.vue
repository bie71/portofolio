<template>
  <div class="site-wrapper relative min-h-screen selection:bg-cyan-500 selection:text-white">
    <AmbientBackground />
    <HeaderNav />

    <main id="main-content" class="news-page">
      <div class="container">
        <!-- Page Header -->
        <div class="page-hero">
          <span class="section-tag">Auto-Updated Tech & Security Feed</span>
          <h1 class="page-title">
            Tech <span class="gradient-text">News</span> Radar
          </h1>
          <p class="page-subtitle">
            Kurasi otomatis berita terbaru dari The Hacker News, BleepingComputer, Ars Technica, TechCrunch, MIT Technology Review, The Verge, dan Hacker News (YC).
          </p>

          <!-- Meta Status Pill -->
          <div class="status-bar">
            <span class="status-pill">
              <span class="status-dot"></span>
              <span>Live API Rust VPS • Cache 15 menit</span>
            </span>
            <span v-if="updatedAtFormatted" class="status-meta">
              Terakhir diperbarui: <strong>{{ updatedAtFormatted }}</strong>
            </span>
            <button
              type="button"
              class="refresh-btn"
              :disabled="isLoading"
              @click="loadNews(true)"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                :class="{ spinning: isLoading }"
              >
                <path d="M21 12a9 9 0 1 1-2.64-6.36" />
                <polyline points="21 3 21 9 15 9" />
              </svg>
              <span>{{ isLoading ? 'Memuat...' : 'Muat Ulang' }}</span>
            </button>
          </div>
        </div>

        <!-- Filter & Search Controls -->
        <div class="news-controls">
          <div class="category-pills" role="tablist" aria-label="Filter Kategori Berita">
            <button
              v-for="cat in categories"
              :key="cat"
              type="button"
              class="filter-pill"
              :class="{ active: selectedCategory === cat }"
              @click="selectCategory(cat)"
            >
              {{ cat }}
            </button>
          </div>

          <div class="search-source-row">
            <div class="search-box">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="search-icon">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                v-model="searchQuery"
                type="search"
                class="search-input"
                placeholder="Cari berita (misal: AI, CVE, Linux, zero-day, cloud)..."
              />
            </div>

            <select v-model="selectedSource" class="source-select" aria-label="Filter Sumber Berita">
              <option value="all">Semua Sumber ({{ activeSourceCount }})</option>
              <option v-for="src in availableSources" :key="src.id" :value="src.id">
                {{ src.name }} ({{ src.count }})
              </option>
            </select>
          </div>
        </div>

        <!-- Loading Skeleton -->
        <div v-if="isLoading && items.length === 0" class="news-grid">
          <div v-for="n in 6" :key="n" class="news-card skeleton-card">
            <div class="skeleton-thumb"></div>
            <div class="skeleton-body">
              <div class="skeleton-line short"></div>
              <div class="skeleton-line"></div>
              <div class="skeleton-line"></div>
              <div class="skeleton-line medium"></div>
            </div>
          </div>
        </div>

        <!-- Error State -->
        <div v-else-if="errorMsg" class="empty-state">
          <p class="empty-title">{{ errorMsg }}</p>
          <button type="button" class="tool-btn-retry" @click="loadNews(true)">Coba Lagi</button>
        </div>

        <!-- Empty Search Result -->
        <div v-else-if="filteredItems.length === 0" class="empty-state">
          <p class="empty-title">Tidak ada berita yang cocok dengan filter saat ini.</p>
          <button type="button" class="tool-btn-retry" @click="resetFilters">Reset Filter</button>
        </div>

        <!-- News Grid -->
        <template v-else>
          <div class="results-summary">
            Menampilkan <strong>{{ visibleItems.length }}</strong> dari <strong>{{ filteredItems.length }}</strong> artikel
          </div>

          <div class="news-grid">
            <article v-for="article in visibleItems" :key="article.id" class="news-card">
              <a
                :href="article.link"
                target="_blank"
                rel="noopener noreferrer"
                class="news-media-link"
              >
                <div class="news-media">
                  <img
                    v-if="article.image && !brokenImages[article.id]"
                    :src="article.image"
                    :alt="article.title"
                    class="news-img"
                    loading="lazy"
                    referrerpolicy="no-referrer"
                    @error="markImageBroken(article.id)"
                  />
                  <div v-else class="news-placeholder" :class="`tone-${article.badgeColor || 'cyan'}`">
                    <span class="placeholder-source">{{ article.source }}</span>
                    <span class="placeholder-cat">{{ article.category }}</span>
                  </div>
                  <span class="news-category-badge" :class="`badge-${article.badgeColor || 'cyan'}`">
                    {{ article.category }}
                  </span>
                </div>
              </a>

              <div class="news-body">
                <div class="news-meta">
                  <span class="news-source">{{ article.source }}</span>
                  <span class="meta-dot">•</span>
                  <time :datetime="article.publishedAt" :title="formatFullDate(article.publishedAt)">
                    {{ formatRelativeTime(article.publishedAt) }}
                  </time>
                </div>

                <h2 class="news-title">
                  <a :href="article.link" target="_blank" rel="noopener noreferrer">
                    {{ article.title }}
                  </a>
                </h2>

                <p v-if="article.summary" class="news-summary">
                  {{ article.summary }}
                </p>

                <div class="news-footer">
                  <a
                    :href="article.link"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="read-link"
                  >
                    <span>Baca Artikel</span>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M7 17L17 7M7 7h10v10" />
                    </svg>
                  </a>

                  <a
                    v-if="article.sourceId === 'hacker-news-yc' && article.sourceUrl"
                    :href="article.sourceUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="hn-discuss-link"
                  >
                    Diskusi HN ({{ article.comments ?? 0 }})
                  </a>
                </div>
              </div>
            </article>
          </div>

          <!-- Load More -->
          <div v-if="hasMore" class="load-more-wrap">
            <button type="button" class="load-more-btn" @click="visibleCount += PAGE_SIZE">
              Muat Lebih Banyak ({{ filteredItems.length - visibleCount }} tersisa)
            </button>
          </div>
        </template>
      </div>
    </main>

    <FooterSection />
    <ToastNotification />
  </div>
</template>

<script setup>
import { ref, computed, reactive, onMounted, watch } from 'vue';
import AmbientBackground from '../components/AmbientBackground.vue';
import HeaderNav from '../components/HeaderNav.vue';
import FooterSection from '../components/FooterSection.vue';
import ToastNotification from '../components/ToastNotification.vue';
import { useThemeStore } from '../stores/theme';
import { useToastStore } from '../stores/toast';
import { API_BASE } from '../config/api';

const PAGE_SIZE = 18;

const themeStore = useThemeStore();
const toastStore = useToastStore();

const items = ref([]);
const sources = ref([]);
const categories = ref(['Semua', 'Cybersecurity', 'AI & Innovation', 'Tech & Industry', 'Developer']);
const updatedAt = ref('');
const isLoading = ref(true);
const errorMsg = ref('');

const selectedCategory = ref('Semua');
const selectedSource = ref('all');
const searchQuery = ref('');
const visibleCount = ref(PAGE_SIZE);
const brokenImages = reactive({});

const markImageBroken = (id) => {
  brokenImages[id] = true;
};

const NEWS_API_URL = `${API_BASE}/v1/news`;

const loadNews = async (isManual = false) => {
  isLoading.value = true;
  errorMsg.value = '';
  try {
    let data = null;
    try {
      const apiRes = await fetch(NEWS_API_URL);
      if (apiRes.ok) {
        const apiData = await apiRes.json();
        if (Array.isArray(apiData.items) && apiData.items.length > 0) {
          data = apiData;
        }
      }
    } catch (apiErr) {
      console.warn('Live News API unavailable, falling back to static news.json:', apiErr);
    }

    if (!data) {
      const base = import.meta.env.BASE_URL || '/';
      const fallbackUrl = `${base.replace(/\/$/, '')}/data/news.json?t=${Date.now()}`;
      const res = await fetch(fallbackUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      data = await res.json();
    }

    items.value = Array.isArray(data.items) ? data.items : [];
    sources.value = Array.isArray(data.sources) ? data.sources : [];
    if (Array.isArray(data.categories) && data.categories.length) {
      categories.value = data.categories;
    }
    updatedAt.value = data.updatedAt || '';
    if (isManual) {
      toastStore.showToast(`Berita dimuat ulang (${items.value.length} artikel).`);
    }
  } catch (err) {
    errorMsg.value = 'Gagal memuat feed berita. Pastikan layanan berita tersedia.';
    console.error('Failed to load news:', err);
  } finally {
    isLoading.value = false;
  }
};

const availableSources = computed(() => sources.value.filter((s) => s.count > 0));
const activeSourceCount = computed(() => availableSources.value.length);

const filteredItems = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return items.value.filter((item) => {
    if (selectedCategory.value !== 'Semua' && item.category !== selectedCategory.value) {
      return false;
    }
    if (selectedSource.value !== 'all' && item.sourceId !== selectedSource.value) {
      return false;
    }
    if (q) {
      const hay = `${item.title} ${item.summary} ${item.source} ${item.category}`.toLowerCase();
      return hay.includes(q);
    }
    return true;
  });
});

const visibleItems = computed(() => filteredItems.value.slice(0, visibleCount.value));
const hasMore = computed(() => visibleCount.value < filteredItems.value.length);

const selectCategory = (cat) => {
  selectedCategory.value = cat;
  visibleCount.value = PAGE_SIZE;
};

const resetFilters = () => {
  selectedCategory.value = 'Semua';
  selectedSource.value = 'all';
  searchQuery.value = '';
  visibleCount.value = PAGE_SIZE;
};

watch([selectedSource, searchQuery], () => {
  visibleCount.value = PAGE_SIZE;
});

const formatFullDate = (iso) => {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
};

const formatRelativeTime = (iso) => {
  if (!iso) return '';
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Baru saja';
  if (mins < 60) return `${mins} menit lalu`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} hari lalu`;
  return formatFullDate(iso);
};

const updatedAtFormatted = computed(() => formatFullDate(updatedAt.value));

onMounted(() => {
  themeStore.initTheme();
  loadNews(false);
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

.news-page {
  position: relative;
  z-index: 1;
  padding-top: calc(var(--header-height) + 3.5rem);
  padding-bottom: 5rem;
  min-height: calc(100vh - 160px);
}

.page-hero {
  text-align: center;
  max-width: 780px;
  margin: 0 auto 2.25rem;
}

.page-title {
  font-size: clamp(2rem, 4vw, 3rem);
  font-weight: 800;
  line-height: 1.15;
  margin-top: 0.75rem;
  margin-bottom: 0.75rem;
}

.page-subtitle {
  color: var(--text-muted);
  font-size: 1.02rem;
  margin-bottom: 1.25rem;
}

.status-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  font-size: 0.84rem;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.35rem 0.85rem;
  border-radius: var(--radius-full);
  background: rgba(16, 185, 129, 0.12);
  border: 1px solid rgba(16, 185, 129, 0.35);
  color: var(--accent-emerald);
  font-weight: 600;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--accent-emerald);
  box-shadow: 0 0 8px var(--accent-emerald);
}

.status-meta {
  color: var(--text-muted);
}

.refresh-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.35rem 0.8rem;
  border-radius: var(--radius-full);
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
  color: var(--text-main);
  font-weight: 600;
  transition: all var(--transition-fast);
}

.refresh-btn:hover:not(:disabled) {
  border-color: var(--border-hover);
  color: var(--accent-cyan);
}

.spinning {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* Controls */
.news-controls {
  background: var(--bg-surface-card);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: 1.15rem;
  margin-bottom: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  backdrop-filter: blur(14px);
}

.category-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.filter-pill {
  padding: 0.48rem 0.95rem;
  border-radius: var(--radius-full);
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
  color: var(--text-muted);
  font-size: 0.86rem;
  font-weight: 600;
  transition: all var(--transition-fast);
}

.filter-pill:hover {
  border-color: var(--border-hover);
  color: var(--text-main);
}

.filter-pill.active {
  background: linear-gradient(135deg, #0ea5e9, #0284c7);
  border-color: transparent;
  color: #ffffff;
}

.search-source-row {
  display: grid;
  grid-template-columns: 1fr 260px;
  gap: 0.75rem;
}

.search-box {
  position: relative;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: 0.9rem;
  color: var(--text-dim);
  pointer-events: none;
}

.search-input {
  width: 100%;
  padding: 0.65rem 0.95rem 0.65rem 2.5rem;
  border-radius: var(--radius-sm);
  background: var(--bg-input);
  border: 1px solid var(--border-subtle);
  color: var(--text-main);
  font-size: 0.9rem;
}

.search-input:focus {
  border-color: var(--accent-cyan);
  outline: none;
}

.source-select {
  padding: 0.65rem 0.9rem;
  border-radius: var(--radius-sm);
  background: var(--bg-input);
  border: 1px solid var(--border-subtle);
  color: var(--text-main);
  font-size: 0.9rem;
}

.results-summary {
  font-size: 0.86rem;
  color: var(--text-muted);
  margin-bottom: 1rem;
}

/* News Grid */
.news-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1.4rem;
}

.news-card {
  display: flex;
  flex-direction: column;
  background: var(--bg-surface-card);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  overflow: hidden;
  transition: transform var(--transition-normal), border-color var(--transition-fast), box-shadow var(--transition-normal);
}

.news-card:hover {
  transform: translateY(-4px);
  border-color: var(--border-hover);
  box-shadow: var(--shadow-elevated);
}

.news-media-link {
  display: block;
}

.news-media {
  position: relative;
  height: 175px;
  overflow: hidden;
  background: var(--bg-surface-elevated);
}

.news-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;
}

.news-card:hover .news-img {
  transform: scale(1.04);
}

.news-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  padding: 1rem;
  text-align: center;
}

.tone-amber {
  background: linear-gradient(135deg, rgba(245, 158, 11, 0.2), rgba(15, 23, 42, 0.9));
}
.tone-cyan {
  background: linear-gradient(135deg, rgba(56, 189, 248, 0.2), rgba(15, 23, 42, 0.9));
}
.tone-emerald {
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.2), rgba(15, 23, 42, 0.9));
}
.tone-purple {
  background: linear-gradient(135deg, rgba(139, 92, 246, 0.22), rgba(15, 23, 42, 0.9));
}

.placeholder-source {
  font-weight: 800;
  font-size: 1.05rem;
  color: #f8fafc;
}

.placeholder-cat {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: rgba(248, 250, 252, 0.72);
}

.news-category-badge {
  position: absolute;
  top: 0.75rem;
  left: 0.75rem;
  padding: 0.25rem 0.65rem;
  border-radius: var(--radius-full);
  font-size: 0.72rem;
  font-weight: 700;
  backdrop-filter: blur(8px);
}

.badge-amber {
  background: rgba(245, 158, 11, 0.9);
  color: #090d16;
}
.badge-cyan {
  background: rgba(56, 189, 248, 0.9);
  color: #090d16;
}
.badge-emerald {
  background: rgba(16, 185, 129, 0.9);
  color: #090d16;
}
.badge-purple {
  background: rgba(139, 92, 246, 0.92);
  color: #ffffff;
}

.news-body {
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: 1.15rem;
}

.news-meta {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.78rem;
  color: var(--text-dim);
  margin-bottom: 0.55rem;
}

.news-source {
  font-weight: 700;
  color: var(--accent-cyan);
}

.news-title {
  font-size: 1.02rem;
  font-weight: 700;
  line-height: 1.4;
  margin-bottom: 0.6rem;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.news-title a:hover {
  color: var(--accent-cyan);
}

.news-summary {
  font-size: 0.87rem;
  color: var(--text-muted);
  line-height: 1.55;
  margin-bottom: 1rem;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.news-footer {
  margin-top: auto;
  padding-top: 0.75rem;
  border-top: 1px solid var(--border-subtle);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.read-link {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.84rem;
  font-weight: 700;
  color: var(--accent-cyan);
}

.read-link:hover {
  text-decoration: underline;
}

.hn-discuss-link {
  font-size: 0.78rem;
  color: var(--text-muted);
}

.hn-discuss-link:hover {
  color: var(--accent-amber);
}

.load-more-wrap {
  display: flex;
  justify-content: center;
  margin-top: 2.25rem;
}

.load-more-btn,
.tool-btn-retry {
  padding: 0.7rem 1.4rem;
  border-radius: var(--radius-md);
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
  color: var(--text-main);
  font-weight: 600;
  transition: all var(--transition-fast);
}

.load-more-btn:hover,
.tool-btn-retry:hover {
  border-color: var(--accent-cyan);
  color: var(--accent-cyan);
}

.empty-state {
  text-align: center;
  padding: 3.5rem 1.5rem;
  background: var(--bg-surface-card);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
}

.empty-title {
  color: var(--text-muted);
  margin-bottom: 1rem;
}

/* Skeleton */
.skeleton-thumb {
  height: 175px;
  background: var(--bg-surface-elevated);
}

.skeleton-body {
  padding: 1.15rem;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.skeleton-line {
  height: 14px;
  border-radius: 6px;
  background: var(--bg-surface-elevated);
}

.skeleton-line.short { width: 45%; }
.skeleton-line.medium { width: 70%; }

@media (max-width: 1024px) {
  .news-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 720px) {
  .search-source-row {
    grid-template-columns: 1fr;
  }
  .news-grid {
    grid-template-columns: 1fr;
  }
}
</style>
