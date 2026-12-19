<template>
          <div class="adm-stack-lg">
            <section class="adm-card adm-section">
              <div class="adm-section-head">
                <div>
                  <div class="adm-msg-title-row">
                    <h2 class="adm-section-title">Media &amp; File Storage ({{ mediaStorageLabel }})</h2>
                    <span class="adm-pill" :class="mediaConfigured ? 'adm-pill-emerald' : 'adm-pill-amber'">
                      {{ mediaStatusLabel }}
                    </span>
                  </div>
                  <p class="adm-section-sub">
                    Upload file umum apa saja (gambar, favicon, icon, SVG, PDF, arsip — maks {{ mediaMaxUploadMb }} MB) ke {{ mediaStorageLabel }} via <code>idebox-api</code>, lalu salin URL proxy untuk dipakai di situs.
                  </p>
                </div>
                <button
                  type="button"
                  :disabled="mediaLoading"
                  class="adm-btn adm-btn-accent adm-btn-xs"
                  @click="fetchMedia"
                >
                  {{ mediaLoading ? 'Memuat...' : 'Muat Ulang' }}
                </button>
              </div>

              <div v-if="!mediaConfigured && !mediaLoading" class="adm-subcard" style="margin-bottom:1rem;border-color:rgba(245,158,11,0.4)">
                <p class="adm-item-title" style="margin-bottom:0.35rem">Konfigurasi Penyimpanan Media Belum Aktif di VPS</p>
                <p class="adm-muted text-sm">
                  Pilih salah satu backend pada container <code>idebox-api</code>:
                  <strong>MinIO</strong> (<code>MINIO_ENDPOINT</code>, <code>MINIO_ACCESS_KEY</code>, <code>MINIO_SECRET_KEY</code>, opsional <code>MINIO_BUCKET</code>) atau
                  <strong>Google Drive</strong> (<code>GDRIVE_CLIENT_ID</code>, <code>GDRIVE_CLIENT_SECRET</code>, <code>GDRIVE_REFRESH_TOKEN</code>, opsional <code>GDRIVE_FOLDER_ID</code>).
                  Jika keduanya aktif, MinIO diprioritaskan. Lihat panduan lengkapnya di halaman <RouterLink to="/docs#google-drive-media" class="adm-link">/docs</RouterLink>.
                </p>
              </div>

              <div v-if="mediaError" class="adm-alert-error" style="margin-bottom:1rem">
                {{ mediaError }}
              </div>

              <!-- Upload Form -->
              <form class="adm-subcard" style="margin-bottom:1.25rem" @submit.prevent="uploadMediaFile">
                <div class="adm-grid-3">
                  <div class="adm-span-2">
                    <label class="form-label">Pilih File (Apa Saja, Maks {{ mediaMaxUploadMb }} MB)</label>
                    <input
                      ref="mediaFileInputRef"
                      type="file"
                      class="form-input"
                      @change="onMediaFileSelected"
                    />
                  </div>
                  <div>
                    <label class="form-label">Nama File Kustom (Opsional)</label>
                    <input
                      v-model="mediaUploadName"
                      type="text"
                      class="form-input"
                      placeholder="Kosongkan untuk nama asli"
                    />
                  </div>
                </div>
                <div class="adm-section-head" style="margin-top:0.85rem;margin-bottom:0">
                  <label class="adm-checkbox-label">
                    <input v-model="mediaUploadPublic" type="checkbox" class="h-4 w-4" />
                    <span>Set izin publik (Anyone with link can view)</span>
                  </label>
                  <button
                    type="submit"
                    :disabled="mediaUploading || !selectedMediaFile || !mediaConfigured"
                    class="adm-btn adm-btn-primary adm-btn-xs"
                  >
                    {{ mediaUploading ? `Mengunggah ke ${mediaStorageLabel}...` : `Upload ke ${mediaStorageLabel}` }}
                  </button>
                </div>
              </form>

              <!-- Search Bar -->
              <div class="adm-inline-row" style="margin-bottom:1rem">
                <input
                  v-model="mediaSearch"
                  type="search"
                  class="form-input flex-1"
                  :placeholder="`Cari nama file di ${mediaStorageLabel}...`"
                  @keyup.enter="fetchMedia"
                />
                <button type="button" class="adm-btn adm-btn-ghost adm-btn-xs" :disabled="mediaLoading" @click="fetchMedia">
                  Cari
                </button>
              </div>

              <div v-if="mediaLoading && !mediaList.length" class="adm-empty">
                Memuat daftar file dari {{ mediaStorageLabel }}...
              </div>
              <div v-else-if="!mediaList.length" class="adm-empty">
                Belum ada file di penyimpanan {{ mediaStorageLabel }} ini.
              </div>
              <div v-else class="adm-media-grid">
                <article v-for="item in mediaList" :key="item.id" class="adm-subcard adm-media-card">
                  <div class="adm-media-preview">
                    <img
                      v-if="item.is_image"
                      :src="item.proxy_url"
                      :alt="item.name"
                      loading="lazy"
                      class="adm-media-img"
                    />
                    <div v-else class="adm-media-file-icon">
                      <span class="adm-mono">{{ fileExtBadge(item.name, item.mime_type) }}</span>
                    </div>
                  </div>
                  <div class="adm-media-body">
                    <h3 class="adm-item-title adm-truncate" :title="item.name">{{ item.name }}</h3>
                    <div class="adm-meta-row">
                      <span>{{ formatBytes(item.size) }}</span>
                      <span>•</span>
                      <span class="adm-mono">{{ item.mime_type }}</span>
                    </div>
                    <div class="adm-inline-actions" style="margin-top:0.75rem">
                      <button type="button" class="adm-btn adm-btn-accent adm-btn-xs" @click="copyMediaUrl(item.proxy_url)">
                        Salin URL
                      </button>
                      <button type="button" class="adm-btn adm-btn-ghost adm-btn-xs" @click="renameMediaItem(item)">
                        Rename
                      </button>
                      <a
                        v-if="item.web_view_link"
                        :href="item.web_view_link"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="adm-btn adm-btn-ghost adm-btn-xs"
                      >
                        Drive ↗
                      </a>
                      <button type="button" class="adm-btn adm-btn-danger-outline adm-btn-xs" @click="deleteMediaItem(item)">
                        Hapus
                      </button>
                    </div>
                  </div>
                </article>
              </div>

              <div v-if="mediaHasMore" style="display:flex;justify-content:center;margin-top:1rem">
                <button
                  type="button"
                  class="adm-btn adm-btn-ghost adm-btn-xs"
                  :disabled="mediaLoadingMore"
                  @click="loadMoreMedia"
                >
                  {{ mediaLoadingMore ? 'Memuat...' : 'Muat Lebih Banyak File' }}
                </button>
              </div>
            </section>
</div>
</template>

<script setup>
import { computed } from 'vue';
import { useAdminMedia } from '../../../composables/admin/useAdminMedia';
import { formatBytes, fileExtBadge } from '../../../composables/admin/adminFormat';

const {
  mediaList,
  mediaConfigured,
  mediaStorage,
  mediaMaxUploadMb,
  mediaLoading,
  mediaLoadingMore,
  mediaHasMore,
  mediaUploading,
  mediaError,
  mediaSearch,
  mediaUploadName,
  mediaUploadPublic,
  selectedMediaFile,
  mediaFileInputRef,
  fetchMedia,
  loadMoreMedia,
  onMediaFileSelected,
  uploadMediaFile,
  copyMediaUrl,
  renameMediaItem,
  deleteMediaItem,
} = useAdminMedia();

const mediaStorageLabel = computed(() => {
  if (mediaStorage.value === 'minio') return 'MinIO';
  if (mediaStorage.value === 'google_drive') return 'Google Drive';
  return 'Google Drive / MinIO';
});
const mediaStatusLabel = computed(() => {
  if (!mediaConfigured.value) return 'Belum Dikonfigurasi';
  return `${mediaStorageLabel.value} Tersambung`;
});
</script>
