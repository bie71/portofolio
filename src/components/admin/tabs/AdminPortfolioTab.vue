<template>
          <div class="adm-stack-lg">
            <section class="adm-card adm-section">
              <div class="adm-section-head">
                <div>
                  <div class="adm-msg-title-row">
                    <h2 class="adm-section-title">Portofolio Pilihan</h2>
                    <span class="adm-pill" :class="store.sectionVisibility.portfolio ? 'adm-pill-emerald' : 'adm-pill-amber'">
                      {{ store.sectionVisibility.portfolio ? 'Tampil' : 'Tersembunyi (Kosong)' }}
                    </span>
                  </div>
                  <p class="adm-section-sub">Atur judul, tab filter kategori, dan daftar proyek. Jika semua proyek dihapus, section &amp; menu Proyek ikut hilang.</p>
                </div>
                <div class="adm-inline-actions">
                  <button type="button" class="adm-btn adm-btn-accent adm-btn-xs" @click="addPortfolio">
                    + Tambah Project
                  </button>
                  <button type="button" class="adm-btn adm-btn-danger-outline adm-btn-xs" @click="confirmClearSection('portfolio', 'Portofolio')">
                    Kosongkan Section
                  </button>
                </div>
              </div>

              <div class="adm-grid-2" style="margin-bottom:1.25rem">
                <div>
                  <label class="form-label">Tag Section</label>
                  <input v-model="store.data.portfolio.tag" type="text" class="form-input" />
                </div>
                <div>
                  <label class="form-label">Judul Section</label>
                  <input v-model="store.data.portfolio.title" type="text" class="form-input" />
                </div>
                <div class="adm-span-2">
                  <label class="form-label">Sub Judul Section</label>
                  <textarea v-model="store.data.portfolio.subtitle" rows="2" class="form-input"></textarea>
                </div>
              </div>

              <div class="adm-subsection" style="margin-top:0;margin-bottom:1.25rem">
                <div class="adm-section-head" style="margin-bottom:0.75rem">
                  <h3 class="adm-item-title">Tab Filter Kategori Proyek</h3>
                  <button type="button" class="adm-btn adm-btn-accent adm-btn-xs" @click="addPortfolioCategory">
                    + Tambah Filter
                  </button>
                </div>
                <div class="adm-stack">
                  <div v-for="(cat, idx) in store.data.portfolio.categories" :key="`pcat-${idx}`" class="adm-inline-row">
                    <input v-model="cat.id" type="text" class="form-input" style="max-width:160px" placeholder="ID (cth. rust)" />
                    <input v-model="cat.label" type="text" class="form-input flex-1" placeholder="Label (cth. Rust & Infra)" />
                    <button type="button" class="adm-btn adm-btn-danger-outline adm-btn-xs" @click="removePortfolioCategory(idx)">
                      Hapus
                    </button>
                  </div>
                </div>
              </div>

              <div v-if="!store.data.portfolio.items.length" class="adm-empty">
                Belum ada proyek. Section Portofolio &amp; menu Proyek akan disembunyikan.
              </div>

              <div v-else class="adm-stack">
                <div v-for="(item, index) in store.data.portfolio.items" :key="item.id || index" class="adm-subcard">
                  <div class="adm-grid-2">
                    <div>
                      <label class="form-label">Judul</label>
                      <input v-model="item.title" type="text" class="form-input" />
                    </div>
                    <div>
                      <label class="form-label">URL</label>
                      <input v-model="item.link" type="url" class="form-input" />
                    </div>
                    <div class="adm-span-2">
                      <label class="form-label">Deskripsi</label>
                      <textarea v-model="item.description" rows="3" class="form-input"></textarea>
                    </div>
                    <div>
                      <label class="form-label">Kategori Filter</label>
                      <select v-model="item.category" class="form-input">
                        <option v-for="cat in portfolioCategoryOptions" :key="cat.id" :value="cat.id">
                          {{ cat.label }} ({{ cat.id }})
                        </option>
                      </select>
                    </div>
                    <div>
                      <label class="form-label">Label Chip Kategori</label>
                      <input v-model="item.categoryLabel" type="text" class="form-input" placeholder="cth. Golang • Clean Arch" />
                    </div>
                    <div>
                      <label class="form-label">Gambar</label>
                      <div class="adm-inline-row">
                        <input v-model="item.image" type="text" class="form-input flex-1" />
                        <button
                          type="button"
                          class="adm-btn adm-btn-accent adm-btn-xs"
                          :disabled="quickUploading"
                          @click="triggerQuickUpload((url) => { item.image = url; })"
                        >
                          {{ quickUploading ? '...' : 'Upload' }}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label class="form-label">Tags (pisahkan dengan koma)</label>
                      <input
                        :value="(item.tags || []).join(', ')"
                        type="text"
                        class="form-input"
                        placeholder="Rust, Axum, PostgreSQL"
                        @input="updateItemTags(item, $event.target.value)"
                      />
                    </div>
                  </div>
                  <div class="mt-3 flex justify-end">
                    <button type="button" class="adm-btn adm-btn-danger-outline adm-btn-xs" @click="removePortfolio(index)">
                      Hapus Project
                    </button>
                  </div>
                </div>
              </div>
            </section>

            <section class="adm-card adm-section">
              <div class="adm-section-head">
                <div>
                  <div class="adm-msg-title-row">
                    <h2 class="adm-section-title">Blog &amp; Wawasan</h2>
                    <span class="adm-pill" :class="store.sectionVisibility.blog ? 'adm-pill-emerald' : 'adm-pill-amber'">
                      {{ store.sectionVisibility.blog ? 'Tampil' : 'Tersembunyi (Kosong)' }}
                    </span>
                  </div>
                  <p class="adm-section-sub">Daftar tulisan pilihan dan rekomendasi bacaan. Jika semua tulisan dihapus, section &amp; menu Blog ikut hilang.</p>
                </div>
                <div class="adm-inline-actions">
                  <button type="button" class="adm-btn adm-btn-accent adm-btn-xs" @click="addBlog">
                    + Tambah Tulisan
                  </button>
                  <button type="button" class="adm-btn adm-btn-danger-outline adm-btn-xs" @click="confirmClearSection('blog', 'Blog & Wawasan')">
                    Kosongkan Section
                  </button>
                </div>
              </div>

              <div class="adm-grid-2" style="margin-bottom:1.25rem">
                <div>
                  <label class="form-label">Tag Section</label>
                  <input v-model="store.data.blog.tag" type="text" class="form-input" />
                </div>
                <div>
                  <label class="form-label">Judul Section</label>
                  <input v-model="store.data.blog.title" type="text" class="form-input" />
                </div>
                <div class="adm-span-2">
                  <label class="form-label">Sub Judul Section</label>
                  <textarea v-model="store.data.blog.subtitle" rows="2" class="form-input"></textarea>
                </div>
              </div>

              <div v-if="!store.data.blog.items.length" class="adm-empty">
                Belum ada tulisan blog. Section Blog &amp; menu Blog akan disembunyikan.
              </div>

              <div v-else class="adm-stack">
                <div v-for="(post, index) in store.data.blog.items" :key="post.id || index" class="adm-subcard">
                  <div class="adm-grid-2">
                    <div>
                      <label class="form-label">Judul</label>
                      <input v-model="post.title" type="text" class="form-input" />
                    </div>
                    <div>
                      <label class="form-label">URL</label>
                      <input v-model="post.link" type="url" class="form-input" />
                    </div>
                    <div>
                      <label class="form-label">Kategori</label>
                      <input v-model="post.category" type="text" class="form-input" placeholder="Programming" />
                    </div>
                    <div>
                      <label class="form-label">Waktu Baca</label>
                      <input v-model="post.readTime" type="text" class="form-input" placeholder="5 menit baca" />
                    </div>
                    <div>
                      <label class="form-label">Label</label>
                      <input v-model="post.label" type="text" class="form-input" placeholder="Rekomendasi Terpilih" />
                    </div>
                    <div>
                      <label class="form-label">Gambar</label>
                      <div class="adm-inline-row">
                        <input v-model="post.image" type="text" class="form-input flex-1" />
                        <button
                          type="button"
                          class="adm-btn adm-btn-accent adm-btn-xs"
                          :disabled="quickUploading"
                          @click="triggerQuickUpload((url) => { post.image = url; })"
                        >
                          {{ quickUploading ? '...' : 'Upload' }}
                        </button>
                      </div>
                    </div>
                    <div class="adm-span-2">
                      <label class="form-label">Ringkasan</label>
                      <textarea v-model="post.description" rows="3" class="form-input"></textarea>
                    </div>
                  </div>
                  <div class="mt-3 flex justify-end">
                    <button type="button" class="adm-btn adm-btn-danger-outline adm-btn-xs" @click="removeBlog(index)">
                      Hapus Tulisan
                    </button>
                  </div>
                </div>
              </div>
            </section>
</div>
</template>

<script setup>
import { useAdminConfig } from '../../../composables/admin/useAdminConfig';
import { useAdminMedia } from '../../../composables/admin/useAdminMedia';

const {
  store,
  portfolioCategoryOptions,
  confirmClearSection,
  addPortfolioCategory,
  removePortfolioCategory,
  addPortfolio,
  removePortfolio,
  updateItemTags,
  addBlog,
  removeBlog,
} = useAdminConfig();
const { quickUploading, triggerQuickUpload } = useAdminMedia();
</script>
