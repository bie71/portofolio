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
                    <input
                      v-model="newUser.password"
                      type="password"
                      required
                      minlength="6"
                      placeholder="Minimal 6 karakter"
                      class="form-input"
                    />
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
import { useAdminUsers } from '../../../composables/admin/useAdminUsers';
import { formatDate } from '../../../composables/admin/adminFormat';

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
