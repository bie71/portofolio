<template>
          <section class="adm-card adm-section">
            <div class="adm-section-head">
              <div>
                <h2 class="adm-section-title">Activity &amp; Security Logs</h2>
                <p class="adm-section-sub">
                  Riwayat login, pesan kontak, anti-spam, &amp; burn secret (maks 500 log terbaru).
                </p>
              </div>
              <div class="adm-inline-actions">
                <select
                  v-model="logFilter"
                  class="form-input adm-select-compact"
                  @change="fetchActivityLogs"
                >
                  <option value="">Semua Event</option>
                  <option value="auth.">Auth (Login/Logout)</option>
                  <option value="contact.">Contact &amp; Anti-Spam</option>
                  <option value="secret.">Burn Secret</option>
                  <option value="media.">Media Storage</option>
                </select>
                <button
                  type="button"
                  :disabled="logsLoading"
                  class="adm-btn adm-btn-accent"
                  @click="fetchActivityLogs"
                >
                  {{ logsLoading ? 'Memuat...' : 'Muat Ulang' }}
                </button>
                <button
                  type="button"
                  :disabled="logsLoading || activityLogs.length === 0"
                  class="adm-btn adm-btn-danger-outline"
                  @click="clearActivityLogs"
                >
                  Bersihkan Log
                </button>
              </div>
            </div>

            <div v-if="logsError" class="adm-alert-error mb-4">
              {{ logsError }}
            </div>

            <div v-if="!logsLoading && activityLogs.length === 0" class="adm-empty">
              Belum ada activity log yang tercatat.
            </div>

            <div v-else class="adm-log-list">
              <div v-for="log in activityLogs" :key="log.id" class="adm-log-row">
                <div class="adm-log-left">
                  <span class="adm-pill adm-mono" :class="logBadgeClass(log.event_type)">
                    {{ log.event_type }}
                  </span>
                  <span class="adm-log-detail">{{ log.detail }}</span>
                </div>
                <div class="adm-log-right adm-mono">
                  <span>by {{ log.actor }}</span>
                  <span v-if="log.remote_ip && log.remote_ip !== '-'">IP: {{ log.remote_ip }}</span>
                  <span>{{ formatDate(log.created_at) }}</span>
                </div>
              </div>

              <div v-if="logsHasMore" style="display:flex;justify-content:center;margin-top:1rem">
                <button
                  type="button"
                  class="adm-btn adm-btn-ghost adm-btn-xs"
                  :disabled="logsLoadingMore"
                  @click="loadMoreActivityLogs"
                >
                  {{ logsLoadingMore ? 'Memuat...' : 'Muat Lebih Banyak Log' }}
                </button>
              </div>
            </div>
          </section>
</template>

<script setup>
import { useAdminLogs } from '../../../composables/admin/useAdminLogs';
import { formatDate } from '../../../composables/admin/adminFormat';

const {
  activityLogs,
  logsLoading,
  logsLoadingMore,
  logsHasMore,
  logsError,
  logFilter,
  logBadgeClass,
  fetchActivityLogs,
  loadMoreActivityLogs,
  clearActivityLogs,
} = useAdminLogs();
</script>
