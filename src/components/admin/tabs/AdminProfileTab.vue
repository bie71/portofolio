<template>
          <div class="adm-stack-lg">
            <section class="adm-card adm-section">
              <div class="adm-section-head">
                <div>
                  <div class="adm-msg-title-row">
                    <h2 class="adm-section-title">Hero Section</h2>
                    <span class="adm-pill" :class="store.sectionVisibility.hero ? 'adm-pill-emerald' : 'adm-pill-amber'">
                      {{ store.sectionVisibility.hero ? 'Tampil' : 'Tersembunyi (Kosong)' }}
                    </span>
                  </div>
                  <p class="adm-section-sub">Teks sapaan, fokus rekayasa (typewriter), CTA, statistik, dan kartu visual. Kosongkan semua isi untuk menyembunyikan section &amp; menu Beranda.</p>
                </div>
                <button type="button" class="adm-btn adm-btn-danger-outline adm-btn-xs" @click="confirmClearSection('hero', 'Hero')">
                  Kosongkan Section
                </button>
              </div>

              <div class="adm-grid-2">
                <div>
                  <label class="form-label">Badge Atas</label>
                  <input v-model="store.data.hero.badge" type="text" class="form-input" placeholder="⚡ Software Engineer • Backend & Mobile" />
                </div>
                <div>
                  <label class="form-label">Prefix Fokus Rekayasa</label>
                  <input v-model="store.data.hero.rolePrefix" type="text" class="form-input" placeholder="Fokus Rekayasa:" />
                </div>
                <div>
                  <label class="form-label">Sapaan</label>
                  <input v-model="store.data.hero.greeting" type="text" class="form-input" />
                </div>
                <div>
                  <label class="form-label">Nama</label>
                  <input v-model="store.data.hero.name" type="text" class="form-input" />
                </div>
                <div class="adm-span-2">
                  <label class="form-label">Deskripsi</label>
                  <textarea v-model="store.data.hero.description" rows="3" class="form-input"></textarea>
                </div>
                <div>
                  <label class="form-label">Teks CTA Utama</label>
                  <input v-model="store.data.hero.cta.text" type="text" class="form-input" />
                </div>
                <div>
                  <label class="form-label">Link CTA Utama</label>
                  <input v-model="store.data.hero.cta.href" type="text" class="form-input" />
                </div>
                <div>
                  <label class="form-label">Teks CTA Sekunder</label>
                  <input v-model="store.data.hero.secondaryCta.text" type="text" class="form-input" />
                </div>
                <div>
                  <label class="form-label">Link CTA Sekunder</label>
                  <input v-model="store.data.hero.secondaryCta.href" type="text" class="form-input" placeholder="#portfolio" />
                </div>
                <div>
                  <label class="form-label">Teks Tombol GitHub</label>
                  <input v-model="store.data.hero.githubCta.text" type="text" class="form-input" />
                </div>
                <div>
                  <label class="form-label">Link Tombol GitHub</label>
                  <input v-model="store.data.hero.githubCta.href" type="url" class="form-input" />
                </div>
                <div>
                  <label class="form-label">Gambar Hero</label>
                  <div class="adm-inline-row">
                    <input v-model="store.data.hero.heroImage" type="text" class="form-input flex-1" />
                    <button
                      type="button"
                      class="adm-btn adm-btn-accent adm-btn-xs"
                      :disabled="quickUploading"
                      @click="triggerQuickUpload((url) => { store.data.hero.heroImage = url; })"
                    >
                      {{ quickUploading ? '...' : 'Upload' }}
                    </button>
                  </div>
                </div>
                <div>
                  <label class="form-label">Teks Scroll Hint</label>
                  <input v-model="store.data.hero.scrollHint" type="text" class="form-input" placeholder="Gulir ke bawah" />
                </div>
              </div>

              <div class="adm-subsection">
                <div class="adm-section-head" style="margin-bottom:0.75rem">
                  <h3 class="adm-item-title">Teks Fokus Rekayasa (Animasi Ketik)</h3>
                  <button type="button" class="adm-btn adm-btn-accent adm-btn-xs" @click="addTypingRole">
                    + Tambah Teks
                  </button>
                </div>
                <div class="adm-stack">
                  <div v-for="(role, index) in store.data.hero.typingRoles" :key="`trole-${index}`" class="adm-inline-row">
                    <input v-model="store.data.hero.typingRoles[index]" type="text" class="form-input flex-1" placeholder="cth. Golang • Fiber & Gorm" />
                    <button type="button" class="adm-btn adm-btn-danger-outline adm-btn-xs" @click="removeTypingRole(index)">
                      Hapus
                    </button>
                  </div>
                </div>
              </div>

              <div class="adm-subsection">
                <div class="adm-section-head" style="margin-bottom:0.75rem">
                  <h3 class="adm-item-title">Statistik / Metrics (10+, 4+, 100%)</h3>
                  <button type="button" class="adm-btn adm-btn-accent adm-btn-xs" @click="addHeroStat">
                    + Tambah Statistik
                  </button>
                </div>
                <div class="adm-stack">
                  <div v-for="(stat, index) in store.data.hero.stats" :key="`stat-${index}`" class="adm-inline-row">
                    <input v-model="stat.number" type="text" class="form-input" style="max-width:140px" placeholder="10+" />
                    <input v-model="stat.label" type="text" class="form-input flex-1" placeholder="Proyek Produksi" />
                    <button type="button" class="adm-btn adm-btn-danger-outline adm-btn-xs" @click="removeHeroStat(index)">
                      Hapus
                    </button>
                  </div>
                </div>
              </div>

              <div class="adm-subsection">
                <div class="adm-section-head" style="margin-bottom:0.75rem">
                  <h3 class="adm-item-title">Floating Badges Visual</h3>
                  <button type="button" class="adm-btn adm-btn-accent adm-btn-xs" @click="addFloatingBadge">
                    + Tambah Badge
                  </button>
                </div>
                <div class="adm-stack">
                  <div v-for="(badge, index) in store.data.hero.floatingBadges" :key="badge.id || index" class="adm-subcard">
                    <div class="adm-grid-2">
                      <div>
                        <label class="form-label">Judul</label>
                        <input v-model="badge.title" type="text" class="form-input" />
                      </div>
                      <div>
                        <label class="form-label">Sub Judul</label>
                        <input v-model="badge.sub" type="text" class="form-input" />
                      </div>
                      <div>
                        <label class="form-label">Posisi</label>
                        <select v-model="badge.type" class="form-input">
                          <option value="top-left">Kiri Atas (top-left)</option>
                          <option value="bottom-right">Kanan Bawah (bottom-right)</option>
                          <option value="bottom-left">Kiri Bawah (bottom-left)</option>
                        </select>
                      </div>
                      <div>
                        <label class="form-label">Ikon</label>
                        <select v-model="badge.icon" class="form-input">
                          <option value="server">Server</option>
                          <option value="mobile">Mobile</option>
                          <option value="box">Cube / Arch</option>
                        </select>
                      </div>
                    </div>
                    <div class="mt-3 flex justify-end">
                      <button type="button" class="adm-btn adm-btn-danger-outline adm-btn-xs" @click="removeFloatingBadge(index)">
                        Hapus Badge
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section class="adm-card adm-section">
              <div class="adm-section-head">
                <div>
                  <div class="adm-msg-title-row">
                    <h2 class="adm-section-title">Tentang Saya</h2>
                    <span class="adm-pill" :class="store.sectionVisibility.about ? 'adm-pill-emerald' : 'adm-pill-amber'">
                      {{ store.sectionVisibility.about ? 'Tampil' : 'Tersembunyi (Kosong)' }}
                    </span>
                  </div>
                  <p class="adm-section-sub">Narasi filosofi rekayasa, banner kolaborasi, dan 4 kartu fitur Bento. Kosongkan semua untuk menyembunyikan section &amp; menu Tentang.</p>
                </div>
                <button type="button" class="adm-btn adm-btn-danger-outline adm-btn-xs" @click="confirmClearSection('about', 'Tentang Saya')">
                  Kosongkan Section
                </button>
              </div>
              <div class="adm-grid-2">
                <div>
                  <label class="form-label">Tag Section</label>
                  <input v-model="store.data.about.tag" type="text" class="form-input" />
                </div>
                <div>
                  <label class="form-label">Judul Utama</label>
                  <input v-model="store.data.about.heading" type="text" class="form-input" />
                </div>
                <div class="adm-span-2">
                  <label class="form-label">Sub Judul Section</label>
                  <textarea v-model="store.data.about.subtitle" rows="2" class="form-input"></textarea>
                </div>
                <div class="adm-span-2">
                  <label class="form-label">Judul Narasi</label>
                  <input v-model="store.data.about.narrativeHeading" type="text" class="form-input" />
                </div>
              </div>

              <div class="adm-subsection">
                <div class="adm-section-head" style="margin-bottom:0.75rem">
                  <h3 class="adm-item-title">Paragraf Narasi</h3>
                  <button type="button" class="adm-btn adm-btn-accent adm-btn-xs" @click="addAboutParagraph">
                    + Tambah Paragraf
                  </button>
                </div>
                <div class="adm-stack">
                  <div v-for="(para, index) in store.data.about.narrativeParagraphs" :key="`para-${index}`" class="adm-subcard">
                    <textarea v-model="store.data.about.narrativeParagraphs[index]" rows="3" class="form-input"></textarea>
                    <div class="mt-2 flex justify-end">
                      <button type="button" class="adm-btn adm-btn-danger-outline adm-btn-xs" @click="removeAboutParagraph(index)">
                        Hapus Paragraf
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div class="adm-subsection">
                <h3 class="adm-item-title" style="margin-bottom:0.75rem">Banner Kolaborasi</h3>
                <div class="adm-grid-3">
                  <div>
                    <label class="form-label">Ikon / Emoji</label>
                    <input v-model="store.data.about.collaborationIcon" type="text" class="form-input" placeholder="🤝" />
                  </div>
                  <div class="adm-span-2">
                    <label class="form-label">Judul Kolaborasi</label>
                    <input v-model="store.data.about.collaborationTitle" type="text" class="form-input" />
                  </div>
                  <div class="adm-span-3">
                    <label class="form-label">Deskripsi Kolaborasi</label>
                    <textarea v-model="store.data.about.collaborationDesc" rows="2" class="form-input"></textarea>
                  </div>
                </div>
              </div>

              <div class="adm-subsection">
                <div class="adm-section-head" style="margin-bottom:0.75rem">
                  <h3 class="adm-item-title">Kartu Fitur Bento</h3>
                  <button type="button" class="adm-btn adm-btn-accent adm-btn-xs" @click="addBentoFeature">
                    + Tambah Kartu
                  </button>
                </div>
                <div class="adm-stack">
                  <div v-for="(feat, index) in store.data.about.bentoFeatures" :key="feat.id || index" class="adm-subcard">
                    <div class="adm-grid-3">
                      <div class="adm-span-2">
                        <label class="form-label">Judul Kartu</label>
                        <input v-model="feat.title" type="text" class="form-input" />
                      </div>
                      <div>
                        <label class="form-label">Ikon</label>
                        <select v-model="feat.icon" class="form-input">
                          <option value="server">Server / Backend</option>
                          <option value="smartphone">Mobile</option>
                          <option value="database">Database</option>
                          <option value="check">Check / Testing</option>
                          <option value="code">Code</option>
                          <option value="globe">Globe / Web</option>
                        </select>
                      </div>
                      <div class="adm-span-3">
                        <label class="form-label">Deskripsi</label>
                        <textarea v-model="feat.desc" rows="2" class="form-input"></textarea>
                      </div>
                      <div class="adm-span-2">
                        <label class="form-label">Tags (pisahkan dengan koma)</label>
                        <input
                          :value="(feat.tags || []).join(', ')"
                          type="text"
                          class="form-input"
                          placeholder="Go Fiber, Spring Boot 3, Clean Arch"
                          @input="updateBentoTags(feat, $event.target.value)"
                        />
                      </div>
                      <div>
                        <label class="form-label">Warna Ikon</label>
                        <input v-model="feat.color" type="color" class="form-input h-11" />
                      </div>
                    </div>
                    <div class="mt-3 flex justify-end">
                      <button type="button" class="adm-btn adm-btn-danger-outline adm-btn-xs" @click="removeBentoFeature(index)">
                        Hapus Kartu
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section class="adm-card adm-section">
              <div class="adm-section-head">
                <div>
                  <h2 class="adm-section-title">Sosial Media</h2>
                  <p class="adm-section-sub">Tautan profil yang tampil di header mobile dan bagian kontak.</p>
                </div>
                <button type="button" class="adm-btn adm-btn-accent adm-btn-xs" @click="addSocial">
                  + Tambah Sosial
                </button>
              </div>
              <div class="adm-stack">
                <div v-for="(social, index) in store.data.socials" :key="social.id || index" class="adm-subcard">
                  <div class="adm-grid-3">
                    <div>
                      <label class="form-label">Label</label>
                      <input v-model="social.label" type="text" class="form-input" />
                    </div>
                    <div>
                      <label class="form-label">URL</label>
                      <input v-model="social.url" type="url" class="form-input" />
                    </div>
                    <div>
                      <label class="form-label">Ikon</label>
                      <select v-model="social.icon" class="form-input">
                        <option v-for="option in iconOptions" :key="option" :value="option">{{ option }}</option>
                      </select>
                    </div>
                  </div>
                  <div class="mt-3 flex justify-end">
                    <button type="button" class="adm-btn adm-btn-danger-outline adm-btn-xs" @click="removeSocial(index)">
                      Hapus Sosial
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
  iconOptions,
  confirmClearSection,
  addTypingRole,
  removeTypingRole,
  addHeroStat,
  removeHeroStat,
  addFloatingBadge,
  removeFloatingBadge,
  addAboutParagraph,
  removeAboutParagraph,
  addBentoFeature,
  removeBentoFeature,
  updateBentoTags,
  addSocial,
  removeSocial,
} = useAdminConfig();
const { quickUploading, triggerQuickUpload } = useAdminMedia();
</script>
