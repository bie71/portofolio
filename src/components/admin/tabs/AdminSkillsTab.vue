<template>
          <div class="adm-stack-lg">
            <section class="adm-card adm-section">
              <div class="adm-section-head">
                <div>
                  <div class="adm-msg-title-row">
                    <h2 class="adm-section-title">Keahlian Teknis</h2>
                    <span class="adm-pill" :class="store.sectionVisibility.skills ? 'adm-pill-emerald' : 'adm-pill-amber'">
                      {{ store.sectionVisibility.skills ? 'Tampil' : 'Tersembunyi (Kosong)' }}
                    </span>
                  </div>
                  <p class="adm-section-sub">Kelola kategori keahlian dan daftar teknologi. Jika semua kategori dihapus, section &amp; menu Keahlian ikut hilang.</p>
                </div>
                <div class="adm-inline-actions">
                  <button type="button" class="adm-btn adm-btn-accent adm-btn-xs" @click="addSkillCategory">
                    + Tambah Kategori
                  </button>
                  <button type="button" class="adm-btn adm-btn-danger-outline adm-btn-xs" @click="confirmClearSection('skills', 'Keahlian Teknis')">
                    Kosongkan Section
                  </button>
                </div>
              </div>

              <div class="adm-grid-2" style="margin-bottom:1.25rem">
                <div>
                  <label class="form-label">Tag Section</label>
                  <input v-model="store.data.skills.tag" type="text" class="form-input" />
                </div>
                <div>
                  <label class="form-label">Judul Section</label>
                  <input v-model="store.data.skills.title" type="text" class="form-input" />
                </div>
                <div class="adm-span-2">
                  <label class="form-label">Sub Judul Section</label>
                  <textarea v-model="store.data.skills.subtitle" rows="2" class="form-input"></textarea>
                </div>
              </div>

              <div v-if="!store.data.skills.categories.length" class="adm-empty">
                Belum ada kategori keahlian. Section Keahlian &amp; menu navigasinya akan disembunyikan.
              </div>

              <div v-else class="adm-stack">
                <div v-for="(cat, cIdx) in store.data.skills.categories" :key="cat.id || cIdx" class="adm-subcard">
                  <div class="adm-grid-3" style="margin-bottom:0.85rem">
                    <div class="adm-span-2">
                      <label class="form-label">Nama Kategori</label>
                      <input v-model="cat.title" type="text" class="form-input" />
                    </div>
                    <div>
                      <label class="form-label">Ikon Kategori</label>
                      <select v-model="cat.icon" class="form-input">
                        <option value="code">Code</option>
                        <option value="mobile">Mobile</option>
                        <option value="database">Database</option>
                        <option value="globe">Globe / Web</option>
                        <option value="server">Server</option>
                      </select>
                    </div>
                  </div>

                  <div class="adm-section-head" style="margin-bottom:0.5rem">
                    <span class="form-label" style="margin-bottom:0">Daftar Teknologi / Skill</span>
                    <div class="adm-inline-actions">
                      <button type="button" class="adm-btn adm-btn-accent adm-btn-xs" @click="addSkillItem(cat)">
                        + Tambah Skill
                      </button>
                      <button type="button" class="adm-btn adm-btn-danger-outline adm-btn-xs" @click="removeSkillCategory(cIdx)">
                        Hapus Kategori
                      </button>
                    </div>
                  </div>

                  <div class="adm-stack">
                    <div v-for="(sk, sIdx) in cat.skills" :key="`${cIdx}-sk-${sIdx}`" class="adm-inline-row">
                      <input v-model="sk.name" type="text" class="form-input flex-1" placeholder="Nama (cth. Golang)" />
                      <input v-model="sk.badge" type="text" class="form-input flex-1" placeholder="Badge (cth. Fiber • Gorm)" />
                      <button type="button" class="adm-btn adm-btn-danger-outline adm-btn-xs" @click="removeSkillItem(cat, sIdx)">
                        Hapus
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>
</div>
</template>

<script setup>
import { useAdminConfig } from '../../../composables/admin/useAdminConfig';

const {
  store,
  confirmClearSection,
  addSkillCategory,
  removeSkillCategory,
  addSkillItem,
  removeSkillItem,
} = useAdminConfig();
</script>
