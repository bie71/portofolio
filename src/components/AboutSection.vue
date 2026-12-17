<template>
  <section v-if="store.sectionVisibility.about" id="about" class="section about-section">
    <div class="container">
      <div
        v-if="hasText(about.tag) || hasText(about.heading) || hasText(about.subtitle)"
        class="section-header"
      >
        <span v-if="hasText(about.tag)" class="section-tag">{{ about.tag }}</span>
        <h2 v-if="hasText(about.heading)" class="section-title">{{ about.heading }}</h2>
        <p v-if="hasText(about.subtitle)" class="section-subtitle">
          {{ about.subtitle }}
        </p>
      </div>

      <div v-if="hasNarrativeCard || validFeatures.length > 0" class="about-grid">
        <!-- Main Narrative Card -->
        <div v-if="hasNarrativeCard" class="about-narrative-card">
          <h3 v-if="hasText(about.narrativeHeading)" class="narrative-heading">
            {{ about.narrativeHeading }}
          </h3>
          <p v-for="(para, idx) in validParagraphs" :key="`para-${idx}`" class="narrative-p">
            {{ para }}
          </p>

          <div v-if="hasCollaboration" class="collaboration-banner">
            <div v-if="hasText(about.collaborationIcon)" class="collab-icon">
              {{ about.collaborationIcon }}
            </div>
            <div class="collab-text">
              <h4 v-if="hasText(about.collaborationTitle)">{{ about.collaborationTitle }}</h4>
              <p v-if="hasText(about.collaborationDesc)">
                {{ about.collaborationDesc }}
              </p>
            </div>
          </div>
        </div>

        <!-- Bento Features Grid -->
        <div v-if="validFeatures.length > 0" class="bento-features">
          <div
            v-for="(feature, idx) in validFeatures"
            :key="feature.id || `feature-${idx}`"
            class="bento-card tilt-element"
            @mousemove="onCardMove"
            @mouseleave="onCardLeave"
          >
            <div class="bento-icon-wrapper">
              <svg
                v-if="feature.icon === 'smartphone' || feature.icon === 'mobile'"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                :stroke="feature.color || '#10b981'"
                stroke-width="2"
              >
                <path d="M12 18h.01M8 21h8a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2z" />
              </svg>
              <svg
                v-else-if="feature.icon === 'database'"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                :stroke="feature.color || '#f59e0b'"
                stroke-width="2"
              >
                <ellipse cx="12" cy="5" rx="9" ry="3" />
                <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
                <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
              </svg>
              <svg
                v-else-if="feature.icon === 'check'"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                :stroke="feature.color || '#a855f7'"
                stroke-width="2"
              >
                <path d="M9 11l3 3L22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
              <svg
                v-else-if="feature.icon === 'code'"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                :stroke="feature.color || '#38bdf8'"
                stroke-width="2"
              >
                <polyline points="16 18 22 12 16 6" />
                <polyline points="8 6 2 12 8 18" />
              </svg>
              <svg
                v-else-if="feature.icon === 'globe'"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                :stroke="feature.color || '#38bdf8'"
                stroke-width="2"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M2 12h20" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
              <svg
                v-else
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                :stroke="feature.color || '#38bdf8'"
                stroke-width="2"
              >
                <rect x="2" y="2" width="20" height="8" rx="2" />
                <rect x="2" y="14" width="20" height="8" rx="2" />
                <line x1="6" y1="6" x2="6.01" y2="6" />
                <line x1="6" y1="18" x2="6.01" y2="18" />
              </svg>
            </div>
            <h4 v-if="hasText(feature.title)" class="bento-title">{{ feature.title }}</h4>
            <p v-if="hasText(feature.desc)" class="bento-desc">
              {{ feature.desc }}
            </p>
            <div v-if="(feature.tags || []).filter(hasText).length > 0" class="bento-tags">
              <span v-for="(tag, tIdx) in feature.tags.filter(hasText)" :key="`${idx}-tag-${tIdx}`">
                {{ tag }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue';
import { hasText, useSiteStore } from '../stores/site';

const store = useSiteStore();
const about = computed(() => store.data.about || {});

const validParagraphs = computed(() =>
  (about.value.narrativeParagraphs || []).map((p) => String(p || '').trim()).filter(Boolean)
);

const hasCollaboration = computed(
  () => hasText(about.value.collaborationTitle) || hasText(about.value.collaborationDesc)
);

const hasNarrativeCard = computed(
  () =>
    hasText(about.value.narrativeHeading) ||
    validParagraphs.value.length > 0 ||
    hasCollaboration.value
);

const validFeatures = computed(() =>
  (about.value.bentoFeatures || []).filter((f) => hasText(f?.title) || hasText(f?.desc))
);

const onCardMove = (e) => {
  const card = e.currentTarget;
  const rect = card.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  const centerX = rect.width / 2;
  const centerY = rect.height / 2;
  const rotateX = -((y - centerY) / centerY) * 6;
  const rotateY = ((x - centerX) / centerX) * 6;
  card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.015, 1.015, 1.015)`;
};

const onCardLeave = (e) => {
  const card = e.currentTarget;
  card.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
  card.style.transition = 'transform 0.4s ease-out';
};
</script>
