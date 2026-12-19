<template>
  <div class="admin-wrapper relative min-h-screen selection:bg-cyan-500 selection:text-white">
    <AmbientBackground />

    <!-- Checking Session -->
    <div v-if="authChecking" class="relative z-10 flex min-h-screen items-center justify-center px-4">
      <div class="adm-card px-8 py-6 text-center">
        <p class="adm-muted text-sm">Memeriksa sesi login...</p>
      </div>
    </div>

    <AdminLogin v-else-if="!isAuthenticated" />

    <!-- Authenticated Dashboard -->
    <template v-else>
      <div class="relative z-10 min-h-screen pb-16">
        <AdminHeader
          :active-tab-label="activeTabLabel"
          :sidebar-open="sidebarOpen"
          @open-sidebar="sidebarOpen = true"
        />

        <main class="container adm-shell">
          <AdminSidebar
            :groups="tabGroups"
            :active-tab="activeTab"
            :open="sidebarOpen"
            @select="selectTab"
            @close="sidebarOpen = false"
          />

          <div class="adm-content">
            <!-- KPI Summary Strip -->
            <div class="adm-stats-grid">
              <button
                type="button"
                class="adm-stat-card"
                :class="{ active: activeTab === 'inbox' }"
                @click="selectTab('inbox')"
              >
                <span class="adm-stat-label">Pesan Masuk</span>
                <span class="adm-stat-value">{{ contactMessages.length }}</span>
                <span class="adm-stat-hint">Inbox formulir kontak</span>
              </button>

              <button
                type="button"
                class="adm-stat-card"
                :class="{ active: activeTab === 'logs' }"
                @click="selectTab('logs')"
              >
                <span class="adm-stat-label">Activity Logs</span>
                <span class="adm-stat-value">{{ activityLogs.length }}</span>
                <span class="adm-stat-hint">Audit login &amp; keamanan</span>
              </button>

              <button
                type="button"
                class="adm-stat-card"
                :class="{ active: activeTab === 'users' }"
                @click="selectTab('users')"
              >
                <span class="adm-stat-label">Users &amp; Akses</span>
                <span class="adm-stat-value">{{ usersList.length }}</span>
                <span class="adm-stat-hint">Kelola akun &amp; izin mock</span>
              </button>

              <button
                type="button"
                class="adm-stat-card"
                :class="{ active: activeTab === 'portfolio' }"
                @click="selectTab('portfolio')"
              >
                <span class="adm-stat-label">Proyek &amp; Blog</span>
                <span class="adm-stat-value">{{ store.data.portfolio.items.length }}</span>
                <span class="adm-stat-hint">{{ store.data.blog.items.length }} tulisan blog</span>
              </button>
            </div>

            <AdminInboxTab v-if="activeTab === 'inbox'" />
            <AdminLogsTab v-else-if="activeTab === 'logs'" />
            <AdminUsersTab v-else-if="activeTab === 'users'" />
            <AdminPlaygroundTab v-else-if="activeTab === 'playground'" />
            <AdminVpsTab v-else-if="activeTab === 'vps'" />
            <AdminDocsTab v-else-if="activeTab === 'docs'" />
            <AdminMediaTab v-else-if="activeTab === 'media'" />
            <AdminProfileTab v-else-if="activeTab === 'profile'" />
            <AdminSkillsTab v-else-if="activeTab === 'skills'" />
            <AdminPortfolioTab v-else-if="activeTab === 'portfolio'" />
            <AdminSettingsTab v-else-if="activeTab === 'settings'" />
          </div>
        </main>
      </div>
    </template>

    <input
      ref="quickUploadInputRef"
      type="file"
      class="hidden"
      style="display:none"
      @change="handleQuickUploadChange"
    />

    <ToastNotification />
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import AmbientBackground from '../components/AmbientBackground.vue';
import ToastNotification from '../components/ToastNotification.vue';
import AdminLogin from '../components/admin/AdminLogin.vue';
import AdminHeader from '../components/admin/AdminHeader.vue';
import AdminSidebar from '../components/admin/AdminSidebar.vue';
import AdminInboxTab from '../components/admin/tabs/AdminInboxTab.vue';
import AdminLogsTab from '../components/admin/tabs/AdminLogsTab.vue';
import AdminUsersTab from '../components/admin/tabs/AdminUsersTab.vue';
import AdminProfileTab from '../components/admin/tabs/AdminProfileTab.vue';
import AdminSkillsTab from '../components/admin/tabs/AdminSkillsTab.vue';
import AdminPortfolioTab from '../components/admin/tabs/AdminPortfolioTab.vue';
import AdminDocsTab from '../components/admin/tabs/AdminDocsTab.vue';
import AdminMediaTab from '../components/admin/tabs/AdminMediaTab.vue';
import AdminPlaygroundTab from '../components/admin/tabs/AdminPlaygroundTab.vue';
import AdminVpsTab from '../components/admin/tabs/AdminVpsTab.vue';
import AdminSettingsTab from '../components/admin/tabs/AdminSettingsTab.vue';
import { buildAdminTabGroups } from '../components/admin/adminTabs';
import { useSiteStore } from '../stores/site';
import { useThemeStore } from '../stores/theme';
import { useAdminAuth } from '../composables/admin/useAdminAuth';
import { useAdminInbox } from '../composables/admin/useAdminInbox';
import { useAdminLogs } from '../composables/admin/useAdminLogs';
import { useAdminUsers } from '../composables/admin/useAdminUsers';
import { useAdminDocs } from '../composables/admin/useAdminDocs';
import { useAdminMedia } from '../composables/admin/useAdminMedia';
import { useAdminPlayground } from '../composables/admin/useAdminPlayground';
import { useAdminVps } from '../composables/admin/useAdminVps';

const store = useSiteStore();
const themeStore = useThemeStore();

const activeTab = ref('inbox');
const sidebarOpen = ref(false);

const { authChecking, isAuthenticated, checkSession } = useAdminAuth();
const { contactMessages } = useAdminInbox();
const { activityLogs } = useAdminLogs();
const { usersList } = useAdminUsers();
const { docsList } = useAdminDocs();
const { mediaList, quickUploadInputRef, handleQuickUploadChange } = useAdminMedia();
const { playgroundUsers, clearAdminPgMediaCache } = useAdminPlayground();
const { vpsStatus, vpsLoading, fetchVpsStatus } = useAdminVps();

const tabGroups = computed(() => buildAdminTabGroups({
  inbox: contactMessages.value.length,
  logs: activityLogs.value.length,
  users: usersList.value.length,
  playground: playgroundUsers.value.length,
  docs: docsList.value.length,
  media: mediaList.value.length,
  skills: store.data.skills.categories.length,
}));

const activeTabLabel = computed(() => {
  for (const group of tabGroups.value) {
    const found = group.items.find((tab) => tab.id === activeTab.value);
    if (found) return found.label;
  }
  return 'Dashboard';
});

const selectTab = (tabId) => {
  activeTab.value = tabId;
  sidebarOpen.value = false;
};

const handleAdminKeydown = (event) => {
  if (event.key === 'Escape' && sidebarOpen.value) {
    sidebarOpen.value = false;
  }
};

watch(activeTab, (tab) => {
  if (tab === 'vps' && !vpsStatus.value && !vpsLoading.value) {
    fetchVpsStatus();
  }
});

onMounted(() => {
  themeStore.initTheme();
  window.addEventListener('keydown', handleAdminKeydown);
  checkSession();
});

onUnmounted(() => {
  clearAdminPgMediaCache();
  window.removeEventListener('keydown', handleAdminKeydown);
});
</script>

<style src="../assets/admin.css"></style>
