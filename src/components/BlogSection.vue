<template>
  <section v-if="store.sectionVisibility.blog" id="blog" class="section blog-section">
    <div class="container">
      <div
        v-if="hasText(store.data.blog.tag) || hasText(store.data.blog.title) || hasText(store.data.blog.subtitle)"
        class="section-header"
      >
        <span v-if="hasText(store.data.blog.tag)" class="section-tag">{{ store.data.blog.tag }}</span>
        <h2 v-if="hasText(store.data.blog.title)" class="section-title">{{ store.data.blog.title }}</h2>
        <p v-if="hasText(store.data.blog.subtitle)" class="section-subtitle">
          {{ store.data.blog.subtitle }}
        </p>
      </div>

      <div class="blog-grid">
        <article
          v-for="article in validArticles"
          :key="article.id"
          class="blog-card tilt-element"
          @mousemove="onCardMove"
          @mouseleave="onCardLeave"
        >
          <div v-if="hasText(article.image)" class="blog-media">
            <img
              :src="resolveAssetUrl(article.image)"
              :alt="article.title"
              class="blog-img"
              loading="lazy"
            />
            <span v-if="hasText(article.category)" class="blog-badge">{{ article.category }}</span>
          </div>

          <div class="blog-body">
            <div v-if="hasText(article.readTime) || hasText(article.label)" class="blog-meta">
              <span v-if="hasText(article.readTime)">{{ article.readTime }}</span>
              <span v-if="hasText(article.readTime) && hasText(article.label)" class="meta-dot">•</span>
              <span v-if="hasText(article.label)">{{ article.label }}</span>
            </div>

            <h3 v-if="hasText(article.title)" class="blog-title">
              <a
                v-if="hasText(article.link)"
                :href="article.link"
                target="_blank"
                rel="noopener noreferrer"
              >
                {{ article.title }}
              </a>
              <span v-else>{{ article.title }}</span>
            </h3>

            <p v-if="hasText(article.description)" class="blog-desc">{{ article.description }}</p>

            <div v-if="hasText(article.link)" class="blog-footer">
              <a
                :href="article.link"
                target="_blank"
                rel="noopener noreferrer"
                class="read-link"
              >
                <span>Baca Selengkapnya</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </a>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue';
import { hasText, useSiteStore } from '../stores/site';
import { resolveAssetUrl } from '../utils/assets';

const store = useSiteStore();

const validArticles = computed(() =>
  (store.data.blog.items || []).filter(
    (b) => hasText(b?.title) || hasText(b?.description) || hasText(b?.link)
  )
);

const onCardMove = (e) => {
  const card = e.currentTarget;
  const rect = card.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  const centerX = rect.width / 2;
  const centerY = rect.height / 2;
  const rotateX = -((y - centerY) / centerY) * 4;
  const rotateY = ((x - centerX) / centerX) * 4;
  card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.01, 1.01, 1.01)`;
};

const onCardLeave = (e) => {
  const card = e.currentTarget;
  card.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
  card.style.transition = 'transform 0.35s ease-out';
};
</script>
