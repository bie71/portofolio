<template>
        <header class="adm-header">
          <div class="container adm-header-inner">
            <div class="adm-header-left">
              <button
                type="button"
                class="adm-menu-btn"
                aria-controls="adm-sidebar"
                :aria-expanded="sidebarOpen"
                aria-label="Buka menu dashboard"
                @click="$emit('open-sidebar')"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                  <path d="M4 6h16" /><path d="M4 12h16" /><path d="M4 18h16" />
                </svg>
              </button>
              <RouterLink to="/" class="adm-brand">
                Bie77<span class="adm-dot">.</span><span class="adm-brand-sub">dev</span>
              </RouterLink>
              <span class="adm-divider" aria-hidden="true">/</span>
              <span class="adm-page-label">{{ activeTabLabel }}</span>
              <span class="adm-user-pill">
                <span class="adm-online-dot" aria-hidden="true"></span>
                @{{ adminUsername }}
              </span>
            </div>

            <div class="adm-header-actions">
              <button
                type="button"
                class="theme-toggle-btn"
                style="margin-right:0"
                :aria-label="themeStore.theme === 'dark' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'"
                title="Ganti Tema"
                @click="themeStore.toggleTheme"
              >
                <svg class="sun-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2" /><path d="M12 20v2" />
                  <path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" />
                  <path d="M2 12h2" /><path d="M20 12h2" />
                  <path d="m6.34 17.66-1.41 1.41" /><path d="m19.07 4.93-1.41 1.41" />
                </svg>
                <svg class="moon-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                </svg>
              </button>

              <RouterLink to="/" class="adm-btn adm-btn-ghost">
                Lihat Situs
              </RouterLink>

              <button
                type="button"
                :disabled="savingConfig"
                class="adm-btn adm-btn-primary"
                @click="saveSiteConfig"
              >
                {{ savingConfig ? 'Menyimpan...' : 'Simpan Perubahan' }}
              </button>

              <button
                type="button"
                :disabled="savingConfig"
                class="adm-btn adm-btn-danger-outline"
                @click="resetSite"
              >
                Reset Default
              </button>

              <button type="button" class="adm-btn adm-btn-solid" @click="handleLogout">
                Logout
              </button>
            </div>
          </div>
        </header>
</template>

<script setup>
import { RouterLink } from 'vue-router';
import { useThemeStore } from '../../stores/theme';
import { useAdminAuth } from '../../composables/admin/useAdminAuth';
import { useAdminConfig } from '../../composables/admin/useAdminConfig';

defineProps({
  activeTabLabel: { type: String, required: true },
  sidebarOpen: { type: Boolean, default: false },
});
defineEmits(['open-sidebar']);

const themeStore = useThemeStore();
const { adminUsername, handleLogout } = useAdminAuth();
const { savingConfig, saveSiteConfig, resetSite } = useAdminConfig();
</script>
