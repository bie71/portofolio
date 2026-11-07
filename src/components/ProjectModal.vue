<template>
  <dialog
    ref="dialogRef"
    class="project-modal"
    :open="isOpen"
    aria-labelledby="modal-title"
    @click="onBackdropClick"
    @keydown.esc="closeModal"
  >
    <div v-if="project" class="modal-card" @click.stop>
      <button
        id="modal-close-btn"
        class="modal-close-btn"
        aria-label="Tutup dialog"
        type="button"
        @click="closeModal"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>

      <div class="modal-media">
        <img
          :src="resolveAssetUrl(project.image)"
          :alt="project.title"
          class="modal-img"
        />
      </div>

      <!-- Preview Mobile jika ada (misal pada portfolio rewrite) -->
      <div v-if="project.imageMobile" class="modal-media-mobile mt-4 p-4 rounded-xl bg-slate-900/50 border border-slate-700/50 flex flex-col items-center">
        <span class="text-xs uppercase tracking-wider text-cyan-400 font-semibold mb-2">Tampilan Versi Mobile</span>
        <img
          :src="resolveAssetUrl(project.imageMobile)"
          :alt="`${project.title} Versi Mobile`"
          class="rounded-lg max-h-96 shadow-lg object-contain"
          loading="lazy"
        />
      </div>

      <div class="modal-content">
        <div class="modal-badge-row">
          <span class="category-chip">{{ project.categoryLabel || project.category }}</span>
        </div>

        <h3 id="modal-title" class="modal-title">{{ project.title }}</h3>
        <p class="modal-desc">{{ project.description }}</p>

        <div class="modal-section-title">Teknologi & Modul Terpakai</div>
        <div class="card-tags modal-tags">
          <span v-for="tag in project.tags" :key="tag" class="tag">{{ tag }}</span>
        </div>

        <div class="modal-actions">
          <a
            :href="project.link"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-primary"
          >
            <span>Lihat Repository GitHub</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
              <polyline points="15 3 21 3 21 9" />
              <line x1="10" y1="14" x2="21" y2="3" />
            </svg>
          </a>
          <button
            id="modal-dismiss-btn"
            type="button"
            class="btn btn-secondary"
            @click="closeModal"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  </dialog>
</template>

<script setup>
import { ref, watch } from 'vue';
import { resolveAssetUrl } from '../utils/assets';

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false,
  },
  project: {
    type: Object,
    default: null,
  },
});

const emit = defineEmits(['close']);
const dialogRef = ref(null);

watch(
  () => props.isOpen,
  (val) => {
    if (val) {
      document.body.style.overflow = 'hidden';
      if (dialogRef.value && typeof dialogRef.value.showModal === 'function') {
        try {
          if (!dialogRef.value.open) dialogRef.value.showModal();
        } catch {
          // fallback if already open
        }
      }
    } else {
      document.body.style.overflow = '';
      if (dialogRef.value && typeof dialogRef.value.close === 'function') {
        try {
          if (dialogRef.value.open) dialogRef.value.close();
        } catch {
          // ignore
        }
      }
    }
  }
);

const closeModal = () => {
  emit('close');
};

const onBackdropClick = (e) => {
  if (e.target === dialogRef.value) {
    closeModal();
  }
};
</script>
