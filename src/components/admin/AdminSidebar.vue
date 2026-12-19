<template>
          <aside id="adm-sidebar" class="adm-sidebar" :class="{ open }" aria-label="Navigasi dashboard">
            <div class="adm-sidebar-top">
              <div>
                <p class="adm-sidebar-eyebrow">Management</p>
                <p class="adm-sidebar-title">Menu Dashboard</p>
              </div>
              <button
                type="button"
                class="adm-sidebar-close"
                aria-label="Tutup menu dashboard"
                @click="$emit('close')"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                  <path d="M18 6 6 18" /><path d="m6 6 12 12" />
                </svg>
              </button>
            </div>

            <nav class="adm-sidebar-nav" aria-label="Menu Dashboard">
              <div v-for="group in groups" :key="group.id" class="adm-nav-group">
                <p class="adm-nav-group-title">{{ group.label }}</p>
                <div class="adm-nav-group-list">
                  <button
                    v-for="tab in group.items"
                    :key="tab.id"
                    type="button"
                    class="adm-tab-btn"
                    :class="{ active: activeTab === tab.id }"
                    :aria-current="activeTab === tab.id ? 'page' : undefined"
                    @click="$emit('select', tab.id)"
                  >
                    <span class="adm-nav-icon" aria-hidden="true">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                        <path v-for="(d, i) in tab.icon" :key="i" :d="d" />
                      </svg>
                    </span>
                    <span class="adm-nav-label">{{ tab.label }}</span>
                    <span v-if="tab.count !== null" class="adm-tab-badge">{{ tab.count }}</span>
                  </button>
                </div>
              </div>
            </nav>

            <div class="adm-sidebar-footer">
              <span class="adm-user-pill">
                <span class="adm-online-dot" aria-hidden="true"></span>
                @{{ adminUsername }}
              </span>
              <p class="adm-sidebar-footer-text">Simpan perubahan konten lewat tombol di header.</p>
            </div>
          </aside>

          <div
            class="adm-sidebar-backdrop"
            :class="{ show: open }"
            aria-hidden="true"
            @click="$emit('close')"
          ></div>
</template>

<script setup>
import { adminUsername } from '../../composables/admin/adminApi';

defineProps({
  groups: { type: Array, required: true },
  activeTab: { type: String, required: true },
  open: { type: Boolean, default: false },
});
defineEmits(['select', 'close']);
</script>
