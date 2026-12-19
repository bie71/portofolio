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

              <div v-if="mediaStatus" class="adm-subcard" style="margin-bottom:1rem">
                <div class="adm-section-head" style="margin-bottom:0.75rem">
                  <div>
                    <h3 class="adm-item-title">Status &amp; Konfigurasi Media Saat Ini</h3>
                    <p class="adm-muted text-sm">
                      Backend aktif: <strong>{{ mediaStorageLabel }}</strong>
                      · Sumber: <strong>{{ mediaStatus.source === 'dashboard' ? 'Dashboard (PostgreSQL)' : (mediaStatus.source === 'env' ? 'Environment Variable' : 'Belum ada') }}</strong>
                      · Maks upload: <strong>{{ mediaMaxUploadMb }} MB</strong>
                    </p>
                  </div>
                  <button type="button" class="adm-btn adm-btn-ghost adm-btn-xs" @click="refreshMediaStatus">
                    Refresh Status
                  </button>
                </div>
                <div class="adm-grid-2">
                  <div>
                    <p class="adm-muted text-sm"><strong>MinIO / S3-compatible:</strong>
                      {{ mediaStatus.minio?.configured ? 'Aktif' : 'Tidak aktif' }}
                    </p>
                    <p v-if="mediaStatus.minio?.configured" class="adm-muted text-xs">
                      Endpoint: <code>{{ mediaStatus.minio.endpoint }}</code><br />
                      Bucket: <code>{{ mediaStatus.minio.bucket }}</code> · Region: <code>{{ mediaStatus.minio.region }}</code><br />
                      Prefix inbox: <code>{{ mediaStatus.minio.inbox_prefix || 'inbox/' }}</code><br />
                      Access key: {{ mediaStatus.minio.access_key_set ? 'tersimpan' : 'kosong' }} · Secret key: {{ mediaStatus.minio.secret_key_set ? 'tersimpan' : 'kosong' }}
                    </p>
                  </div>
                  <div>
                    <p class="adm-muted text-sm"><strong>Google Drive:</strong>
                      {{ mediaStatus.google_drive?.configured ? 'Aktif' : 'Tidak aktif' }}
                    </p>
                    <p v-if="mediaStatus.google_drive?.configured" class="adm-muted text-xs">
                      Client ID: <code>{{ mediaStatus.google_drive.client_id }}</code><br />
                      Folder: <code>{{ mediaStatus.google_drive.folder_id || '(root)' }}</code>
                      · Playground: <code>{{ mediaStatus.google_drive.playground_folder_id || '(fallback folder)' }}</code>
                      · Inbox: <code>{{ mediaStatus.google_drive.inbox_folder_id || '(fallback folder)' }}</code><br />
                      Client secret: {{ mediaStatus.google_drive.client_secret_set ? 'tersimpan' : 'kosong' }} · Refresh token: {{ mediaStatus.google_drive.refresh_token_set ? 'tersimpan' : 'kosong' }}
                    </p>
                  </div>
                </div>
                <p v-if="mediaStatus.updated_at" class="adm-muted text-xs" style="margin-top:0.5rem">
                  Terakhir diubah: {{ mediaStatus.updated_by || 'system' }} · {{ mediaStatus.updated_at }}
                </p>
              </div>

              <details class="adm-subcard" style="margin-bottom:1rem">
                <summary style="cursor:pointer;font-weight:600">Ubah Konfigurasi Media dari Dashboard</summary>
                <p class="adm-muted text-sm" style="margin:0.75rem 0 0.5rem">
                  Perubahan langsung berlaku tanpa restart. Jika MinIO dan Google Drive sama-sama aktif, MinIO diprioritaskan.
                  <strong>Pindah backend tidak memindahkan file lama</strong>; upload ulang file lama dan perbarui URL-nya.
                  Secret/refresh token tidak pernah ditampilkan—kosongkan field rahasia untuk mempertahankan nilai tersimpan.
                </p>
                <form @submit.prevent="submitMediaConfig">
                  <div class="adm-grid-2">
                    <div class="adm-subcard">
                      <label class="adm-checkbox-label" style="margin-bottom:0.65rem">
                        <input v-model="configForm.minio.enabled" type="checkbox" class="h-4 w-4" />
                        <span>Aktifkan MinIO / S3-compatible</span>
                      </label>
                      <div class="adm-stack">
                        <div>
                          <label class="form-label">Endpoint</label>
                          <input v-model="configForm.minio.endpoint" type="url" class="form-input" placeholder="http://idebox-minio:9000" />
                        </div>
                        <div>
                          <label class="form-label">Access Key</label>
                          <input v-model="configForm.minio.access_key" type="text" class="form-input" autocomplete="off" placeholder="Kosongkan untuk mempertahankan" />
                        </div>
                        <div>
                          <label class="form-label">Secret Key</label>
                          <input v-model="configForm.minio.secret_key" type="password" class="form-input" autocomplete="new-password" placeholder="Kosongkan untuk mempertahankan" />
                        </div>
                        <div class="adm-grid-2">
                          <div>
                            <label class="form-label">Bucket</label>
                            <input v-model="configForm.minio.bucket" type="text" class="form-input" placeholder="idebox-media" />
                          </div>
                          <div>
                            <label class="form-label">Region</label>
                            <input v-model="configForm.minio.region" type="text" class="form-input" placeholder="us-east-1" />
                          </div>
                        </div>
                        <div>
                          <label class="form-label">Inbox Prefix</label>
                          <input v-model="configForm.minio.inbox_prefix" type="text" class="form-input" placeholder="inbox/" />
                        </div>
                      </div>
                    </div>
                    <div class="adm-subcard">
                      <label class="adm-checkbox-label" style="margin-bottom:0.65rem">
                        <input v-model="configForm.google_drive.enabled" type="checkbox" class="h-4 w-4" />
                        <span>Aktifkan Google Drive</span>
                      </label>
                      <div class="adm-stack">
                        <div>
                          <label class="form-label">Client ID</label>
                          <input v-model="configForm.google_drive.client_id" type="text" class="form-input" autocomplete="off" placeholder="xxxx.apps.googleusercontent.com" />
                        </div>
                        <div>
                          <label class="form-label">Client Secret</label>
                          <input v-model="configForm.google_drive.client_secret" type="password" class="form-input" autocomplete="new-password" placeholder="Kosongkan untuk mempertahankan" />
                        </div>
                        <div>
                          <label class="form-label">Refresh Token</label>
                          <input v-model="configForm.google_drive.refresh_token" type="password" class="form-input" autocomplete="new-password" placeholder="Kosongkan untuk mempertahankan" />
                        </div>
                        <div class="adm-grid-2">
                          <div>
                            <label class="form-label">Folder ID</label>
                            <input v-model="configForm.google_drive.folder_id" type="text" class="form-input" placeholder="Opsional" />
                          </div>
                          <div>
                            <label class="form-label">Playground Folder ID</label>
                            <input v-model="configForm.google_drive.playground_folder_id" type="text" class="form-input" placeholder="Opsional" />
                          </div>
                          <div>
                            <label class="form-label">Inbox Folder ID</label>
                            <input v-model="configForm.google_drive.inbox_folder_id" type="text" class="form-input" placeholder="Opsional (fallback Folder ID)" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <p v-if="configError" class="adm-alert-error" style="margin-top:0.75rem">{{ configError }}</p>
                  <p v-if="configSuccess" class="adm-muted text-sm" style="margin-top:0.75rem;color:#34d399">{{ configSuccess }}</p>
                  <div class="adm-inline-row" style="justify-content:flex-end;margin-top:0.85rem">
                    <button type="button" class="adm-btn adm-btn-danger-outline adm-btn-xs" :disabled="configSaving" @click="resetMediaConfigFromForm">
                      Reset ke ENV
                    </button>
                    <button type="submit" class="adm-btn adm-btn-primary adm-btn-xs" :disabled="configSaving">
                      {{ configSaving ? 'Menyimpan...' : 'Simpan Konfigurasi' }}
                    </button>
                  </div>
                </form>
              </details>

              <div v-if="!mediaConfigured && !mediaLoading" class="adm-subcard" style="margin-bottom:1rem;border-color:rgba(245,158,11,0.4)">
                <p class="adm-item-title" style="margin-bottom:0.35rem">Konfigurasi Penyimpanan Media Belum Aktif di VPS</p>
                <p class="adm-muted text-sm">
                  Aktifkan salah satu backend lewat form <strong>Ubah Konfigurasi Media dari Dashboard</strong> di atas, atau isi env container <code>idebox-api</code>:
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
import { computed, onMounted, reactive, ref } from 'vue';
import { useAdminMedia } from '../../../composables/admin/useAdminMedia';
import { formatBytes, fileExtBadge } from '../../../composables/admin/adminFormat';

const {
  mediaList,
  mediaConfigured,
  mediaStorage,
  mediaStatus,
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
  fetchMediaStatus,
  saveMediaConfig,
  resetMediaConfig,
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

const configSaving = ref(false);
const configError = ref('');
const configSuccess = ref('');
const configForm = reactive({
  minio: {
    enabled: false,
    endpoint: '',
    access_key: '',
    secret_key: '',
    bucket: 'idebox-media',
    region: 'us-east-1',
    inbox_prefix: 'inbox/',
  },
  google_drive: {
    enabled: false,
    client_id: '',
    client_secret: '',
    refresh_token: '',
    folder_id: '',
    playground_folder_id: '',
    inbox_folder_id: '',
  },
});

const syncConfigForm = (status) => {
  if (!status) return;
  configForm.minio.enabled = Boolean(status.minio?.configured);
  configForm.minio.endpoint = status.minio?.endpoint || '';
  configForm.minio.access_key = '';
  configForm.minio.secret_key = '';
  configForm.minio.bucket = status.minio?.bucket || 'idebox-media';
  configForm.minio.region = status.minio?.region || 'us-east-1';
  configForm.minio.inbox_prefix = status.minio?.inbox_prefix || 'inbox/';
  configForm.google_drive.enabled = Boolean(status.google_drive?.configured);
  configForm.google_drive.client_id = status.google_drive?.client_id || '';
  configForm.google_drive.client_secret = '';
  configForm.google_drive.refresh_token = '';
  configForm.google_drive.folder_id = status.google_drive?.folder_id || '';
  configForm.google_drive.playground_folder_id = status.google_drive?.playground_folder_id || '';
  configForm.google_drive.inbox_folder_id = status.google_drive?.inbox_folder_id || '';
};

const refreshMediaStatus = async () => {
  configError.value = '';
  const status = await fetchMediaStatus();
  syncConfigForm(status);
};

const submitMediaConfig = async () => {
  if (configSaving.value) return;
  const nextBackend = configForm.minio.enabled
    ? 'MinIO'
    : (configForm.google_drive.enabled ? 'Google Drive' : 'Nonaktif');
  const currentBackend = mediaStorage.value === 'minio'
    ? 'MinIO'
    : (mediaStorage.value === 'google_drive' ? 'Google Drive' : 'Nonaktif');
  if (nextBackend !== currentBackend) {
    const ok = window.confirm(
      `Pindah backend media dari ${currentBackend} ke ${nextBackend}? File lama tidak ikut pindah dan URL /v1/media/{id} lama tidak dilayani sampai dipindahkan.`
    );
    if (!ok) return;
  }
  configSaving.value = true;
  configError.value = '';
  configSuccess.value = '';
  try {
    const trim = (v) => String(v || '').trim();
    const payload = {
      minio: {
        enabled: configForm.minio.enabled,
        endpoint: trim(configForm.minio.endpoint),
        access_key: trim(configForm.minio.access_key) || null,
        secret_key: trim(configForm.minio.secret_key) || null,
        bucket: trim(configForm.minio.bucket),
        region: trim(configForm.minio.region),
        inbox_prefix: trim(configForm.minio.inbox_prefix) || 'inbox/',
      },
      google_drive: {
        enabled: configForm.google_drive.enabled,
        client_id: trim(configForm.google_drive.client_id) || null,
        client_secret: trim(configForm.google_drive.client_secret) || null,
        refresh_token: trim(configForm.google_drive.refresh_token) || null,
        folder_id: trim(configForm.google_drive.folder_id),
        playground_folder_id: trim(configForm.google_drive.playground_folder_id),
        inbox_folder_id: trim(configForm.google_drive.inbox_folder_id),
      },
    };
    const status = await saveMediaConfig(payload);
    syncConfigForm(status);
    configSuccess.value = `Konfigurasi tersimpan. Backend aktif: ${mediaStorageLabel.value}.`;
    await fetchMedia();
  } catch (err) {
    configError.value = err.message || 'Gagal menyimpan konfigurasi media.';
  } finally {
    configSaving.value = false;
  }
};

const resetMediaConfigFromForm = async () => {
  if (configSaving.value) return;
  if (!window.confirm('Reset konfigurasi media ke nilai environment variable (env) di server?')) return;
  configSaving.value = true;
  configError.value = '';
  configSuccess.value = '';
  try {
    const status = await resetMediaConfig();
    syncConfigForm(status);
    configSuccess.value = 'Konfigurasi direset ke env.';
    await fetchMedia();
  } catch (err) {
    configError.value = err.message || 'Gagal reset konfigurasi media.';
  } finally {
    configSaving.value = false;
  }
};

onMounted(async () => {
  const status = await fetchMediaStatus();
  syncConfigForm(status);
});
</script>
