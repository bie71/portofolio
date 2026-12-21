<template>
    <div class="relative z-10 flex min-h-screen items-center justify-center px-4 py-12">
      <div class="adm-card w-full max-w-md p-8">
        <div class="mb-6 flex items-center justify-between">
          <RouterLink to="/" class="adm-brand">
            Bie77<span class="adm-dot">.</span><span class="adm-brand-sub">dev</span>
          </RouterLink>
          <button
            type="button"
            class="theme-toggle-btn"
            style="margin-right:0"
            :aria-label="themeStore.theme === 'dark' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'"
            title="Ganti Tema"
            @click="themeStore.toggleTheme"
          >
            <svg class="sun-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2" /><path d="M12 20v2" />
              <path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" />
              <path d="M2 12h2" /><path d="M20 12h2" />
              <path d="m6.34 17.66-1.41 1.41" /><path d="m19.07 4.93-1.41 1.41" />
            </svg>
            <svg class="moon-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
            </svg>
          </button>
        </div>

        <div class="mb-6">
          <h1 class="adm-title text-2xl font-bold">Login</h1>
          <p class="adm-muted mt-1 text-sm">
            Masukkan kredensial untuk melanjutkan.
          </p>
        </div>

        <form class="space-y-4" @submit.prevent="handleLogin">
          <div>
            <label for="admin-username" class="form-label">Username</label>
            <input
              id="admin-username"
              v-model="loginForm.username"
              type="text"
              autocomplete="username"
              required
              placeholder="Username"
              class="form-input"
            />
          </div>

          <div>
            <label for="admin-password" class="form-label">Password</label>
            <div class="pw-field">
              <input
                id="admin-password"
                v-model="loginForm.password"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="current-password"
                required
                placeholder="••••••••••••"
                class="form-input pw-input"
              />
              <button
                type="button"
                class="pw-eye"
                :aria-label="showPassword ? 'Sembunyikan password' : 'Tampilkan password'"
                :title="showPassword ? 'Sembunyikan password' : 'Tampilkan password'"
                :aria-pressed="showPassword"
                @click="showPassword = !showPassword"
              >
                <svg v-if="!showPassword" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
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

          <div v-if="loginError" class="adm-alert-error">
            {{ loginError }}
          </div>

          <button
            type="submit"
            :disabled="loginLoading"
            class="btn btn-primary btn-block justify-center"
          >
            {{ loginLoading ? 'Memverifikasi...' : 'Masuk' }}
          </button>
        </form>

        <div class="mt-6 text-center">
          <RouterLink to="/" class="adm-back-link text-sm">
            ← Kembali ke Beranda
          </RouterLink>
        </div>
      </div>
    </div>
</template>

<script setup>
import { ref } from 'vue';
import { RouterLink } from 'vue-router';
import { useThemeStore } from '../../stores/theme';
import { useAdminAuth } from '../../composables/admin/useAdminAuth';

const themeStore = useThemeStore();
const { loginForm, loginError, loginLoading, handleLogin } = useAdminAuth();
const showPassword = ref(false);
</script>
