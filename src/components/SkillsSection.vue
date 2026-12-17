<template>
  <section v-if="store.sectionVisibility.skills" id="skills" class="section skills-section">
    <div class="container">
      <div
        v-if="hasText(skills.tag) || hasText(skills.title) || hasText(skills.subtitle)"
        class="section-header"
      >
        <span v-if="hasText(skills.tag)" class="section-tag">{{ skills.tag }}</span>
        <h2 v-if="hasText(skills.title)" class="section-title">{{ skills.title }}</h2>
        <p v-if="hasText(skills.subtitle)" class="section-subtitle">
          {{ skills.subtitle }}
        </p>
      </div>

      <div class="skills-category-grid">
        <div
          v-for="(cat, idx) in validCategories"
          :key="cat.id || `skill-cat-${idx}`"
          class="skill-category-card"
        >
          <div class="category-header">
            <div class="cat-badge-icon">
              <svg
                v-if="cat.icon === 'mobile' || cat.icon === 'smartphone'"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <rect x="5" y="2" width="14" height="20" rx="2" />
                <line x1="12" y1="18" x2="12.01" y2="18" />
              </svg>
              <svg
                v-else-if="cat.icon === 'database'"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <ellipse cx="12" cy="5" rx="9" ry="3" />
                <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
                <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
              </svg>
              <svg
                v-else-if="cat.icon === 'globe'"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M2 12h20" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
              <svg
                v-else-if="cat.icon === 'server'"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <rect x="2" y="2" width="20" height="8" rx="2" />
                <rect x="2" y="14" width="20" height="8" rx="2" />
                <line x1="6" y1="6" x2="6.01" y2="6" />
                <line x1="6" y1="18" x2="6.01" y2="18" />
              </svg>
              <svg
                v-else
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <polyline points="16 18 22 12 16 6" />
                <polyline points="8 6 2 12 8 18" />
              </svg>
            </div>
            <h3 class="cat-title">{{ cat.title }}</h3>
          </div>
          <ul v-if="cat.validSkills.length > 0" class="skill-pill-list">
            <li
              v-for="(skill, sIdx) in cat.validSkills"
              :key="`${cat.id || idx}-sk-${sIdx}`"
              class="skill-pill"
            >
              <span class="pill-name">{{ skill.name }}</span>
              <span v-if="hasText(skill.badge)" class="pill-badge">{{ skill.badge }}</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue';
import { hasText, useSiteStore } from '../stores/site';

const store = useSiteStore();
const skills = computed(() => store.data.skills || {});

const validCategories = computed(() =>
  (skills.value.categories || [])
    .map((cat) => ({
      ...cat,
      validSkills: (cat?.skills || []).filter((sk) => hasText(sk?.name) || hasText(sk?.badge)),
    }))
    .filter((cat) => hasText(cat?.title) || cat.validSkills.length > 0)
);
</script>
