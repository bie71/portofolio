<template>
  <section v-if="store.sectionVisibility.portfolio" id="portfolio" class="section portfolio-section">
    <div class="container">
      <div
        v-if="hasText(store.data.portfolio.tag) || hasText(store.data.portfolio.title) || hasText(store.data.portfolio.subtitle)"
        class="section-header"
      >
        <span v-if="hasText(store.data.portfolio.tag)" class="section-tag">{{ store.data.portfolio.tag }}</span>
        <h2 v-if="hasText(store.data.portfolio.title)" class="section-title">{{ store.data.portfolio.title }}</h2>
        <p v-if="hasText(store.data.portfolio.subtitle)" class="section-subtitle">
          {{ store.data.portfolio.subtitle }}
        </p>
      </div>

      <!-- Category Filter Tabs -->
      <div v-if="validCategories.length > 1" class="filter-wrapper">
        <button
          v-for="cat in validCategories"
          :key="cat.id"
          type="button"
          class="filter-btn"
          :class="{ active: activeFilter === cat.id }"
          @click="setFilter(cat.id)"
        >
          {{ cat.label }}
        </button>
      </div>

      <!-- Projects Grid -->
      <div class="projects-grid">
        <article
          v-for="project in filteredProjects"
          :key="project.id"
          class="project-card tilt-element"
          :data-category="project.category"
          @mousemove="onCardMove"
          @mouseleave="onCardLeave"
        >
          <!-- Media Preview -->
          <div v-if="hasText(project.image)" class="card-media">
            <img
              :src="resolveAssetUrl(project.image)"
              :alt="project.title"
              class="card-img"
              loading="lazy"
            />
            <span v-if="hasText(project.categoryLabel || project.category)" class="category-chip">
              {{ project.categoryLabel || project.category }}
            </span>
            <div class="card-overlay" aria-hidden="true"></div>
          </div>

          <!-- Body -->
          <div class="card-body">
            <div class="card-meta">
              <h3 class="card-title">{{ project.title }}</h3>
              <p v-if="hasText(project.description)" class="card-desc">{{ project.description }}</p>
            </div>

            <!-- Tags -->
            <div v-if="(project.tags || []).length > 0" class="card-tags">
              <span v-for="tag in (project.tags || []).slice(0, 4)" :key="tag" class="tag">
                {{ tag }}
              </span>
              <span v-if="(project.tags || []).length > 4" class="tag tag-more">
                +{{ project.tags.length - 4 }}
              </span>
            </div>

            <!-- Footer Actions -->
            <div class="card-footer">
              <button
                type="button"
                class="btn btn-ghost btn-sm card-detail-btn"
                @click="openModal(project)"
              >
                <span>Detail Proyek</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </button>
              <a
                v-if="hasText(project.link) && project.link !== '#'"
                :href="project.link"
                target="_blank"
                rel="noopener noreferrer"
                class="card-github-link"
                :aria-label="`Lihat ${project.title} di GitHub`"
                title="Lihat Sumber Kode"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path
                    d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.1-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"
                  />
                </svg>
              </a>
            </div>
          </div>
        </article>
      </div>
    </div>

    <!-- Deep Dive Modal -->
    <ProjectModal
      :is-open="isModalOpen"
      :project="selectedProject"
      @close="closeModal"
    />
  </section>
</template>

<script setup>
import { ref, computed } from 'vue';
import { hasText, useSiteStore } from '../stores/site';
import { resolveAssetUrl } from '../utils/assets';
import ProjectModal from './ProjectModal.vue';

const store = useSiteStore();
const activeFilter = ref('all');
const isModalOpen = ref(false);
const selectedProject = ref(null);

const validCategories = computed(() =>
  (store.data.portfolio.categories || []).filter((c) => hasText(c?.id) && hasText(c?.label))
);

const setFilter = (catId) => {
  activeFilter.value = catId;
};

const filteredProjects = computed(() => {
  const items = (store.data.portfolio.items || []).filter(
    (p) => hasText(p?.title) || hasText(p?.description) || hasText(p?.image)
  );
  if (activeFilter.value === 'all' || !validCategories.value.some((c) => c.id === activeFilter.value)) {
    return items;
  }
  return items.filter((p) => p.category === activeFilter.value);
});

const openModal = (project) => {
  selectedProject.value = project;
  isModalOpen.value = true;
};

const closeModal = () => {
  isModalOpen.value = false;
  selectedProject.value = null;
};

const onCardMove = (e) => {
  const card = e.currentTarget;
  const rect = card.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  const centerX = rect.width / 2;
  const centerY = rect.height / 2;
  const rotateX = -((y - centerY) / centerY) * 5;
  const rotateY = ((x - centerX) / centerX) * 5;
  card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.01, 1.01, 1.01)`;
};

const onCardLeave = (e) => {
  const card = e.currentTarget;
  card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
  card.style.transition = 'transform 0.35s ease-out';
};
</script>
