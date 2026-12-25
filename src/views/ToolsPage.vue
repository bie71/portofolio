<template>
  <div class="site-wrapper relative min-h-screen selection:bg-cyan-500 selection:text-white">
    <AmbientBackground />
    <HeaderNav />

    <main id="main-content" class="tools-page">
      <div class="tools-container">
        <!-- Compact Top Header + Privacy Shield -->
        <div class="tools-top-header">
          <div class="tools-top-title">
            <span class="section-tag">Dev Tools • {{ TOOLS_CATALOG.length }} Utilities</span>
            <h1 class="page-title">
              Dev <span class="gradient-text">Tools</span> Workspace
            </h1>
          </div>

          <div class="privacy-bar">
            <span class="privacy-badge">
              <span class="privacy-dot"></span>
              <span>100% Lokal • Zero Storage</span>
            </span>
            <button type="button" class="tool-btn tool-btn-danger" @click="wipeMemory">
              Bersihkan Memori
            </button>
          </div>
        </div>

        <!-- Unified Top Tool Launcher & Category Bar -->
        <div class="tool-launcher">
          <!-- Row 1: Global Search + Category Tabs + Collapse Toggle -->
          <div class="launcher-top-row">
            <div class="launcher-search-box">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="launcher-search-icon">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                ref="searchInputRef"
                v-model="searchQuery"
                type="search"
                class="tool-input launcher-search-input"
                :placeholder="`Cari di ${TOOLS_CATALOG.length} tools (SSL Inspector, Webhook Bin, JWT, AES-GCM, SQL CRUD...)`"
                @focus="isPickerExpanded = true"
              />
              <kbd class="kbd-hint">Ctrl K</kbd>
            </div>

            <button
              type="button"
              class="tool-btn launcher-toggle-btn"
              @click="isPickerExpanded = !isPickerExpanded"
            >
              {{ isPickerExpanded ? '▴ Sembunyikan Pilihan' : '▾ Tampilkan Pilihan Tools' }}
            </button>
          </div>

          <!-- Row 2: Category Tabs -->
          <div class="category-strip" role="tablist" aria-label="Kategori Tools">
            <button
              v-for="cat in TOOL_CATEGORIES"
              :key="cat.id"
              type="button"
              role="tab"
              class="cat-tab"
              :class="{ active: !searchQuery.trim() && activeCategory === cat.id }"
              :aria-selected="!searchQuery.trim() && activeCategory === cat.id"
              @click="selectCategory(cat.id)"
            >
              <span class="cat-icon">{{ cat.icon.trim() }}</span>
              <span>{{ cat.label }}</span>
              <span class="cat-count">{{ countByCategory(cat.id) }}</span>
            </button>
          </div>

          <!-- Row 3: Tool Chips for Active Category (or Search Results across all categories) -->
          <div v-if="isPickerExpanded" class="tool-chips-area">
            <div v-if="searchQuery.trim()" class="search-result-hint">
              Hasil pencarian "<strong>{{ searchQuery }}</strong>": {{ displayedTools.length }} tool ditemukan
              <button type="button" class="mini-link-btn" style="margin-left:0.6rem" @click="searchQuery = ''">Reset</button>
            </div>

            <div class="tool-chips-grid" role="tablist" aria-label="Pilih Tool">
              <button
                v-for="tool in displayedTools"
                :key="tool.id"
                type="button"
                role="tab"
                class="tool-chip"
                :class="{ active: activeToolId === tool.id }"
                :aria-selected="activeToolId === tool.id"
                @mouseenter="showTooltip(tool, $event)"
                @focus="showTooltip(tool, $event)"
                @mouseleave="hideTooltip"
                @blur="hideTooltip"
                @click="selectTool(tool.id)"
              >
                <span class="tab-badge">{{ tool.badge }}</span>
                <span class="tool-chip-name">{{ tool.name }}</span>
              </button>
              <p v-if="!displayedTools.length" class="pane-meta" style="padding:0.5rem">
                Tidak ada tool yang cocok dengan pencarian "{{ searchQuery }}".
              </p>
            </div>
          </div>
        </div>

        <!-- Full-Width Active Tool Canvas (100% of 1700px container!) -->
        <div class="workbench-main">
          <div v-if="activeToolMeta" class="active-tool-banner">
            <div class="active-tool-info">
              <div class="active-tool-title-row">
                <span class="tab-badge">{{ activeToolMeta.badge }}</span>
                <h2 class="active-tool-name">{{ activeToolMeta.name }}</h2>
              </div>
              <p class="active-tool-desc">{{ activeToolMeta.desc }}</p>
            </div>
            <span class="category-pill">{{ activeCategoryLabel }}</span>
          </div>

          <!-- Dynamic Lazy-Loaded Category Module (keyed to guarantee zero residual state) -->
          <Suspense>
            <component
              :is="activeModuleComponent"
              :key="`${activeToolMeta?.category}-${resetKey}`"
              :active-tool="activeToolId"
              @open-fullscreen="openFullscreen"
            />
            <template #fallback>
              <div class="tool-panel" style="text-align:center;padding:3rem">
                <span class="pane-meta">Memuat modul tool...</span>
              </div>
            </template>
          </Suspense>
        </div>
      </div>
    </main>

    <FooterSection />
    <ToastNotification />

    <!-- Floating Tool Tooltip -->
    <Teleport to="body">
      <div
        v-if="hoveredTooltip"
        class="tool-float-tooltip"
        role="tooltip"
        :style="{ top: `${hoveredTooltip.top}px`, left: `${hoveredTooltip.left}px` }"
      >
        <div class="tool-float-tooltip-head">
          <span class="tab-badge">{{ hoveredTooltip.badge }}</span>
          <strong>{{ hoveredTooltip.name }}</strong>
        </div>
        <p class="tool-float-tooltip-desc">{{ hoveredTooltip.desc }}</p>
      </div>
    </Teleport>

    <!-- Fullscreen Preview Overlay (HTML & Image) -->
    <Teleport to="body">
      <div
        v-if="fullscreenState"
        class="fullscreen-overlay"
        role="dialog"
        aria-modal="true"
        :aria-label="fullscreenState.title"
        @click.self="closeFullscreen"
      >
        <div class="fullscreen-bar">
          <div class="fullscreen-title-wrap">
            <span class="tab-badge">{{ fullscreenState.mode === 'html' ? '</>' : 'IMG' }}</span>
            <span class="fullscreen-title">{{ fullscreenState.title }}</span>
          </div>
          <div class="toolbar-group">
            <button
              type="button"
              class="tool-btn tool-btn-emerald"
              @click="copyText(fullscreenState.content, 'Disalin ke clipboard!')"
            >
              {{ fullscreenState.mode === 'html' ? 'Copy HTML' : 'Copy Data URI' }}
            </button>
            <button type="button" class="tool-btn fullscreen-close-btn" @click="closeFullscreen">
              ✕ Tutup (ESC)
            </button>
          </div>
        </div>

        <div class="fullscreen-body">
          <iframe
            v-if="fullscreenState.mode === 'html'"
            class="fullscreen-iframe"
            title="HTML Fullscreen Preview"
            sandbox="allow-scripts"
            :srcdoc="fullscreenState.content"
          ></iframe>
          <div v-else class="fullscreen-image-stage">
            <img :src="fullscreenState.content" :alt="fullscreenState.title" class="fullscreen-img" />
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, defineAsyncComponent, onMounted, onUnmounted } from 'vue';
import '../assets/tools.css';
import AmbientBackground from '../components/AmbientBackground.vue';
import HeaderNav from '../components/HeaderNav.vue';
import FooterSection from '../components/FooterSection.vue';
import ToastNotification from '../components/ToastNotification.vue';
import { TOOL_CATEGORIES, TOOLS_CATALOG } from '../components/tools/ToolRegistry';
import { useThemeStore } from '../stores/theme';
import { useToolCopy } from '../components/tools/useToolCopy';

const themeStore = useThemeStore();
const { copyText, toastStore } = useToolCopy();

const CATEGORY_COMPONENTS = {
  format: defineAsyncComponent(() => import('../components/tools/ToolFormatConvert.vue')),
  dev: defineAsyncComponent(() => import('../components/tools/ToolDevDaily.vue')),
  web: defineAsyncComponent(() => import('../components/tools/ToolWebNetwork.vue')),
  data: defineAsyncComponent(() => import('../components/tools/ToolDataFormat.vue')),
  media: defineAsyncComponent(() => import('../components/tools/ToolImageMedia.vue')),
  gen: defineAsyncComponent(() => import('../components/tools/ToolGenerativeHelper.vue')),
  security: defineAsyncComponent(() => import('../components/tools/ToolSecurityLocal.vue')),
  calc: defineAsyncComponent(() => import('../components/tools/ToolCalcReference.vue')),
  cloud: defineAsyncComponent(() => import('../components/tools/ToolLiveApi.vue')),
  pdf: defineAsyncComponent(() => import('../components/tools/ToolPdfStudio.vue')),
};

const searchInputRef = ref(null);
const searchQuery = ref('');
const activeCategory = ref('format');
const activeToolId = ref('json-beautify');
const isPickerExpanded = ref(true);
const resetKey = ref(0);

const countByCategory = (catId) => TOOLS_CATALOG.filter((t) => t.category === catId).length;

const displayedTools = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  if (q) {
    return TOOLS_CATALOG.filter((t) => `${t.name} ${t.desc} ${t.keywords} ${t.badge}`.toLowerCase().includes(q));
  }
  return TOOLS_CATALOG.filter((t) => t.category === activeCategory.value);
});

const activeToolMeta = computed(() => TOOLS_CATALOG.find((t) => t.id === activeToolId.value) || TOOLS_CATALOG[0]);
const activeModuleComponent = computed(() => CATEGORY_COMPONENTS[activeToolMeta.value.category]);
const activeCategoryLabel = computed(() => TOOL_CATEGORIES.find((c) => c.id === activeToolMeta.value.category)?.label || '');

const selectCategory = (catId) => {
  searchQuery.value = '';
  activeCategory.value = catId;
  isPickerExpanded.value = true;
};

const selectTool = (id) => {
  const found = TOOLS_CATALOG.find((t) => t.id === id);
  if (found) activeCategory.value = found.category;
  activeToolId.value = id;
  hideTooltip();
  // Reset ephemeral component state when switching tools so sensitive data never lingers
  resetKey.value++;
};

const wipeMemory = () => {
  resetKey.value++;
  toastStore.showToast('Semua input & output di memori tool dibersihkan!');
};

/* ---- Floating Tooltip (Positioned cleanly below/above chip) ---- */
const hoveredTooltip = ref(null);
const showTooltip = (tool, e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  const tooltipW = 290;
  const left = Math.min(window.innerWidth - tooltipW - 14, Math.max(14, rect.left));
  const spaceBelow = window.innerHeight - rect.bottom;
  const top = spaceBelow > 110 ? rect.bottom + 8 : Math.max(12, rect.top - 96);
  hoveredTooltip.value = {
    badge: tool.badge,
    name: tool.name,
    desc: tool.desc,
    top,
    left,
  };
};
const hideTooltip = () => {
  hoveredTooltip.value = null;
};

/* ---- Fullscreen Preview ---- */
const fullscreenState = ref(null);
const openFullscreen = (payload) => {
  fullscreenState.value = payload;
  document.body.style.overflow = 'hidden';
};
const closeFullscreen = () => {
  fullscreenState.value = null;
  document.body.style.overflow = '';
};

const onKeydown = (e) => {
  if (e.key === 'Escape' && fullscreenState.value) {
    closeFullscreen();
    return;
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    isPickerExpanded.value = true;
    searchInputRef.value?.focus();
  }
};

onMounted(() => {
  themeStore.initTheme();
  window.addEventListener('keydown', onKeydown);
});
onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown);
  document.body.style.overflow = '';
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

.tools-page {
  position: relative;
  z-index: 1;
  padding-top: calc(var(--header-height) + 1.5rem);
  padding-bottom: 4.5rem;
  min-height: calc(100vh - 140px);
}

.tools-container {
  width: 100%;
  max-width: 1700px;
  margin-inline: auto;
  padding-inline: clamp(1rem, 2.2vw, 2.25rem);
}

/* Compact Top Header */
.tools-top-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.15rem;
}

.tools-top-title {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.page-title {
  font-size: clamp(1.6rem, 2.8vw, 2.25rem);
  font-weight: 800;
  line-height: 1.15;
  margin: 0;
}

.privacy-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.65rem;
}

.privacy-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.42rem 0.85rem;
  border-radius: var(--radius-full);
  background: rgba(16, 185, 129, 0.12);
  border: 1px solid rgba(16, 185, 129, 0.35);
  color: var(--accent-emerald);
  font-size: 0.8rem;
  font-weight: 600;
}

.privacy-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--accent-emerald);
  box-shadow: 0 0 8px var(--accent-emerald);
}

/* Unified Top Launcher */
.tool-launcher {
  background: var(--bg-surface-card);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: 1rem 1.15rem;
  margin-bottom: 1.15rem;
  box-shadow: var(--shadow-elevated);
  backdrop-filter: blur(16px);
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.launcher-top-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.launcher-search-box {
  position: relative;
  flex: 1;
  min-width: 240px;
  display: flex;
  align-items: center;
}

.launcher-search-icon {
  position: absolute;
  left: 0.85rem;
  color: var(--text-dim);
  pointer-events: none;
}

.launcher-search-input {
  width: 100%;
  padding-left: 2.35rem;
  padding-right: 4.5rem;
}

.kbd-hint {
  position: absolute;
  right: 0.65rem;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  padding: 0.15rem 0.42rem;
  border-radius: 5px;
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
  color: var(--text-dim);
  pointer-events: none;
}

.launcher-toggle-btn {
  white-space: nowrap;
}

/* Category Strip */
.category-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--border-subtle);
}

.cat-tab {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.42rem 0.82rem;
  border-radius: var(--radius-full);
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
  color: var(--text-muted);
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.cat-tab:hover {
  border-color: var(--border-hover);
  color: var(--text-main);
}

.cat-tab.active {
  background: linear-gradient(135deg, rgba(14, 165, 233, 0.2), rgba(16, 185, 129, 0.12));
  border-color: var(--accent-cyan);
  color: var(--text-main);
}

.cat-icon {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 700;
  color: var(--accent-cyan);
}

.cat-count {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  padding: 0.08rem 0.38rem;
  border-radius: 999px;
  background: var(--bg-input);
  color: var(--text-dim);
}

/* Tool Chips Grid */
.search-result-hint {
  font-size: 0.8rem;
  color: var(--text-muted);
  margin-bottom: 0.55rem;
}

.tool-chips-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 0.48rem;
}

.tool-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.48rem;
  padding: 0.44rem 0.78rem;
  border-radius: var(--radius-sm);
  background: var(--bg-input);
  border: 1px solid var(--border-subtle);
  color: var(--text-muted);
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.tool-chip:hover {
  border-color: var(--border-hover);
  color: var(--text-main);
  transform: translateY(-1px);
}

.tool-chip.active {
  background: linear-gradient(135deg, rgba(14, 165, 233, 0.22), rgba(16, 185, 129, 0.14));
  border-color: var(--accent-cyan);
  color: var(--text-main);
  box-shadow: var(--shadow-glow);
}

.tab-badge {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 700;
  padding: 0.14rem 0.4rem;
  border-radius: 5px;
  background: var(--bg-surface-elevated);
  color: var(--accent-cyan);
  flex-shrink: 0;
}

.tool-chip-name {
  white-space: nowrap;
}

/* Full-Width Main Canvas */
.workbench-main {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.active-tool-banner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.9rem 1.3rem;
  background: var(--bg-surface-card);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  backdrop-filter: blur(14px);
}

.active-tool-title-row {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.active-tool-name {
  font-size: 1.15rem;
  font-weight: 800;
  margin: 0;
  color: var(--text-main);
}

.active-tool-desc {
  font-size: 0.85rem;
  color: var(--text-muted);
  margin-top: 0.2rem;
}

.category-pill {
  font-size: 0.76rem;
  font-weight: 700;
  padding: 0.3rem 0.75rem;
  border-radius: var(--radius-full);
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
  color: var(--accent-cyan);
}

@media (max-width: 640px) {
  .tool-chip {
    max-width: 100%;
  }
  .tool-chip-name {
    white-space: normal;
    overflow-wrap: anywhere;
  }
  .active-tool-name {
    overflow-wrap: anywhere;
  }
  .tool-launcher {
    padding: 0.85rem 0.9rem;
  }
}
</style>

<style>
.tool-float-tooltip {
  position: fixed;
  z-index: 9500;
  width: 290px;
  padding: 0.75rem 0.9rem;
  border-radius: 12px;
  background: rgba(15, 23, 42, 0.96);
  border: 1px solid rgba(56, 189, 248, 0.45);
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.55);
  color: #f8fafc;
  pointer-events: none;
  backdrop-filter: blur(12px);
}
[data-theme="light"] .tool-float-tooltip {
  background: rgba(255, 255, 255, 0.98);
  border-color: rgba(14, 165, 233, 0.45);
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.14);
  color: #0f172a;
}
.tool-float-tooltip-head {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.86rem;
  margin-bottom: 0.35rem;
}
.tool-float-tooltip-head .tab-badge {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 700;
  padding: 0.14rem 0.4rem;
  border-radius: 5px;
  background: rgba(56, 189, 248, 0.16);
  color: #38bdf8;
}
.tool-float-tooltip-desc {
  margin: 0;
  font-size: 0.79rem;
  line-height: 1.5;
  color: #94a3b8;
}
[data-theme="light"] .tool-float-tooltip-desc {
  color: #475569;
}
.fullscreen-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: rgba(6, 10, 18, 0.94);
  backdrop-filter: blur(12px);
  display: flex;
  flex-direction: column;
}
.fullscreen-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.85rem 1.25rem;
  background: #0f172a;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  color: #f8fafc;
}
.fullscreen-title-wrap {
  display: inline-flex;
  align-items: center;
  gap: 0.65rem;
}
.fullscreen-title {
  font-weight: 700;
  font-size: 0.95rem;
  color: #f8fafc;
}
.fullscreen-close-btn:hover {
  border-color: #f87171 !important;
  color: #f87171 !important;
}
.fullscreen-body {
  flex: 1;
  min-height: 0;
  display: flex;
}
.fullscreen-iframe {
  width: 100%;
  height: 100%;
  border: none;
  background: #ffffff;
}
.fullscreen-image-stage {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  overflow: auto;
  background-image:
    linear-gradient(45deg, rgba(255, 255, 255, 0.04) 25%, transparent 25%),
    linear-gradient(-45deg, rgba(255, 255, 255, 0.04) 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, rgba(255, 255, 255, 0.04) 75%),
    linear-gradient(-45deg, transparent 75%, rgba(255, 255, 255, 0.04) 75%);
  background-size: 24px 24px;
  background-position: 0 0, 0 12px, 12px -12px, -12px 0;
}
.fullscreen-img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 8px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.65);
}
</style>
