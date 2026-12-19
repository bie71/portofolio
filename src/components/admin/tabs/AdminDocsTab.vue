<template>
          <div class="adm-stack-lg">
            <section class="adm-card adm-section">
              <div class="adm-section-head">
                <div>
                  <h2 class="adm-section-title">Manajemen Dokumentasi (/docs)</h2>
                  <p class="adm-section-sub">
                    Kelola seluruh section dokumentasi langsung di PostgreSQL (<code>idebox-api</code>). Mendukung format Markdown, tabel, dan blok kode.
                  </p>
                </div>
                <div class="adm-inline-row">
                  <RouterLink to="/docs" class="adm-btn adm-btn-ghost adm-btn-xs">
                    Lihat /docs ↗
                  </RouterLink>
                  <button type="button" class="adm-btn adm-btn-ghost adm-btn-xs" :disabled="docsLoading" @click="fetchDocsAdmin">
                    {{ docsLoading ? 'Memuat...' : 'Muat Ulang' }}
                  </button>
                  <button type="button" class="adm-btn adm-btn-danger-outline adm-btn-xs" :disabled="docsSaving" @click="resetDefaultDocs">
                    Reset Default
                  </button>
                  <button type="button" class="adm-btn adm-btn-primary adm-btn-xs" @click="openNewDocForm">
                    + Tambah Section
                  </button>
                </div>
              </div>

              <div v-if="docsError" class="adm-alert-error" style="margin-bottom:1rem">
                {{ docsError }}
              </div>

              <!-- Create / Edit Form -->
              <div v-if="docFormOpen" class="adm-subcard" style="margin-bottom:1.25rem;border-color:var(--border-hover)">
                <div class="adm-section-head" style="margin-bottom:0.85rem">
                  <h3 class="adm-item-title">
                    {{ docForm.id ? `Edit Section #${docForm.id}` : 'Tambah Section Dokumentasi Baru' }}
                  </h3>
                  <div class="adm-inline-row">
                    <button
                      type="button"
                      class="adm-btn adm-btn-xs"
                      :class="docPreviewMode ? 'adm-btn-ghost' : 'adm-btn-accent'"
                      @click="docPreviewMode = false"
                    >
                      Editor Markdown
                    </button>
                    <button
                      type="button"
                      class="adm-btn adm-btn-xs"
                      :class="docPreviewMode ? 'adm-btn-accent' : 'adm-btn-ghost'"
                      @click="docPreviewMode = true"
                    >
                      Live Preview
                    </button>
                  </div>
                </div>

                <div class="adm-grid-3" style="margin-bottom:0.85rem">
                  <div class="adm-span-2">
                    <label class="form-label">Judul Section *</label>
                    <input
                      v-model="docForm.title"
                      type="text"
                      class="form-input"
                      placeholder="Contoh: Command Penting Podman & Operasional VPS"
                      @input="onDocTitleInput"
                    />
                  </div>
                  <div>
                    <label class="form-label">Slug URL (#anchor) *</label>
                    <input v-model="docForm.slug" type="text" class="form-input" placeholder="command-podman-vps" />
                  </div>
                  <div>
                    <label class="form-label">Kategori</label>
                    <input v-model="docForm.category" type="text" class="form-input" placeholder="Arsitektur / Fitur / Tools / Operasional" />
                  </div>
                  <div>
                    <label class="form-label">Badge Pendek</label>
                    <input v-model="docForm.badge" type="text" maxlength="10" class="form-input" placeholder="PODMAN" />
                  </div>
                  <div>
                    <label class="form-label">Urutan (Sort Order)</label>
                    <input v-model.number="docForm.sort_order" type="number" class="form-input" placeholder="10" />
                  </div>
                  <div class="adm-span-2">
                    <label class="form-label">Ringkasan Singkat</label>
                    <input v-model="docForm.summary" type="text" class="form-input" placeholder="Deskripsi singkat yang muncul di bawah judul section..." />
                  </div>
                  <div class="flex items-end pb-2">
                    <label class="adm-checkbox-label">
                      <input v-model="docForm.published" type="checkbox" class="h-4 w-4" />
                      <span>Publish ke halaman /docs</span>
                    </label>
                  </div>
                </div>

                <div v-if="!docPreviewMode" style="margin-bottom:0.85rem">
                  <label class="form-label">Konten Markdown *</label>
                  <textarea
                    v-model="docForm.content_md"
                    rows="14"
                    class="form-input"
                    style="font-family:var(--font-mono);font-size:0.84rem;line-height:1.6"
                    placeholder="### Judul Sub-bagian&#10;&#10;Tulis dokumentasi dalam format Markdown (mendukung tabel, list, blockquote, dan ```bash code block```)..."
                  ></textarea>
                </div>
                <div v-else class="adm-doc-preview" style="margin-bottom:0.85rem" v-html="renderDocPreview(docForm.content_md)"></div>

                <div class="adm-inline-row" style="justify-content:flex-end">
                  <button type="button" class="adm-btn adm-btn-ghost adm-btn-xs" @click="closeDocForm">
                    Batal
                  </button>
                  <button type="button" class="adm-btn adm-btn-primary adm-btn-xs" :disabled="docsSaving" @click="saveDocSection">
                    {{ docsSaving ? 'Menyimpan...' : (docForm.id ? 'Update Section' : 'Simpan Section Baru') }}
                  </button>
                </div>
              </div>

              <!-- Docs List -->
              <div v-if="docsLoading && !docsList.length" class="adm-muted text-sm">
                Memuat daftar section dokumentasi...
              </div>
              <div v-else-if="!docsList.length" class="adm-muted text-sm">
                Belum ada section dokumentasi. Klik "+ Tambah Section" atau "Reset Default".
              </div>
              <div v-else class="adm-stack">
                <div v-for="doc in docsList" :key="doc.id" class="adm-subcard">
                  <div class="adm-section-head" style="margin-bottom:0.4rem">
                    <div style="min-width:0">
                      <div class="adm-inline-row" style="gap:0.45rem;margin-bottom:0.35rem;flex-wrap:wrap">
                        <span class="adm-pill adm-pill-cyan">#{{ doc.sort_order }}</span>
                        <span class="adm-pill adm-pill-emerald">{{ doc.badge }}</span>
                        <span class="adm-pill" style="background:var(--bg-input);color:var(--text-muted)">{{ doc.category }}</span>
                        <span class="adm-pill" :class="doc.published ? 'adm-pill-emerald' : 'adm-pill-amber'">
                          {{ doc.published ? 'Published' : 'Draft' }}
                        </span>
                      </div>
                      <h3 class="adm-item-title">{{ doc.title }}</h3>
                      <p class="adm-muted text-xs" style="margin-top:0.2rem">
                        Slug: <code>#{{ doc.slug }}</code> • Update: {{ formatDate(doc.updated_at) }} oleh @{{ doc.updated_by }}
                      </p>
                      <p v-if="doc.summary" class="adm-muted text-sm" style="margin-top:0.35rem">{{ doc.summary }}</p>
                    </div>
                    <div class="adm-inline-row" style="flex-shrink:0">
                      <button type="button" class="adm-btn adm-btn-accent adm-btn-xs" @click="openEditDocForm(doc)">
                        Edit
                      </button>
                      <button type="button" class="adm-btn adm-btn-ghost adm-btn-xs" @click="toggleDocPublished(doc)">
                        {{ doc.published ? 'Jadikan Draft' : 'Publish' }}
                      </button>
                      <button type="button" class="adm-btn adm-btn-danger-outline adm-btn-xs" @click="deleteDocSection(doc)">
                        Hapus
                      </button>
                    </div>
                  </div>
                </div>

                <div v-if="docsHasMore" style="display:flex;justify-content:center;margin-top:1rem">
                  <button
                    type="button"
                    class="adm-btn adm-btn-ghost adm-btn-xs"
                    :disabled="docsLoadingMore"
                    @click="loadMoreDocsAdmin"
                  >
                    {{ docsLoadingMore ? 'Memuat...' : 'Muat Lebih Banyak Section' }}
                  </button>
                </div>
              </div>
            </section>
</div>
</template>

<script setup>
import { useAdminDocs } from '../../../composables/admin/useAdminDocs';
import { formatDate } from '../../../composables/admin/adminFormat';

const {
  docsList,
  docsLoading,
  docsLoadingMore,
  docsHasMore,
  docsSaving,
  docsError,
  docFormOpen,
  docPreviewMode,
  docSlugTouched,
  docForm,
  renderDocPreview,
  fetchDocsAdmin,
  loadMoreDocsAdmin,
  openNewDocForm,
  openEditDocForm,
  closeDocForm,
  onDocTitleInput,
  saveDocSection,
  toggleDocPublished,
  deleteDocSection,
  resetDefaultDocs,
} = useAdminDocs();
</script>
