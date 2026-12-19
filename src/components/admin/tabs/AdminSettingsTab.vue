<template>
          <div class="adm-stack-lg">
            <section class="adm-card adm-section">
              <div class="adm-section-head">
                <div>
                  <div class="adm-msg-title-row">
                    <h2 class="adm-section-title">Kontak &amp; Kolaborasi</h2>
                    <span class="adm-pill" :class="store.sectionVisibility.contact ? 'adm-pill-emerald' : 'adm-pill-amber'">
                      {{ store.sectionVisibility.contact ? 'Tampil' : 'Tersembunyi (Kosong)' }}
                    </span>
                  </div>
                  <p class="adm-section-sub">Teks section kontak, saluran langsung, dan field formulir. Kosongkan semua untuk menyembunyikan section &amp; menu Kontak.</p>
                </div>
                <button type="button" class="adm-btn adm-btn-danger-outline adm-btn-xs" @click="confirmClearSection('contact', 'Kontak & Kolaborasi')">
                  Kosongkan Section
                </button>
              </div>
              <div class="adm-grid-2">
                <div>
                  <label class="form-label">Tag Section</label>
                  <input v-model="store.data.contact.tag" type="text" class="form-input" />
                </div>
                <div>
                  <label class="form-label">Judul Section</label>
                  <input v-model="store.data.contact.title" type="text" class="form-input" />
                </div>
                <div class="adm-span-2">
                  <label class="form-label">Sub Judul Section</label>
                  <textarea v-model="store.data.contact.subtitle" rows="2" class="form-input"></textarea>
                </div>
                <div>
                  <label class="form-label">Judul Kartu Info</label>
                  <input v-model="store.data.contact.infoTitle" type="text" class="form-input" placeholder="Saluran Langsung" />
                </div>
                <div>
                  <label class="form-label">Email Resmi</label>
                  <input v-model="store.data.contact.email" type="email" class="form-input" />
                </div>
                <div class="adm-span-2">
                  <label class="form-label">Deskripsi Kartu Info</label>
                  <textarea v-model="store.data.contact.infoDesc" rows="2" class="form-input"></textarea>
                </div>
                <div>
                  <label class="form-label">Lokasi Domisili</label>
                  <input v-model="store.data.contact.location" type="text" class="form-input" />
                </div>
                <div>
                  <label class="form-label">Status Ketersediaan</label>
                  <input v-model="store.data.contact.availability" type="text" class="form-input" />
                </div>
                <div>
                  <label class="form-label">Judul Form</label>
                  <input v-model="store.data.contact.formTitle" type="text" class="form-input" placeholder="Kirim Pesan" />
                </div>
                <div>
                  <label class="form-label">Teks Tombol Kirim</label>
                  <input v-model="store.data.contact.submitText" type="text" class="form-input" placeholder="Kirim Pesan Sekarang" />
                </div>
                <div class="adm-span-2">
                  <label class="form-label">Sub Judul Form</label>
                  <textarea v-model="store.data.contact.description" rows="2" class="form-input"></textarea>
                </div>
                <div class="adm-span-2">
                  <label class="form-label">Google Script URL (Async Backup)</label>
                  <input v-model="store.data.contact.scriptUrl" type="url" class="form-input" />
                </div>
              </div>

              <div class="adm-subsection">
                <div class="adm-section-head" style="margin-bottom:0.75rem">
                  <h3 class="adm-item-title">Field Formulir</h3>
                  <button type="button" class="adm-btn adm-btn-accent adm-btn-xs" @click="addField">
                    + Tambah Field
                  </button>
                </div>
                <div class="adm-stack">
                  <div v-for="(field, index) in store.data.contact.fields" :key="field.id || index" class="adm-subcard">
                    <div class="adm-grid-3">
                      <div>
                        <label class="form-label">Label</label>
                        <input v-model="field.label" type="text" class="form-input" />
                      </div>
                      <div>
                        <label class="form-label">Nama Field</label>
                        <input v-model="field.name" type="text" class="form-input" />
                      </div>
                      <div>
                        <label class="form-label">Tipe</label>
                        <select v-model="field.type" class="form-input">
                          <option value="text">text</option>
                          <option value="email">email</option>
                          <option value="tel">tel</option>
                          <option value="textarea">textarea</option>
                        </select>
                      </div>
                      <div>
                        <label class="form-label">Placeholder</label>
                        <input v-model="field.placeholder" type="text" class="form-input" />
                      </div>
                      <div>
                        <label class="form-label">ID</label>
                        <input v-model="field.id" type="text" class="form-input" />
                      </div>
                      <div class="flex items-end pb-2">
                        <label class="adm-checkbox-label">
                          <input v-model="field.required" type="checkbox" class="h-4 w-4" />
                          <span>Wajib diisi</span>
                        </label>
                      </div>
                    </div>
                    <div class="mt-3 flex justify-end">
                      <button type="button" class="adm-btn adm-btn-danger-outline adm-btn-xs" @click="removeField(index)">
                        Hapus Field
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section class="adm-card adm-section">
              <div class="adm-section-head">
                <div>
                  <h2 class="adm-section-title">Header, Brand &amp; Menu Navigasi</h2>
                  <p class="adm-section-sub">
                    Atur logo brand, badge status, dan daftar menu di Header &amp; Footer. Menu yang mengarah ke section (<code>#hero</code>, <code>#about</code>, <code>#skills</code>, <code>#portfolio</code>, <code>#blog</code>, <code>#contact</code>) otomatis hilang jika isi section-nya kosong.
                  </p>
                </div>
                <button type="button" class="adm-btn adm-btn-accent adm-btn-xs" @click="addNavLink">
                  + Tambah Menu
                </button>
              </div>
              <div class="adm-grid-3" style="margin-bottom:1.25rem">
                <div>
                  <label class="form-label">Nama Brand</label>
                  <input v-model="store.data.brand.name" type="text" class="form-input" placeholder="Bie77" />
                </div>
                <div>
                  <label class="form-label">Sub Brand (setelah titik)</label>
                  <input v-model="store.data.brand.sub" type="text" class="form-input" placeholder="dev" />
                </div>
                <div>
                  <label class="form-label">Status Badge Header</label>
                  <input v-model="store.data.brand.status" type="text" class="form-input" placeholder="Open for Work" />
                </div>
                <div>
                  <label class="form-label">Favicon URL (Opsional)</label>
                  <div class="adm-inline-row">
                    <input v-model="store.data.brand.favicon" type="text" class="form-input flex-1" placeholder="Kosongkan untuk favicon bawaan" />
                    <button
                      type="button"
                      class="adm-btn adm-btn-accent adm-btn-xs"
                      :disabled="quickUploading"
                      @click="triggerQuickUpload((url) => { store.data.brand.favicon = url; })"
                    >
                      {{ quickUploading ? '...' : 'Upload' }}
                    </button>
                  </div>
                </div>
                <div>
                  <label class="form-label">Favicon Playground URL (Opsional)</label>
                  <div class="adm-inline-row">
                    <input
                      v-model="store.data.brand.playgroundFavicon"
                      type="text"
                      class="form-input flex-1"
                      placeholder="Kosongkan untuk favicon default Playground"
                    />
                    <button
                      type="button"
                      class="adm-btn adm-btn-accent adm-btn-xs"
                      :disabled="quickUploading"
                      @click="triggerQuickUpload((url) => { store.data.brand.playgroundFavicon = url; })"
                    >
                      {{ quickUploading ? '...' : 'Upload' }}
                    </button>
                  </div>
                </div>
              </div>

              <div class="adm-stack">
                <div v-for="(nav, idx) in store.data.navLinks" :key="nav.id || idx" class="adm-subcard">
                  <div class="adm-msg-top" style="margin-bottom:0.75rem">
                    <div class="adm-msg-title-row">
                      <span class="adm-pill adm-pill-cyan">#{{ idx + 1 }}</span>
                      <span class="adm-item-title">{{ nav.label || 'Menu' }}</span>
                      <span v-if="nav.children && nav.children.length > 0" class="adm-pill adm-pill-emerald">
                        Grup Dropdown ({{ nav.children.length }})
                      </span>
                    </div>
                    <div class="adm-inline-actions">
                      <button
                        type="button"
                        class="adm-btn adm-btn-ghost adm-btn-xs"
                        :disabled="idx === 0"
                        @click="moveNavLink(idx, -1)"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        class="adm-btn adm-btn-ghost adm-btn-xs"
                        :disabled="idx === store.data.navLinks.length - 1"
                        @click="moveNavLink(idx, 1)"
                      >
                        ↓
                      </button>
                      <button type="button" class="adm-btn adm-btn-accent adm-btn-xs" @click="addNavChild(idx)">
                        + Sub-menu
                      </button>
                      <button type="button" class="adm-btn adm-btn-danger-outline adm-btn-xs" @click="removeNavLink(idx)">
                        Hapus Menu
                      </button>
                    </div>
                  </div>

                  <div class="adm-grid-3">
                    <div>
                      <label class="form-label">Label Menu</label>
                      <input v-model="nav.label" type="text" class="form-input" placeholder="cth. Beranda / Idebox" />
                    </div>
                    <div>
                      <label class="form-label">Anchor / URL (href)</label>
                      <input v-model="nav.href" type="text" class="form-input" placeholder="#hero / /playground / https://..." />
                    </div>
                    <div>
                      <label class="form-label">Route Internal (to)</label>
                      <input v-model="nav.to" type="text" class="form-input" placeholder="/tools / /news / /docs" />
                    </div>
                  </div>

                  <div v-if="nav.children && nav.children.length > 0" class="adm-pg-drawer">
                    <p class="form-label" style="margin-bottom:0.5rem">Sub-menu Dropdown (tampil saat klik/hover {{ nav.label || 'Grup' }}):</p>
                    <div class="adm-stack">
                      <div v-for="(child, cIdx) in nav.children" :key="child.id || cIdx" class="adm-grid-3" style="align-items:end">
                        <div>
                          <label class="form-label">Label Sub-menu</label>
                          <input v-model="child.label" type="text" class="form-input" placeholder="cth. Playground" />
                        </div>
                        <div>
                          <label class="form-label">Anchor / URL (href)</label>
                          <input v-model="child.href" type="text" class="form-input" placeholder="/playground / https://..." />
                        </div>
                        <div class="adm-inline-row">
                          <div class="flex-1">
                            <label class="form-label">Route Internal (to)</label>
                            <input v-model="child.to" type="text" class="form-input" placeholder="/tools / /news / /docs" />
                          </div>
                          <button type="button" class="adm-btn adm-btn-danger-outline adm-btn-xs" @click="removeNavChild(idx, cIdx)">
                            Hapus
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section class="adm-card adm-section">
              <div class="adm-section-head">
                <div>
                  <div class="adm-msg-title-row">
                    <h2 class="adm-section-title">Footer</h2>
                    <span class="adm-pill" :class="store.hasFooterContent ? 'adm-pill-emerald' : 'adm-pill-amber'">
                      {{ store.hasFooterContent ? 'Tampil' : 'Tersembunyi (Kosong)' }}
                    </span>
                  </div>
                  <p class="adm-section-sub">Brand footer, tagline, hak cipta, lokasi, dan tombol kembali ke atas.</p>
                </div>
                <button type="button" class="adm-btn adm-btn-danger-outline adm-btn-xs" @click="confirmClearSection('footer', 'Footer')">
                  Kosongkan Footer
                </button>
              </div>
              <div class="adm-grid-3">
                <div>
                  <label class="form-label">Brand Footer</label>
                  <input v-model="store.data.footer.brand" type="text" class="form-input" placeholder="Bie77.dev" />
                </div>
                <div>
                  <label class="form-label">Lokasi</label>
                  <input v-model="store.data.footer.location" type="text" class="form-input" placeholder="Serang - Banten" />
                </div>
                <div>
                  <label class="form-label">Teks Tombol Ke Atas</label>
                  <input v-model="store.data.footer.backToTopLabel" type="text" class="form-input" placeholder="Ke Atas" />
                </div>
                <div class="adm-span-3">
                  <label class="form-label">Tagline Footer</label>
                  <textarea v-model="store.data.footer.tagline" rows="2" class="form-input"></textarea>
                </div>
                <div class="adm-span-3">
                  <label class="form-label">Teks Copyright</label>
                  <input v-model="store.data.footer.copyright" type="text" class="form-input" />
                </div>
                <div>
                  <label class="form-label">Email Fallback</label>
                  <input v-model="store.data.footer.email" type="email" class="form-input" />
                </div>
                <div class="adm-span-2">
                  <label class="form-label">Link Map (Opsional)</label>
                  <input v-model="store.data.footer.mapUrl" type="text" class="form-input" />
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
  confirmClearSection,
  addNavLink,
  removeNavLink,
  moveNavLink,
  addNavChild,
  removeNavChild,
  addField,
  removeField,
} = useAdminConfig();
const { quickUploading, triggerQuickUpload } = useAdminMedia();
</script>
