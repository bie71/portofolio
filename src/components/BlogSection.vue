<template>
  <section id="blog" class="section blog-section">
    <div class="container">
      <div class="section-header">
        <span class="section-tag">{{ store.data.blog.tag }}</span>
        <h2 class="section-title">{{ store.data.blog.title }}</h2>
        <p class="section-subtitle">
          {{ store.data.blog.subtitle }}
        </p>
      </div>

      <div class="blog-grid">
        <article
          v-for="article in store.data.blog.items"
          :key="article.id"
          class="blog-card tilt-element"
          @mousemove="onCardMove"
          @mouseleave="onCardLeave"
        >
          <div class="blog-media">
            <img
              :src="resolveAssetUrl(article.image)"
              :alt="article.title"
              class="blog-img"
              loading="lazy"
            />
            <span class="blog-badge">{{ article.category }}</span>
          </div>

          <div class="blog-body">
            <div class="blog-meta">
              <span>{{ article.readTime }}</span>
              <span class="meta-dot">•</span>
              <span>{{ article.label }}</span>
            </div>

            <h3 class="blog-title">
              <a
                :href="article.link"
                target="_blank"
                rel="noopener noreferrer"
              >
                {{ article.title }}
              </a>
            </h3>

            <p class="blog-desc">{{ article.description }}</p>

            <div class="blog-footer">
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
import { useSiteStore } from '../stores/site';
import { resolveAssetUrl } from '../utils/assets';

const store = useSiteStore();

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
