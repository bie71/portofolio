<template>
          <div class="adm-stack-lg">
            <section class="adm-card adm-section">
              <div class="adm-section-head">
                <div>
                  <h2 class="adm-section-title">Buat User Baru</h2>
                  <p class="adm-section-sub">
                    Buat akun non-admin (misal untuk tim Mockoon UI) dengan kontrol izin granular seperti izin hapus API mock.
                  </p>
                </div>
              </div>

              <form class="adm-stack" @submit.prevent="createNewUser">
                <div class="adm-grid-3">
                  <div>
                    <label class="form-label">Username</label>
                    <input
                      v-model="newUser.username"
                      type="text"
                      required
                      minlength="3"
                      maxlength="32"
                      placeholder="cth. qa-mock"
                      class="form-input"
                    />
                  </div>
                  <div>
                    <label class="form-label">Password</label>
                    <div class="pw-field">
                      <input
                        v-model="newUser.password"
                        :type="showNewPassword ? 'text' : 'password'"
                        required
                        minlength="6"
                        placeholder="Minimal 6 karakter"
                        class="form-input pw-input"
                      />
                      <button
                        type="button"
                        class="pw-eye"
                        :aria-label="showNewPassword ? 'Sembunyikan password' : 'Tampilkan password'"
                        :title="showNewPassword ? 'Sembunyikan password' : 'Tampilkan password'"
                        :aria-pressed="showNewPassword"
                        @click="showNewPassword = !showNewPassword"
                      >
                        <svg v-if="!showNewPassword" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                        <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                          <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                          <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c6.5 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                          <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3.5 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                          <line x1="2" x2="22" y1="2" y2="22" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  <div>
                    <label class="form-label">Role</label>
                    <select v-model="newUser.role" class="form-input">
                      <option value="mock_user">Mock User (Non-Admin)</option>
                      <option value="admin">Admin (Akses Penuh)</option>
                    </select>
                  </div>
                </div>

                <div v-if="newUser.role === 'mock_user'" class="adm-subcard">
                  <p class="form-label" style="margin-bottom:0.65rem">Izin Akses Mockoon UI</p>
                  <div class="adm-perm-grid">
                    <label v-for="perm in MOCK_PERMISSIONS" :key="perm.key" class="adm-checkbox-label">
                      <input v-model="newUser.permissions[perm.key]" type="checkbox" class="h-4 w-4" />
                      <span>
                        <strong>{{ perm.label }}</strong>
                        <small class="adm-perm-desc">{{ perm.desc }}</small>
                      </span>
                    </label>
                  </div>
                </div>

                <div v-if="userFormError" class="adm-alert-error">
                  {{ userFormError }}
                </div>

                <div class="flex justify-end">
                  <button type="submit" :disabled="userCreating" class="adm-btn adm-btn-primary">
                    {{ userCreating ? 'Membuat User...' : '+ Buat User' }}
                  </button>
                </div>
              </form>
            </section>

            <section class="adm-card adm-section">
              <div class="adm-section-head">
                <div>
                  <h2 class="adm-section-title">Daftar User</h2>
                  <p class="adm-section-sub">Kelola role, izin Mockoon, reset password, atau hapus akun.</p>
                </div>
                <button
                  type="button"
                  :disabled="usersLoading"
                  class="adm-btn adm-btn-accent"
                  @click="fetchUsers"
                >
                  {{ usersLoading ? 'Memuat...' : 'Muat Ulang' }}
                </button>
              </div>

              <div v-if="!usersLoading && usersList.length === 0" class="adm-empty">
                Belum ada user terdaftar.
              </div>

              <div v-else class="adm-stack">
                <article v-for="u in usersList" :key="u.id" class="adm-subcard">
                  <div class="adm-msg-top">
                    <div>
                      <div class="adm-msg-title-row">
                        <h3 class="adm-item-title">@{{ u.username }}</h3>
                        <span
                          class="adm-pill"
                          :class="u.role === 'admin' ? 'adm-pill-emerald' : 'adm-pill-cyan'"
                        >
                          {{ u.role === 'admin' ? 'Admin' : 'Mock User' }}
                        </span>
                        <span v-if="u.username === adminUsername" class="adm-pill adm-pill-amber">
                          Akun Anda
                        </span>
                      </div>
                      <div class="adm-meta-row">
                        <span>Dibuat: {{ formatDate(u.created_at) }}</span>
                      </div>
                    </div>

                    <div class="adm-inline-actions">
                      <button
                        v-if="u.role !== 'admin'"
                        type="button"
                        class="adm-btn adm-btn-accent adm-btn-xs"
                        @click="saveUserPermissions(u)"
                      >
                        Simpan Izin
                      </button>
                      <button
                        v-if="u.username !== adminUsername"
                        type="button"
                        class="adm-btn adm-btn-danger-outline adm-btn-xs"
                        @click="deleteUserItem(u)"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>

                  <div v-if="u.role === 'mock_user'" class="mt-3 pt-3" style="border-top:1px solid var(--border-subtle)">
                    <div class="adm-perm-grid">
                      <label v-for="perm in MOCK_PERMISSIONS" :key="`${u.id}-${perm.key}`" class="adm-checkbox-label">
                        <input v-model="u.permissions[perm.key]" type="checkbox" class="h-4 w-4" />
                        <span>{{ perm.label }}</span>
                      </label>
                    </div>
                  </div>
                </article>

                <div v-if="usersHasMore" style="display:flex;justify-content:center;margin-top:1rem">
                  <button
                    type="button"
                    class="adm-btn adm-btn-ghost adm-btn-xs"
                    :disabled="usersLoadingMore"
                    @click="loadMoreUsers"
                  >
                    {{ usersLoadingMore ? 'Memuat...' : 'Muat Lebih Banyak User' }}
                  </button>
                </div>
              </div>
            </section>
</div>
</template>

<script setup>
import { ref } from 'vue';
import { useAdminUsers } from '../../../composables/admin/useAdminUsers';
import { formatDate } from '../../../composables/admin/adminFormat';

const showNewPassword = ref(false);

const {
  MOCK_PERMISSIONS,
  usersList,
  usersLoading,
  usersLoadingMore,
  usersHasMore,
  userCreating,
  userFormError,
  newUser,
  adminUsername,
  fetchUsers,
  loadMoreUsers,
  createNewUser,
  saveUserPermissions,
  deleteUserItem,
} = useAdminUsers();
</script>
