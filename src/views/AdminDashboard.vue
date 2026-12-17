<template>
  <div class="admin-wrapper relative min-h-screen selection:bg-cyan-500 selection:text-white">
    <AmbientBackground />

    <!-- Checking Session -->
    <div v-if="authChecking" class="relative z-10 flex min-h-screen items-center justify-center px-4">
      <div class="adm-card px-8 py-6 text-center">
        <p class="adm-muted text-sm">Memeriksa sesi login...</p>
      </div>
    </div>

    <!-- Login Gate -->
    <div v-else-if="!isAuthenticated" class="relative z-10 flex min-h-screen items-center justify-center px-4 py-12">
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
            <input
              id="admin-password"
              v-model="loginForm.password"
              type="password"
              autocomplete="current-password"
              required
              placeholder="••••••••••••"
              class="form-input"
            />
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

    <!-- Authenticated Dashboard -->
    <template v-else>
      <div class="relative z-10 min-h-screen pb-16">
        <!-- Sticky Top Bar -->
        <header class="adm-header">
          <div class="container adm-header-inner">
            <div class="adm-header-left">
              <RouterLink to="/" class="adm-brand">
                Bie77<span class="adm-dot">.</span><span class="adm-brand-sub">dev</span>
              </RouterLink>
              <span class="adm-divider" aria-hidden="true">/</span>
              <span class="adm-page-label">Dashboard</span>
              <span class="adm-user-pill">
                <span class="adm-online-dot" aria-hidden="true"></span>
                @{{ adminUsername }}
              </span>
            </div>

            <div class="adm-header-actions">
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

              <RouterLink to="/" class="adm-btn adm-btn-ghost">
                Lihat Situs
              </RouterLink>

              <button
                type="button"
                :disabled="savingConfig"
                class="adm-btn adm-btn-primary"
                @click="saveSiteConfig"
              >
                {{ savingConfig ? 'Menyimpan...' : 'Simpan Perubahan' }}
              </button>

              <button
                type="button"
                :disabled="savingConfig"
                class="adm-btn adm-btn-danger-outline"
                @click="resetSite"
              >
                Reset Default
              </button>

              <button type="button" class="adm-btn adm-btn-solid" @click="handleLogout">
                Logout
              </button>
            </div>
          </div>
        </header>

        <main class="container adm-main">
          <!-- KPI Summary Strip -->
          <div class="adm-stats-grid">
            <button
              type="button"
              class="adm-stat-card"
              :class="{ active: activeTab === 'inbox' }"
              @click="activeTab = 'inbox'"
            >
              <span class="adm-stat-label">Pesan Masuk</span>
              <span class="adm-stat-value">{{ contactMessages.length }}</span>
              <span class="adm-stat-hint">Inbox formulir kontak</span>
            </button>

            <button
              type="button"
              class="adm-stat-card"
              :class="{ active: activeTab === 'logs' }"
              @click="activeTab = 'logs'"
            >
              <span class="adm-stat-label">Activity Logs</span>
              <span class="adm-stat-value">{{ activityLogs.length }}</span>
              <span class="adm-stat-hint">Audit login &amp; keamanan</span>
            </button>

            <button
              type="button"
              class="adm-stat-card"
              :class="{ active: activeTab === 'users' }"
              @click="activeTab = 'users'"
            >
              <span class="adm-stat-label">Users &amp; Akses</span>
              <span class="adm-stat-value">{{ usersList.length }}</span>
              <span class="adm-stat-hint">Kelola akun &amp; izin mock</span>
            </button>

            <button
              type="button"
              class="adm-stat-card"
              :class="{ active: activeTab === 'portfolio' }"
              @click="activeTab = 'portfolio'"
            >
              <span class="adm-stat-label">Proyek &amp; Blog</span>
              <span class="adm-stat-value">{{ store.data.portfolio.items.length }}</span>
              <span class="adm-stat-hint">{{ store.data.blog.items.length }} tulisan blog</span>
            </button>
          </div>

          <!-- Clean Tab Navigation -->
          <nav class="adm-tabs" role="tablist" aria-label="Menu Dashboard">
            <button
              v-for="tab in tabs"
              :key="tab.id"
              type="button"
              role="tab"
              class="adm-tab-btn"
              :class="{ active: activeTab === tab.id }"
              :aria-selected="activeTab === tab.id"
              @click="activeTab = tab.id"
            >
              <span>{{ tab.label }}</span>
              <span v-if="tab.count !== null" class="adm-tab-badge">{{ tab.count }}</span>
            </button>
          </nav>

          <!-- TAB 1: Pesan Masuk -->
          <section v-if="activeTab === 'inbox'" class="adm-card adm-section">
            <div class="adm-section-head">
              <div>
                <h2 class="adm-section-title">Pesan Masuk</h2>
                <p class="adm-section-sub">
                  Daftar pesan dari formulir kontak beserta status notifikasi Telegram.
                </p>
              </div>
              <button
                type="button"
                :disabled="messagesLoading"
                class="adm-btn adm-btn-accent"
                @click="fetchContactMessages"
              >
                {{ messagesLoading ? 'Memuat...' : 'Muat Ulang' }}
              </button>
            </div>

            <div v-if="messagesError" class="adm-alert-error mb-4">
              {{ messagesError }}
            </div>

            <div v-if="!messagesLoading && contactMessages.length === 0" class="adm-empty">
              Belum ada pesan kontak yang masuk.
            </div>

            <div v-else class="adm-stack">
              <article v-for="msg in contactMessages" :key="msg.id" class="adm-subcard">
                <div class="adm-msg-top">
                  <div>
                    <div class="adm-msg-title-row">
                      <h3 class="adm-item-title">{{ msg.nama }}</h3>
                      <span
                        class="adm-pill"
                        :class="msg.telegram_sent ? 'adm-pill-emerald' : 'adm-pill-amber'"
                      >
                        {{ msg.telegram_sent ? 'Telegram Terkirim' : 'Telegram Pending' }}
                      </span>
                    </div>
                    <div class="adm-meta-row">
                      <a :href="`mailto:${msg.email}`" class="adm-link">{{ msg.email }}</a>
                      <span>•</span>
                      <span>{{ msg.telepon }}</span>
                      <span>•</span>
                      <span class="adm-mono">IP: {{ msg.remote_ip }}</span>
                      <span>•</span>
                      <span>{{ formatDate(msg.created_at) }}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    class="adm-btn adm-btn-danger-outline adm-btn-xs"
                    @click="deleteMessage(msg.id)"
                  >
                    Hapus
                  </button>
                </div>
                <p class="adm-msg-body">{{ msg.pesan }}</p>
              </article>
            </div>
          </section>

          <!-- TAB 2: Activity & Security Logs -->
          <section v-else-if="activeTab === 'logs'" class="adm-card adm-section">
            <div class="adm-section-head">
              <div>
                <h2 class="adm-section-title">Activity &amp; Security Logs</h2>
                <p class="adm-section-sub">
                  Riwayat login, pesan kontak, anti-spam, &amp; burn secret (maks 500 log terbaru).
                </p>
              </div>
              <div class="adm-inline-actions">
                <select
                  v-model="logFilter"
                  class="form-input adm-select-compact"
                  @change="fetchActivityLogs"
                >
                  <option value="">Semua Event</option>
                  <option value="auth.">Auth (Login/Logout)</option>
                  <option value="contact.">Contact &amp; Anti-Spam</option>
                  <option value="secret.">Burn Secret</option>
                  <option value="media.">Media Drive</option>
                </select>
                <button
                  type="button"
                  :disabled="logsLoading"
                  class="adm-btn adm-btn-accent"
                  @click="fetchActivityLogs"
                >
                  {{ logsLoading ? 'Memuat...' : 'Muat Ulang' }}
                </button>
                <button
                  type="button"
                  :disabled="logsLoading || activityLogs.length === 0"
                  class="adm-btn adm-btn-danger-outline"
                  @click="clearActivityLogs"
                >
                  Bersihkan Log
                </button>
              </div>
            </div>

            <div v-if="logsError" class="adm-alert-error mb-4">
              {{ logsError }}
            </div>

            <div v-if="!logsLoading && activityLogs.length === 0" class="adm-empty">
              Belum ada activity log yang tercatat.
            </div>

            <div v-else class="adm-log-list">
              <div v-for="log in activityLogs" :key="log.id" class="adm-log-row">
                <div class="adm-log-left">
                  <span class="adm-pill adm-mono" :class="logBadgeClass(log.event_type)">
                    {{ log.event_type }}
                  </span>
                  <span class="adm-log-detail">{{ log.detail }}</span>
                </div>
                <div class="adm-log-right adm-mono">
                  <span>by {{ log.actor }}</span>
                  <span v-if="log.remote_ip && log.remote_ip !== '-'">IP: {{ log.remote_ip }}</span>
                  <span>{{ formatDate(log.created_at) }}</span>
                </div>
              </div>
            </div>
          </section>

          <!-- TAB 3: Users & Permissions -->
          <div v-else-if="activeTab === 'users'" class="adm-stack-lg">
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
              </div>
            </section>
          </div>

          <!-- TAB 4: Hero, Tentang Saya & Sosial Media -->
          <div v-else-if="activeTab === 'profile'" class="adm-stack-lg">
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

          <!-- TAB 5: Keahlian Teknis -->
          <div v-else-if="activeTab === 'skills'" class="adm-stack-lg">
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

          <!-- TAB 6: Proyek, Clients & Blog -->
          <div v-else-if="activeTab === 'portfolio'" class="adm-stack-lg">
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

          <!-- TAB 6: Dokumentasi (PostgreSQL CRUD) -->
          <div v-else-if="activeTab === 'docs'" class="adm-stack-lg">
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
              </div>
            </section>
          </div>

          <!-- TAB 8: Media Drive (Google Drive CRUD) -->
          <div v-else-if="activeTab === 'media'" class="adm-stack-lg">
            <section class="adm-card adm-section">
              <div class="adm-section-head">
                <div>
                  <div class="adm-msg-title-row">
                    <h2 class="adm-section-title">Media &amp; File Storage (Google Drive)</h2>
                    <span class="adm-pill" :class="mediaConfigured ? 'adm-pill-emerald' : 'adm-pill-amber'">
                      {{ mediaConfigured ? 'Google Drive Tersambung' : 'Belum Dikonfigurasi' }}
                    </span>
                  </div>
                  <p class="adm-section-sub">
                    Upload file umum apa saja (gambar, favicon, icon, SVG, PDF, arsip — maks {{ mediaMaxUploadMb }} MB) ke Google Drive via <code>idebox-api</code>, lalu salin URL proxy untuk dipakai di situs.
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
                <p class="adm-item-title" style="margin-bottom:0.35rem">Konfigurasi Google Drive Belum Aktif di VPS</p>
                <p class="adm-muted text-sm">
                  Set environment variable <code>GDRIVE_CLIENT_ID</code>, <code>GDRIVE_CLIENT_SECRET</code>, <code>GDRIVE_REFRESH_TOKEN</code>, dan opsional <code>GDRIVE_FOLDER_ID</code> pada container <code>idebox-api</code>. Lihat panduan lengkapnya di halaman <RouterLink to="/docs#google-drive-media" class="adm-link">/docs</RouterLink>.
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
                    {{ mediaUploading ? 'Mengunggah ke Drive...' : 'Upload ke Google Drive' }}
                  </button>
                </div>
              </form>

              <!-- Search Bar -->
              <div class="adm-inline-row" style="margin-bottom:1rem">
                <input
                  v-model="mediaSearch"
                  type="search"
                  class="form-input flex-1"
                  placeholder="Cari nama file di Google Drive..."
                  @keyup.enter="fetchMedia"
                />
                <button type="button" class="adm-btn adm-btn-ghost adm-btn-xs" :disabled="mediaLoading" @click="fetchMedia">
                  Cari
                </button>
              </div>

              <div v-if="mediaLoading && !mediaList.length" class="adm-empty">
                Memuat daftar file dari Google Drive...
              </div>
              <div v-else-if="!mediaList.length" class="adm-empty">
                Belum ada file di folder Google Drive ini.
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
            </section>
          </div>

          <!-- TAB: Playground Monitoring (Users, Posts, Likes, Comments) -->
          <div v-else-if="activeTab === 'playground'" class="adm-stack-lg">
            <section class="adm-card adm-section">
              <div class="adm-section-head">
                <div>
                  <h2 class="adm-section-title">User Playground (Google Sign-In)</h2>
                  <p class="adm-section-sub">
                    Pantau akun Google yang terdaftar, foto profil, statistik post/like/komentar, dan moderasi status akun.
                  </p>
                </div>
                <div class="adm-inline-actions">
                  <input
                    v-model="pgUserSearch"
                    type="search"
                    class="form-input"
                    style="max-width:210px"
                    placeholder="Cari nama / email..."
                  />
                  <select v-model="pgUserStatusFilter" class="form-input" style="max-width:140px">
                    <option value="all">Semua Status</option>
                    <option value="active">Aktif</option>
                    <option value="banned">Diblokir</option>
                  </select>
                  <select v-model="pgUserSort" class="form-input" style="max-width:165px">
                    <option value="recent">Login Terakhir</option>
                    <option value="posts">Post Terbanyak</option>
                    <option value="likes">Like Terbanyak</option>
                  </select>
                  <button
                    type="button"
                    :disabled="playgroundLoading"
                    class="adm-btn adm-btn-accent"
                    @click="fetchPlaygroundAdmin"
                  >
                    {{ playgroundLoading ? 'Memuat...' : 'Muat Ulang' }}
                  </button>
                </div>
              </div>

              <div v-if="playgroundError" class="adm-alert-error mb-4">
                {{ playgroundError }}
              </div>

              <div v-if="!playgroundLoading && filteredPlaygroundUsers.length === 0" class="adm-empty">
                {{ playgroundUsers.length === 0 ? 'Belum ada user Google yang login ke Playground.' : 'Tidak ada user yang cocok dengan filter.' }}
              </div>

              <template v-else>
                <div class="adm-pg-users-grid">
                  <article v-for="pu in paginatedPlaygroundUsers" :key="pu.id" class="adm-subcard">
                    <div class="adm-msg-top">
                      <div class="adm-pg-user-row" style="min-width:0;flex:1">
                        <img
                          v-if="pu.avatar_url"
                          :src="pu.avatar_url"
                          :alt="pu.name"
                          class="adm-pg-avatar"
                          referrerpolicy="no-referrer"
                        />
                        <div v-else class="adm-pg-avatar adm-pg-avatar-fallback">
                          {{ (pu.name || pu.email || '?').charAt(0).toUpperCase() }}
                        </div>
                        <div style="min-width:0;flex:1">
                          <div class="adm-msg-title-row">
                            <h3 class="adm-item-title adm-truncate">{{ pu.name }}</h3>
                            <span
                              class="adm-pill"
                              :class="pu.status === 'active' ? 'adm-pill-emerald' : 'adm-pill-amber'"
                            >
                              {{ pu.status === 'active' ? 'Aktif' : 'Diblokir' }}
                            </span>
                          </div>
                          <p class="adm-muted text-xs adm-truncate">{{ pu.email }}</p>
                          <div class="adm-meta-row">
                            <span>{{ pu.posts_count }} Post</span>
                            <span>• {{ pu.reactions_received_count }} Like</span>
                            <span>• {{ pu.comments_count }} Komentar</span>
                            <span>• {{ formatDate(pu.last_login_at) }}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div class="adm-inline-actions" style="margin-top:0.75rem;justify-content:flex-end">
                      <button
                        type="button"
                        class="adm-btn adm-btn-ghost adm-btn-xs"
                        @click="filterPlaygroundByUser(pu)"
                      >
                        Lihat Post User
                      </button>
                      <button
                        type="button"
                        class="adm-btn adm-btn-xs"
                        :class="pu.status === 'active' ? 'adm-btn-danger-outline' : 'adm-btn-accent'"
                        @click="togglePlaygroundUserStatus(pu)"
                      >
                        {{ pu.status === 'active' ? 'Blokir' : 'Aktifkan' }}
                      </button>
                    </div>
                  </article>
                </div>

                <div class="adm-pg-pagination">
                  <span class="adm-muted text-xs">
                    Menampilkan {{ paginatedPlaygroundUsers.length }} dari {{ filteredPlaygroundUsers.length }} user
                    (Halaman {{ pgUserPage }} / {{ pgUserTotalPages }})
                  </span>
                  <div class="adm-inline-actions">
                    <button
                      type="button"
                      class="adm-btn adm-btn-ghost adm-btn-xs"
                      :disabled="pgUserPage <= 1"
                      @click="pgUserPage--"
                    >
                      ‹ Sebelumnya
                    </button>
                    <button
                      type="button"
                      class="adm-btn adm-btn-ghost adm-btn-xs"
                      :disabled="pgUserPage >= pgUserTotalPages"
                      @click="pgUserPage++"
                    >
                      Berikutnya ›
                    </button>
                  </div>
                </div>
              </template>
            </section>

            <section class="adm-card adm-section">
              <div class="adm-section-head">
                <div>
                  <h2 class="adm-section-title">Postingan, Likes &amp; Komentar Playground</h2>
                  <p class="adm-section-sub">
                    Lihat isi post user, siapa saja yang memberi reaction/like, dan seluruh komentar yang masuk.
                  </p>
                </div>
                <div class="adm-inline-actions">
                  <select v-model="playgroundFilterUserId" class="form-input" style="max-width:220px" @change="fetchPlaygroundPostsAdmin">
                    <option :value="null">Semua User</option>
                    <option v-for="pu in playgroundUsers" :key="`flt-${pu.id}`" :value="pu.id">
                      {{ pu.name }} ({{ pu.email }})
                    </option>
                  </select>
                  <input
                    v-model="playgroundSearch"
                    type="search"
                    class="form-input"
                    style="max-width:210px"
                    placeholder="Cari teks/user..."
                    @keyup.enter="fetchPlaygroundPostsAdmin"
                  />
                  <button type="button" class="adm-btn adm-btn-accent adm-btn-xs" @click="fetchPlaygroundPostsAdmin">
                    Filter
                  </button>
                </div>
              </div>

              <div v-if="!playgroundLoading && playgroundPosts.length === 0" class="adm-empty">
                Tidak ada postingan Playground yang cocok.
              </div>

              <template v-else>
                <div class="adm-stack">
                  <article v-for="post in paginatedPlaygroundPosts" :key="post.id" class="adm-subcard">
                  <div class="adm-msg-top">
                    <div class="adm-pg-user-row">
                      <img
                        v-if="post.author?.avatar_url"
                        :src="post.author.avatar_url"
                        :alt="post.author.name"
                        class="adm-pg-avatar"
                        referrerpolicy="no-referrer"
                      />
                      <div v-else class="adm-pg-avatar adm-pg-avatar-fallback">
                        {{ (post.author?.name || '?').charAt(0).toUpperCase() }}
                      </div>
                      <div>
                        <div class="adm-msg-title-row">
                          <h3 class="adm-item-title">{{ post.author?.name }}</h3>
                          <span class="adm-pill adm-pill-cyan">{{ post.post_type }}</span>
                          <span
                            class="adm-pill"
                            :class="
                              post.visibility === 'private'
                                ? 'adm-pill-red'
                                : post.visibility === 'friends'
                                  ? 'adm-pill-amber'
                                  : 'adm-pill-emerald'
                            "
                          >
                            {{ post.visibility || 'public' }}
                          </span>
                          <span v-if="post.style_preset" class="adm-pill adm-pill-emerald">
                            {{ post.style_preset }} · {{ post.text_style || 'classic' }} · {{ post.text_align || 'center' }}
                          </span>
                        </div>
                        <p class="adm-muted text-xs">
                          {{ post.author?.email }} • {{ formatDate(post.created_at) }} • #{{ post.id }}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      class="adm-btn adm-btn-danger-outline adm-btn-xs"
                      @click="deletePlaygroundPostAdmin(post)"
                    >
                      Hapus Post
                    </button>
                  </div>

                  <p v-if="post.content_text" class="adm-msg-body" style="margin-top:0.75rem">
                    {{ post.content_text }}
                  </p>

                  <div v-if="post.media_url" class="mt-3">
                    <img
                      v-if="resolveAdminPgMediaSrc(post)"
                      :src="resolveAdminPgMediaSrc(post)"
                      alt="Media Playground"
                      style="max-height:240px;border-radius:10px;border:1px solid var(--border-subtle)"
                      loading="lazy"
                    />
                    <span v-else class="adm-muted text-xs">🔒 Memuat gambar private...</span>
                  </div>

                  <div class="adm-pg-stats-bar">
                    <button
                      type="button"
                      class="adm-btn adm-btn-ghost adm-btn-xs"
                      @click="toggleExpandReactions(post.id)"
                    >
                      👍 {{ post.reactions_count }} Like / Reaction
                      <span v-if="post.reactions_count > 0">
                        ({{ formatReactionSummary(post.reactions_breakdown) }})
                      </span>
                    </button>
                    <button
                      type="button"
                      class="adm-btn adm-btn-ghost adm-btn-xs"
                      @click="toggleExpandComments(post.id)"
                    >
                      💬 {{ post.comments_count }} Komentar
                    </button>
                  </div>

                  <!-- Who reacted -->
                  <div v-if="expandedReactions[post.id]" class="adm-pg-drawer">
                    <p class="form-label" style="margin-bottom:0.45rem">Siapa saja yang Like / React:</p>
                    <p v-if="post.reactions_users.length === 0" class="adm-muted text-xs">
                      Belum ada reaction.
                    </p>
                    <div v-else class="adm-pg-chip-list">
                      <div v-for="ru in post.reactions_users" :key="`${post.id}-r-${ru.user_id}`" class="adm-pg-chip">
                        <img
                          v-if="ru.avatar_url"
                          :src="ru.avatar_url"
                          :alt="ru.name"
                          class="adm-pg-avatar-xs"
                          referrerpolicy="no-referrer"
                        />
                        <span>{{ reactionEmoji(ru.reaction_type) }} {{ ru.name }}</span>
                        <span class="adm-muted">({{ ru.email }})</span>
                      </div>
                    </div>
                  </div>

                  <!-- Comments list -->
                  <div v-if="expandedComments[post.id]" class="adm-pg-drawer">
                    <p class="form-label" style="margin-bottom:0.45rem">Daftar Komentar:</p>
                    <p v-if="post.comments.length === 0" class="adm-muted text-xs">
                      Belum ada komentar.
                    </p>
                    <div v-else class="adm-stack">
                      <div v-for="cm in post.comments" :key="cm.id" class="adm-pg-comment-row">
                        <div class="adm-pg-user-row" style="align-items:flex-start">
                          <img
                            v-if="cm.author_avatar_url"
                            :src="cm.author_avatar_url"
                            :alt="cm.author_name"
                            class="adm-pg-avatar-xs"
                            referrerpolicy="no-referrer"
                          />
                          <div v-else class="adm-pg-avatar-xs adm-pg-avatar-fallback">
                            {{ (cm.author_name || '?').charAt(0).toUpperCase() }}
                          </div>
                          <div>
                            <p class="text-xs font-semibold">
                              {{ cm.author_name }}
                              <span class="adm-muted font-normal">({{ cm.author_email }}) • {{ formatDate(cm.created_at) }}</span>
                            </p>
                            <p class="text-sm" style="margin-top:0.2rem;white-space:pre-wrap">{{ cm.content_text }}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          class="adm-btn adm-btn-danger-outline adm-btn-xs"
                          @click="deletePlaygroundCommentAdmin(post, cm)"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
                </div>

                <div class="adm-pg-pagination">
                  <span class="adm-muted text-xs">
                    Menampilkan {{ paginatedPlaygroundPosts.length }} dari {{ playgroundPosts.length }} post
                    (Halaman {{ pgPostPage }} / {{ pgPostTotalPages }})
                  </span>
                  <div class="adm-inline-actions">
                    <button
                      type="button"
                      class="adm-btn adm-btn-ghost adm-btn-xs"
                      :disabled="pgPostPage <= 1"
                      @click="pgPostPage--"
                    >
                      ‹ Sebelumnya
                    </button>
                    <button
                      type="button"
                      class="adm-btn adm-btn-ghost adm-btn-xs"
                      :disabled="pgPostPage >= pgPostTotalPages"
                      @click="pgPostPage++"
                    >
                      Berikutnya ›
                    </button>
                  </div>
                </div>
              </template>
            </section>
          </div>

          <!-- TAB: VPS Status & Server Monitoring -->
          <div v-else-if="activeTab === 'vps'" class="adm-stack-lg">
            <section class="adm-card adm-section">
              <div class="adm-section-head">
                <div>
                  <h2 class="adm-section-title">Status VPS, Resource &amp; Service Berjalan</h2>
                  <p class="adm-section-sub">
                    Monitoring real-time RAM, Swap, Storage, CPU, Database, dan seluruh service yang berjalan di VPS (khusus admin &amp; origin resmi).
                  </p>
                </div>
                <div class="adm-inline-actions">
                  <span v-if="vpsStatus?.checked_at" class="adm-muted text-xs">
                    Dicek: {{ formatDate(vpsStatus.checked_at) }}
                  </span>
                  <button
                    type="button"
                    :disabled="vpsLoading"
                    class="adm-btn adm-btn-accent"
                    @click="fetchVpsStatus"
                  >
                    {{ vpsLoading ? 'Memeriksa...' : 'Muat Ulang' }}
                  </button>
                </div>
              </div>

              <div v-if="vpsError" class="adm-alert-error mb-4">
                {{ vpsError }}
              </div>

              <div v-if="vpsLoading && !vpsStatus" class="adm-empty">
                Mengambil metrik server &amp; status service VPS...
              </div>

              <template v-else-if="vpsStatus">
                <!-- Resource Meters Grid -->
                <div class="adm-vps-grid">
                  <!-- CPU & Uptime -->
                  <div class="adm-subcard">
                    <div class="adm-msg-top" style="margin-bottom:0.5rem">
                      <span class="adm-stat-label">CPU &amp; Beban Server</span>
                      <span class="adm-pill adm-pill-cyan">{{ vpsStatus.cpu.cores }} vCPU</span>
                    </div>
                    <p class="adm-vps-big">{{ vpsStatus.cpu.usage_percent }}%</p>
                    <div class="adm-vps-bar">
                      <div
                        class="adm-vps-bar-fill"
                        :class="vpsBarClass(vpsStatus.cpu.usage_percent)"
                        :style="{ width: `${Math.min(100, vpsStatus.cpu.usage_percent)}%` }"
                      ></div>
                    </div>
                    <p class="adm-muted text-xs" style="margin-top:0.5rem">
                      Load: {{ vpsStatus.cpu.load_1m }} / {{ vpsStatus.cpu.load_5m }} / {{ vpsStatus.cpu.load_15m }}
                    </p>
                    <p class="adm-muted text-xs">
                      Uptime VPS: {{ formatDuration(vpsStatus.host_uptime_seconds) }}
                    </p>
                  </div>

                  <!-- RAM & Swap -->
                  <div class="adm-subcard">
                    <div class="adm-msg-top" style="margin-bottom:0.5rem">
                      <span class="adm-stat-label">Memori (RAM)</span>
                      <span class="adm-pill" :class="vpsStatus.memory.used_percent >= 85 ? 'adm-pill-amber' : 'adm-pill-emerald'">
                        Sisa {{ formatBytes(vpsStatus.memory.available_bytes) }}
                      </span>
                    </div>
                    <p class="adm-vps-big">{{ vpsStatus.memory.used_percent }}%</p>
                    <div class="adm-vps-bar">
                      <div
                        class="adm-vps-bar-fill"
                        :class="vpsBarClass(vpsStatus.memory.used_percent)"
                        :style="{ width: `${Math.min(100, vpsStatus.memory.used_percent)}%` }"
                      ></div>
                    </div>
                    <p class="adm-muted text-xs" style="margin-top:0.5rem">
                      Terpakai: {{ formatBytes(vpsStatus.memory.used_bytes) }} / {{ formatBytes(vpsStatus.memory.total_bytes) }}
                    </p>
                    <p class="adm-muted text-xs">
                      Swap: {{ formatBytes(vpsStatus.memory.swap_used_bytes) }} / {{ formatBytes(vpsStatus.memory.swap_total_bytes) }}
                    </p>
                  </div>

                  <!-- Storage / Disk -->
                  <div class="adm-subcard">
                    <div class="adm-msg-top" style="margin-bottom:0.5rem">
                      <span class="adm-stat-label">Storage ({{ vpsStatus.disk.mount }})</span>
                      <span class="adm-pill" :class="vpsStatus.disk.used_percent >= 85 ? 'adm-pill-amber' : 'adm-pill-emerald'">
                        Sisa {{ formatBytes(vpsStatus.disk.available_bytes) }}
                      </span>
                    </div>
                    <p class="adm-vps-big">{{ vpsStatus.disk.used_percent }}%</p>
                    <div class="adm-vps-bar">
                      <div
                        class="adm-vps-bar-fill"
                        :class="vpsBarClass(vpsStatus.disk.used_percent)"
                        :style="{ width: `${Math.min(100, vpsStatus.disk.used_percent)}%` }"
                      ></div>
                    </div>
                    <p class="adm-muted text-xs" style="margin-top:0.5rem">
                      Terpakai: {{ formatBytes(vpsStatus.disk.used_bytes) }} / {{ formatBytes(vpsStatus.disk.total_bytes) }}
                    </p>
                    <p class="adm-muted text-xs">
                      API Uptime: {{ formatDuration(vpsStatus.api_uptime_seconds) }}
                    </p>
                  </div>

                  <!-- PostgreSQL -->
                  <div class="adm-subcard">
                    <div class="adm-msg-top" style="margin-bottom:0.5rem">
                      <span class="adm-stat-label">Database</span>
                      <span class="adm-pill" :class="vpsStatus.database.status === 'ok' ? 'adm-pill-emerald' : 'adm-pill-amber'">
                        {{ vpsStatus.database.status === 'ok' ? 'Terhubung' : 'Error' }}
                      </span>
                    </div>
                    <p class="adm-vps-big" style="font-size:1.35rem">{{ vpsStatus.database.version }}</p>
                    <p class="adm-muted text-xs" style="margin-top:0.5rem">
                      DB idebox: {{ formatBytes(vpsStatus.database.idebox_db_bytes) }}
                    </p>
                    <p class="adm-muted text-xs">
                      DB umami: {{ formatBytes(vpsStatus.database.umami_db_bytes) }}
                    </p>
                    <p class="adm-muted text-xs">
                      Koneksi aktif: {{ vpsStatus.database.active_connections }}
                    </p>
                  </div>
                </div>
              </template>
            </section>

            <!-- Live Probes -->
            <section v-if="vpsStatus" class="adm-card adm-section">
              <div class="adm-section-head">
                <div>
                  <h2 class="adm-section-title">Endpoint &amp; Health Check Service</h2>
                  <p class="adm-section-sub">
                    Pemeriksaan langsung koneksi internal container (`umami-net`) &amp; endpoint HTTPS publik.
                  </p>
                </div>
              </div>
              <div class="adm-pg-users-grid">
                <div v-for="probe in vpsStatus.probes" :key="probe.name" class="adm-subcard">
                  <div class="adm-msg-top">
                    <div>
                      <h3 class="adm-item-title">{{ probe.name }}</h3>
                      <p class="adm-muted text-xs">{{ probe.target }} • {{ probe.latency_ms }} ms</p>
                    </div>
                    <span class="adm-pill" :class="probe.healthy ? 'adm-pill-emerald' : 'adm-pill-amber'">
                      {{ probe.healthy ? probe.detail : probe.detail }}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            <!-- Podman Containers & Systemd Services (from read-only host snapshot) -->
            <section v-if="vpsStatus" class="adm-card adm-section">
              <div class="adm-section-head">
                <div>
                  <h2 class="adm-section-title">Container Podman &amp; Systemd Service (Host)</h2>
                  <p class="adm-section-sub">
                    Data read-only dari snapshot host
                    <template v-if="vpsStatus.snapshot_generated_at">
                      (diperbarui: {{ formatDate(vpsStatus.snapshot_generated_at) }})
                    </template>
                    .
                  </p>
                </div>
              </div>

              <div v-if="!vpsStatus.snapshot_available" class="adm-empty">
                Snapshot host belum tersedia di container (`VPS_SNAPSHOT_PATH`).
              </div>

              <template v-else>
                <div v-if="vpsStatus.systemd_services.length > 0" class="mb-5">
                  <p class="form-label" style="margin-bottom:0.5rem">Systemd Services:</p>
                  <div class="adm-pg-chip-list">
                    <span
                      v-for="svc in vpsStatus.systemd_services"
                      :key="svc.name"
                      class="adm-pill"
                      :class="svc.status === 'active' ? 'adm-pill-emerald' : 'adm-pill-amber'"
                    >
                      {{ svc.name }}: {{ svc.status }}
                    </span>
                  </div>
                </div>

                <div class="adm-pg-users-grid">
                  <article v-for="ct in vpsStatus.containers" :key="ct.name" class="adm-subcard">
                    <div class="adm-msg-top">
                      <div style="min-width:0;flex:1">
                        <div class="adm-msg-title-row">
                          <h3 class="adm-item-title">{{ ct.name }}</h3>
                          <span
                            class="adm-pill"
                            :class="ct.status.toLowerCase().startsWith('up') ? 'adm-pill-emerald' : 'adm-pill-amber'"
                          >
                            {{ ct.status }}
                          </span>
                        </div>
                        <p class="adm-muted text-xs adm-truncate">{{ ct.image }}</p>
                      </div>
                    </div>
                    <div class="adm-meta-row" style="margin-top:0.55rem">
                      <span>CPU: {{ ct.cpu_percent || '-' }}</span>
                      <span>• RAM: {{ ct.mem_usage || '-' }} ({{ ct.mem_percent || '-' }})</span>
                      <span v-if="ct.net_io">• Net: {{ ct.net_io }}</span>
                    </div>
                  </article>
                </div>
              </template>
            </section>
          </div>

          <!-- TAB 7: Kontak, Navigasi & Footer -->
          <div v-else-if="activeTab === 'settings'" class="adm-stack-lg">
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
                  <label class="form-label">Teks Tombol CTA Header</label>
                  <input v-model="store.data.brand.headerCtaText" type="text" class="form-input" placeholder="Mari Diskusi" />
                </div>
                <div>
                  <label class="form-label">Target CTA Header (ID section)</label>
                  <input v-model="store.data.brand.headerCtaTarget" type="text" class="form-input" placeholder="contact" />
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
        </main>
      </div>
    </template>

    <input
      ref="quickUploadInputRef"
      type="file"
      class="hidden"
      style="display:none"
      @change="handleQuickUploadChange"
    />

    <ToastNotification />
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { RouterLink } from 'vue-router';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import AmbientBackground from '../components/AmbientBackground.vue';
import ToastNotification from '../components/ToastNotification.vue';
import { useSiteStore } from '../stores/site';
import { useThemeStore } from '../stores/theme';
import { useToastStore } from '../stores/toast';

const API_BASE = 'https://api.idebox.my.id';
const TOKEN_STORAGE_KEY = 'idebox_admin_token';

const store = useSiteStore();
const themeStore = useThemeStore();
const toast = useToastStore();

const activeTab = ref('inbox');
const savingConfig = ref(false);

const authChecking = ref(true);
const isAuthenticated = ref(false);
const adminUsername = ref('');
const loginLoading = ref(false);
const loginError = ref('');
const loginForm = reactive({
  username: '',
  password: '',
});

const contactMessages = ref([]);
const messagesLoading = ref(false);
const messagesError = ref('');

const activityLogs = ref([]);
const logsLoading = ref(false);
const logsError = ref('');
const logFilter = ref('');

const MOCK_PERMISSIONS = [
  { key: 'mock_read', label: 'Lihat Mock', desc: 'Membaca daftar route & config Mockoon' },
  { key: 'mock_edit', label: 'Edit / Tambah Mock', desc: 'Menambah & mengubah route API mock' },
  { key: 'mock_delete', label: 'Hapus API Mock', desc: 'Menghapus route API mock yang ada' },
  { key: 'mock_restart', label: 'Restart Mockoon', desc: 'Restart manual container Mockoon' },
  { key: 'mock_logs', label: 'Lihat Log Mockoon', desc: 'Melihat & membersihkan log container' },
];

const usersList = ref([]);
const usersLoading = ref(false);
const userCreating = ref(false);
const userFormError = ref('');
const newUser = reactive({
  username: '',
  password: '',
  role: 'mock_user',
  permissions: {
    mock_read: true,
    mock_edit: true,
    mock_delete: false,
    mock_restart: false,
    mock_logs: true,
  },
});

const docsList = ref([]);
const docsLoading = ref(false);
const docsSaving = ref(false);
const docsError = ref('');
const docFormOpen = ref(false);
const docPreviewMode = ref(false);
const docSlugTouched = ref(false);
const docForm = reactive({
  id: null,
  slug: '',
  title: '',
  category: 'Umum',
  badge: 'DOC',
  summary: '',
  content_md: '',
  sort_order: 100,
  published: true,
});

const tabs = computed(() => [
  { id: 'inbox', label: 'Pesan Masuk', count: contactMessages.value.length },
  { id: 'logs', label: 'Activity Logs', count: activityLogs.value.length },
  { id: 'users', label: 'Users & Akses', count: usersList.value.length },
  { id: 'playground', label: 'Playground', count: playgroundUsers.value.length },
  { id: 'vps', label: 'Status VPS', count: null },
  { id: 'docs', label: 'Dokumentasi', count: docsList.value.length },
  { id: 'media', label: 'Media Drive', count: mediaList.value.length },
  { id: 'profile', label: 'Hero & Tentang', count: null },
  { id: 'skills', label: 'Keahlian', count: store.data.skills.categories.length },
  { id: 'portfolio', label: 'Proyek & Blog', count: null },
  { id: 'settings', label: 'Kontak, Menu & Footer', count: null },
]);

const playgroundUsers = ref([]);
const playgroundPosts = ref([]);
const playgroundLoading = ref(false);
const playgroundError = ref('');
const playgroundFilterUserId = ref(null);
const playgroundSearch = ref('');
const expandedReactions = reactive({});
const expandedComments = reactive({});

const pgUserSearch = ref('');
const pgUserStatusFilter = ref('all');
const pgUserSort = ref('recent');
const pgUserPage = ref(1);
const PG_USERS_PER_PAGE = 8;

const pgPostPage = ref(1);
const PG_POSTS_PER_PAGE = 10;

const pgPrivateMediaUrls = reactive({});
const pgPrivateMediaLoading = reactive({});

const isAdminPgPrivateMedia = (url) => Boolean(url && url.includes('/v1/playground/media/'));

const resolveAdminPgMediaSrc = (post) => {
  if (!post?.media_url) return '';
  if (isAdminPgPrivateMedia(post.media_url)) {
    return pgPrivateMediaUrls[post.media_file_id] || '';
  }
  return post.media_url;
};

const clearAdminPgMediaCache = () => {
  Object.keys(pgPrivateMediaUrls).forEach((fid) => {
    URL.revokeObjectURL(pgPrivateMediaUrls[fid]);
    delete pgPrivateMediaUrls[fid];
  });
  Object.keys(pgPrivateMediaLoading).forEach((fid) => {
    delete pgPrivateMediaLoading[fid];
  });
};

const ensureAdminPgPrivateMedia = (items) => {
  const token = getToken();
  if (!token || !Array.isArray(items)) return;
  for (const post of items) {
    if (!post?.media_url || !post.media_file_id || !isAdminPgPrivateMedia(post.media_url)) continue;
    const fid = post.media_file_id;
    if (pgPrivateMediaUrls[fid] || pgPrivateMediaLoading[fid]) continue;
    pgPrivateMediaLoading[fid] = true;
    fetch(post.media_url, { headers: { Authorization: `Bearer ${token}` } })
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const blob = await res.blob();
        pgPrivateMediaUrls[fid] = URL.createObjectURL(blob);
      })
      .catch(() => {})
      .finally(() => {
        pgPrivateMediaLoading[fid] = false;
      });
  }
};

onUnmounted(() => {
  clearAdminPgMediaCache();
});

const vpsStatus = ref(null);
const vpsLoading = ref(false);
const vpsError = ref('');

const formatDuration = (secs) => {
  const s = Math.max(0, Number(secs) || 0);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (d > 0) return `${d}h ${h}j ${m}m`;
  if (h > 0) return `${h}j ${m}m`;
  return `${m}m ${s % 60}d`;
};

const vpsBarClass = (pct) => {
  if (pct >= 85) return 'adm-vps-bar-danger';
  if (pct >= 65) return 'adm-vps-bar-warn';
  return 'adm-vps-bar-ok';
};

const fetchVpsStatus = async () => {
  const token = getToken();
  if (!token) return;
  vpsLoading.value = true;
  vpsError.value = '';
  try {
    const res = await fetch(`${API_BASE}/v1/admin/vps/status`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `HTTP ${res.status}`);
    }
    vpsStatus.value = data;
  } catch (err) {
    vpsError.value = err.message || 'Gagal memuat status VPS.';
  } finally {
    vpsLoading.value = false;
  }
};

watch(activeTab, (tab) => {
  if (tab === 'vps' && !vpsStatus.value && !vpsLoading.value) {
    fetchVpsStatus();
  }
});

const filteredPlaygroundUsers = computed(() => {
  const q = pgUserSearch.value.trim().toLowerCase();
  const status = pgUserStatusFilter.value;
  let list = playgroundUsers.value.filter((u) => {
    if (status !== 'all' && u.status !== status) return false;
    if (q) {
      const hay = `${u.name || ''} ${u.email || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  if (pgUserSort.value === 'posts') {
    list = [...list].sort((a, b) => (b.posts_count || 0) - (a.posts_count || 0));
  } else if (pgUserSort.value === 'likes') {
    list = [...list].sort((a, b) => (b.reactions_received_count || 0) - (a.reactions_received_count || 0));
  }
  return list;
});

const pgUserTotalPages = computed(() =>
  Math.max(1, Math.ceil(filteredPlaygroundUsers.value.length / PG_USERS_PER_PAGE))
);

const paginatedPlaygroundUsers = computed(() => {
  const safePage = Math.min(pgUserPage.value, pgUserTotalPages.value);
  const start = (safePage - 1) * PG_USERS_PER_PAGE;
  return filteredPlaygroundUsers.value.slice(start, start + PG_USERS_PER_PAGE);
});

const pgPostTotalPages = computed(() =>
  Math.max(1, Math.ceil(playgroundPosts.value.length / PG_POSTS_PER_PAGE))
);

const paginatedPlaygroundPosts = computed(() => {
  const safePage = Math.min(pgPostPage.value, pgPostTotalPages.value);
  const start = (safePage - 1) * PG_POSTS_PER_PAGE;
  return playgroundPosts.value.slice(start, start + PG_POSTS_PER_PAGE);
});

watch([pgUserSearch, pgUserStatusFilter, pgUserSort], () => {
  pgUserPage.value = 1;
});

const REACTION_EMOJI_MAP = {
  like: '👍',
  love: '❤️',
  haha: '😂',
  wow: '😮',
  fire: '🔥',
};
const reactionEmoji = (type) => REACTION_EMOJI_MAP[type] || '👍';
const formatReactionSummary = (bd = {}) =>
  Object.entries(bd)
    .filter(([, cnt]) => Number(cnt) > 0)
    .map(([k, cnt]) => `${reactionEmoji(k)} ${cnt}`)
    .join(' · ');

const toggleExpandReactions = (postId) => {
  expandedReactions[postId] = !expandedReactions[postId];
};
const toggleExpandComments = (postId) => {
  expandedComments[postId] = !expandedComments[postId];
};

const fetchPlaygroundUsersAdmin = async () => {
  const token = getToken();
  if (!token) return;
  const res = await fetch(`${API_BASE}/v1/playground/admin/users`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  playgroundUsers.value = data.users || [];
};

const fetchPlaygroundPostsAdmin = async () => {
  const token = getToken();
  if (!token) return;
  const params = new URLSearchParams();
  if (playgroundFilterUserId.value) params.set('user_id', String(playgroundFilterUserId.value));
  if (playgroundSearch.value.trim()) params.set('q', playgroundSearch.value.trim());
  const qs = params.toString() ? `?${params.toString()}` : '';
  const res = await fetch(`${API_BASE}/v1/playground/admin/posts${qs}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  playgroundPosts.value = data.items || [];
  pgPostPage.value = 1;
  ensureAdminPgPrivateMedia(playgroundPosts.value);
};

const fetchPlaygroundAdmin = async () => {
  playgroundLoading.value = true;
  playgroundError.value = '';
  try {
    await Promise.all([fetchPlaygroundUsersAdmin(), fetchPlaygroundPostsAdmin()]);
  } catch (err) {
    playgroundError.value = err.message || 'Gagal memuat data Playground.';
  } finally {
    playgroundLoading.value = false;
  }
};

const filterPlaygroundByUser = (pu) => {
  playgroundFilterUserId.value = pu.id;
  fetchPlaygroundPostsAdmin();
};

const togglePlaygroundUserStatus = async (pu) => {
  const token = getToken();
  if (!token) return;
  const nextStatus = pu.status === 'active' ? 'banned' : 'active';
  const label = nextStatus === 'banned' ? 'blokir' : 'aktifkan kembali';
  if (!window.confirm(`Yakin ingin ${label} akun ${pu.email}?`)) return;
  try {
    const res = await fetch(`${API_BASE}/v1/playground/admin/users/${pu.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status: nextStatus }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    pu.status = data.status || nextStatus;
    toast.showToast(`Status ${pu.email} diubah menjadi ${pu.status}.`);
    await fetchActivityLogs();
  } catch (err) {
    toast.showToast(err.message || 'Gagal memperbarui status user.');
  }
};

const deletePlaygroundPostAdmin = async (post) => {
  const token = getToken();
  if (!token) return;
  if (!window.confirm(`Hapus permanen post #${post.id} oleh ${post.author?.name || post.author?.email}?`)) return;
  try {
    const res = await fetch(`${API_BASE}/v1/playground/admin/posts/${post.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok && res.status !== 204) throw new Error(`HTTP ${res.status}`);
    playgroundPosts.value = playgroundPosts.value.filter((p) => p.id !== post.id);
    toast.showToast(`Post #${post.id} dihapus.`);
    await Promise.all([fetchPlaygroundUsersAdmin(), fetchActivityLogs()]);
  } catch (err) {
    toast.showToast(err.message || 'Gagal menghapus post.');
  }
};

const deletePlaygroundCommentAdmin = async (post, cm) => {
  const token = getToken();
  if (!token) return;
  if (!window.confirm(`Hapus komentar oleh ${cm.author_name}?`)) return;
  try {
    const res = await fetch(`${API_BASE}/v1/playground/admin/comments/${cm.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok && res.status !== 204) throw new Error(`HTTP ${res.status}`);
    post.comments = post.comments.filter((c) => c.id !== cm.id);
    post.comments_count = post.comments.length;
    toast.showToast('Komentar dihapus.');
    await Promise.all([fetchPlaygroundUsersAdmin(), fetchActivityLogs()]);
  } catch (err) {
    toast.showToast(err.message || 'Gagal menghapus komentar.');
  }
};

const mediaList = ref([]);
const mediaConfigured = ref(false);
const mediaMaxUploadMb = ref(25);
const mediaLoading = ref(false);
const mediaUploading = ref(false);
const mediaError = ref('');
const mediaSearch = ref('');
const mediaUploadName = ref('');
const mediaUploadPublic = ref(true);
const selectedMediaFile = ref(null);
const mediaFileInputRef = ref(null);

const quickUploadInputRef = ref(null);
const quickUploading = ref(false);
let quickUploadCallback = null;

const formatBytes = (bytes) => {
  const n = Number(bytes) || 0;
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
};

const fileExtBadge = (name, mime) => {
  const ext = String(name || '').split('.').pop();
  if (ext && ext.length <= 5 && ext !== name) return ext.toUpperCase();
  return String(mime || 'FILE').split('/').pop().slice(0, 6).toUpperCase();
};

const fetchMedia = async () => {
  const token = getToken();
  if (!token) return;
  mediaLoading.value = true;
  mediaError.value = '';
  try {
    const qs = mediaSearch.value.trim()
      ? `?q=${encodeURIComponent(mediaSearch.value.trim())}`
      : '';
    const res = await fetch(`${API_BASE}/v1/media${qs}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    mediaConfigured.value = Boolean(data.configured);
    if (data.max_upload_mb) mediaMaxUploadMb.value = Number(data.max_upload_mb);
    mediaList.value = Array.isArray(data.items) ? data.items : [];
  } catch (err) {
    mediaError.value = err.message || 'Gagal memuat file dari Google Drive.';
  } finally {
    mediaLoading.value = false;
  }
};

const onMediaFileSelected = (e) => {
  const file = e.target.files?.[0] || null;
  selectedMediaFile.value = file;
};

const uploadFileToDrive = async (file, customName = '', isPublic = true) => {
  const token = getToken();
  if (!token) throw new Error('Sesi login tidak ditemukan.');
  const maxBytes = mediaMaxUploadMb.value * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new Error(`Ukuran file melebihi batas maksimal ${mediaMaxUploadMb.value} MB.`);
  }
  const formData = new FormData();
  formData.append('file', file);
  if (customName.trim()) formData.append('name', customName.trim());
  formData.append('public', isPublic ? 'true' : 'false');

  const res = await fetch(`${API_BASE}/v1/media/upload`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Gagal upload (HTTP ${res.status})`);
  return data;
};

const uploadMediaFile = async () => {
  if (!selectedMediaFile.value || mediaUploading.value) return;
  mediaUploading.value = true;
  mediaError.value = '';
  try {
    const uploaded = await uploadFileToDrive(
      selectedMediaFile.value,
      mediaUploadName.value,
      mediaUploadPublic.value
    );
    mediaList.value = [uploaded, ...mediaList.value];
    selectedMediaFile.value = null;
    mediaUploadName.value = '';
    if (mediaFileInputRef.value) mediaFileInputRef.value.value = '';
    toast.showToast(`"${uploaded.name}" berhasil diupload ke Google Drive!`);
    await fetchActivityLogs();
  } catch (err) {
    mediaError.value = err.message || 'Gagal mengunggah file.';
  } finally {
    mediaUploading.value = false;
  }
};

const copyMediaUrl = async (url) => {
  try {
    await navigator.clipboard.writeText(url);
    toast.showToast('URL file disalin ke clipboard!');
  } catch {
    toast.showToast(url);
  }
};

const renameMediaItem = async (item) => {
  const token = getToken();
  if (!token) return;
  const newName = window.prompt('Masukkan nama file baru:', item.name);
  if (!newName || !newName.trim() || newName.trim() === item.name) return;
  try {
    const res = await fetch(`${API_BASE}/v1/media/${encodeURIComponent(item.id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ name: newName.trim() }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    item.name = data.name || newName.trim();
    toast.showToast(`Nama file diperbarui menjadi "${item.name}".`);
    await fetchActivityLogs();
  } catch (err) {
    toast.showToast(err.message || 'Gagal mengubah nama file.');
  }
};

const deleteMediaItem = async (item) => {
  const token = getToken();
  if (!token) return;
  if (!window.confirm(`Hapus permanen "${item.name}" dari Google Drive?`)) return;
  try {
    const res = await fetch(`${API_BASE}/v1/media/${encodeURIComponent(item.id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok && res.status !== 204) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || `HTTP ${res.status}`);
    }
    mediaList.value = mediaList.value.filter((m) => m.id !== item.id);
    toast.showToast(`"${item.name}" dihapus dari Google Drive.`);
    await fetchActivityLogs();
  } catch (err) {
    toast.showToast(err.message || 'Gagal menghapus file.');
  }
};

const triggerQuickUpload = (onSuccess) => {
  quickUploadCallback = onSuccess;
  if (quickUploadInputRef.value) {
    quickUploadInputRef.value.value = '';
    quickUploadInputRef.value.click();
  }
};

const handleQuickUploadChange = async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  quickUploading.value = true;
  try {
    const uploaded = await uploadFileToDrive(file, '', true);
    if (typeof quickUploadCallback === 'function') {
      quickUploadCallback(uploaded.proxy_url);
    }
    mediaList.value = [uploaded, ...mediaList.value];
    toast.showToast(`"${uploaded.name}" diupload! Jangan lupa klik "Simpan Perubahan".`);
    await fetchActivityLogs();
  } catch (err) {
    toast.showToast(err.message || 'Gagal upload ke Google Drive.');
  } finally {
    quickUploading.value = false;
    quickUploadCallback = null;
  }
};

const logBadgeClass = (eventType) => {
  if (eventType.includes('failed') || eventType.includes('honeypot') || eventType.includes('rate_limited')) {
    return 'adm-pill-red';
  }
  if (eventType.includes('success') || eventType.includes('received') || eventType.includes('created')) {
    return 'adm-pill-emerald';
  }
  if (eventType.includes('burned') || eventType.includes('deleted') || eventType.includes('cleared')) {
    return 'adm-pill-amber';
  }
  return 'adm-pill-cyan';
};

const getToken = () => sessionStorage.getItem(TOKEN_STORAGE_KEY) || '';

const formatDate = (iso) => {
  try {
    return new Date(iso).toLocaleString('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
};

const fetchContactMessages = async () => {
  const token = getToken();
  if (!token) return;
  messagesLoading.value = true;
  messagesError.value = '';
  try {
    const res = await fetch(`${API_BASE}/v1/contact/messages`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) {
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
      isAuthenticated.value = false;
      return;
    }
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    contactMessages.value = data.messages || [];
  } catch (err) {
    messagesError.value = err.message || 'Gagal memuat pesan masuk.';
  } finally {
    messagesLoading.value = false;
  }
};

const deleteMessage = async (id) => {
  const token = getToken();
  if (!token) return;
  try {
    const res = await fetch(`${API_BASE}/v1/contact/messages/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok || res.status === 204) {
      contactMessages.value = contactMessages.value.filter((m) => m.id !== id);
    }
  } catch {
    messagesError.value = 'Gagal menghapus pesan.';
  }
};

const fetchActivityLogs = async () => {
  const token = getToken();
  if (!token) return;
  logsLoading.value = true;
  logsError.value = '';
  try {
    const qs = logFilter.value ? `?prefix=${encodeURIComponent(logFilter.value)}&limit=100` : '?limit=100';
    const res = await fetch(`${API_BASE}/v1/logs${qs}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) {
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
      isAuthenticated.value = false;
      return;
    }
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    activityLogs.value = data.logs || [];
  } catch (err) {
    logsError.value = err.message || 'Gagal memuat activity logs.';
  } finally {
    logsLoading.value = false;
  }
};

const clearActivityLogs = async () => {
  const token = getToken();
  if (!token) return;
  try {
    const res = await fetch(`${API_BASE}/v1/logs`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok || res.status === 204) {
      await fetchActivityLogs();
    }
  } catch {
    logsError.value = 'Gagal membersihkan log.';
  }
};

const fetchUsers = async () => {
  const token = getToken();
  if (!token) return;
  usersLoading.value = true;
  try {
    const res = await fetch(`${API_BASE}/v1/users`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return;
    const data = await res.json();
    usersList.value = (data.users || []).map((u) => ({
      ...u,
      permissions: {
        mock_read: Boolean(u.permissions?.mock_read),
        mock_edit: Boolean(u.permissions?.mock_edit),
        mock_delete: Boolean(u.permissions?.mock_delete),
        mock_restart: Boolean(u.permissions?.mock_restart),
        mock_logs: Boolean(u.permissions?.mock_logs),
      },
    }));
  } finally {
    usersLoading.value = false;
  }
};

const createNewUser = async () => {
  const token = getToken();
  if (!token || userCreating.value) return;
  userCreating.value = true;
  userFormError.value = '';
  try {
    const res = await fetch(`${API_BASE}/v1/users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        username: newUser.username.trim(),
        password: newUser.password,
        role: newUser.role,
        permissions: { ...newUser.permissions },
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Gagal membuat user (HTTP ${res.status})`);
    }
    toast.showToast(`User @${data.username} berhasil dibuat!`);
    newUser.username = '';
    newUser.password = '';
    newUser.role = 'mock_user';
    newUser.permissions = {
      mock_read: true,
      mock_edit: true,
      mock_delete: false,
      mock_restart: false,
      mock_logs: true,
    };
    await Promise.all([fetchUsers(), fetchActivityLogs()]);
  } catch (err) {
    userFormError.value = err.message || 'Gagal membuat user.';
  } finally {
    userCreating.value = false;
  }
};

const saveUserPermissions = async (user) => {
  const token = getToken();
  if (!token) return;
  try {
    const res = await fetch(`${API_BASE}/v1/users/${user.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        role: user.role,
        permissions: { ...user.permissions },
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Gagal menyimpan izin.');
    toast.showToast(`Izin akses @${user.username} berhasil diperbarui!`);
    await fetchActivityLogs();
  } catch (err) {
    toast.showToast(err.message || 'Gagal memperbarui izin user.');
  }
};

const deleteUserItem = async (user) => {
  const token = getToken();
  if (!token) return;
  if (!window.confirm(`Hapus user @${user.username}?`)) return;
  try {
    const res = await fetch(`${API_BASE}/v1/users/${user.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok && res.status !== 204) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Gagal menghapus user.');
    }
    usersList.value = usersList.value.filter((u) => u.id !== user.id);
    toast.showToast(`User @${user.username} berhasil dihapus.`);
    await fetchActivityLogs();
  } catch (err) {
    toast.showToast(err.message || 'Gagal menghapus user.');
  }
};

const slugifyDoc = (str) =>
  String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const renderDocPreview = (md) => DOMPurify.sanitize(marked.parse(md || '*Belum ada konten Markdown.*'));

const fetchDocsAdmin = async () => {
  const token = getToken();
  if (!token) return;
  docsLoading.value = true;
  docsError.value = '';
  try {
    const res = await fetch(`${API_BASE}/v1/docs?all=true`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    docsList.value = Array.isArray(data.items) ? data.items : [];
  } catch (err) {
    docsError.value = err.message || 'Gagal memuat daftar dokumentasi.';
  } finally {
    docsLoading.value = false;
  }
};

const openNewDocForm = () => {
  const maxOrder = docsList.value.reduce((acc, d) => Math.max(acc, d.sort_order || 0), 0);
  Object.assign(docForm, {
    id: null,
    slug: '',
    title: '',
    category: 'Umum',
    badge: 'DOC',
    summary: '',
    content_md: '',
    sort_order: maxOrder + 10,
    published: true,
  });
  docSlugTouched.value = false;
  docPreviewMode.value = false;
  docFormOpen.value = true;
  docsError.value = '';
};

const openEditDocForm = (doc) => {
  Object.assign(docForm, {
    id: doc.id,
    slug: doc.slug,
    title: doc.title,
    category: doc.category || 'Umum',
    badge: doc.badge || 'DOC',
    summary: doc.summary || '',
    content_md: doc.content_md || '',
    sort_order: doc.sort_order ?? 0,
    published: Boolean(doc.published),
  });
  docSlugTouched.value = true;
  docPreviewMode.value = false;
  docFormOpen.value = true;
  docsError.value = '';
};

const closeDocForm = () => {
  docFormOpen.value = false;
};

const onDocTitleInput = () => {
  if (!docForm.id && !docSlugTouched.value) {
    docForm.slug = slugifyDoc(docForm.title);
  }
};

const saveDocSection = async () => {
  const token = getToken();
  if (!token) return;
  if (!docForm.title.trim() || !docForm.slug.trim() || !docForm.content_md.trim()) {
    docsError.value = 'Judul, slug, dan konten Markdown wajib diisi.';
    return;
  }
  docsSaving.value = true;
  docsError.value = '';
  try {
    const isEdit = Boolean(docForm.id);
    const url = isEdit ? `${API_BASE}/v1/docs/${docForm.id}` : `${API_BASE}/v1/docs`;
    const res = await fetch(url, {
      method: isEdit ? 'PUT' : 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        slug: docForm.slug.trim(),
        title: docForm.title.trim(),
        category: docForm.category.trim() || 'Umum',
        badge: docForm.badge.trim() || 'DOC',
        summary: docForm.summary.trim(),
        content_md: docForm.content_md,
        sort_order: Number(docForm.sort_order) || 0,
        published: Boolean(docForm.published),
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Gagal menyimpan (HTTP ${res.status})`);
    toast.showToast(isEdit ? 'Section dokumentasi diperbarui!' : 'Section dokumentasi ditambahkan!');
    docFormOpen.value = false;
    await Promise.all([fetchDocsAdmin(), fetchActivityLogs()]);
  } catch (err) {
    docsError.value = err.message || 'Gagal menyimpan section dokumentasi.';
  } finally {
    docsSaving.value = false;
  }
};

const toggleDocPublished = async (doc) => {
  const token = getToken();
  if (!token) return;
  try {
    const res = await fetch(`${API_BASE}/v1/docs/${doc.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        slug: doc.slug,
        title: doc.title,
        category: doc.category,
        badge: doc.badge,
        summary: doc.summary,
        content_md: doc.content_md,
        sort_order: doc.sort_order,
        published: !doc.published,
      }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    toast.showToast(!doc.published ? 'Section dipublikasikan!' : 'Section diubah menjadi Draft.');
    await fetchDocsAdmin();
  } catch (err) {
    toast.showToast(err.message || 'Gagal mengubah status publish.');
  }
};

const deleteDocSection = async (doc) => {
  const token = getToken();
  if (!token) return;
  if (!window.confirm(`Hapus section dokumentasi "${doc.title}"?`)) return;
  try {
    const res = await fetch(`${API_BASE}/v1/docs/${doc.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok && res.status !== 204) throw new Error(`HTTP ${res.status}`);
    docsList.value = docsList.value.filter((d) => d.id !== doc.id);
    toast.showToast('Section dokumentasi dihapus.');
    await fetchActivityLogs();
  } catch (err) {
    toast.showToast(err.message || 'Gagal menghapus section.');
  }
};

const resetDefaultDocs = async () => {
  const token = getToken();
  if (!token) return;
  if (!window.confirm('Reset seluruh dokumentasi di PostgreSQL ke konten default? Perubahan custom akan ditimpa.')) return;
  docsSaving.value = true;
  docsError.value = '';
  try {
    const res = await fetch(`${API_BASE}/v1/docs/reset-defaults`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    docsList.value = Array.isArray(data.items) ? data.items : [];
    toast.showToast('Dokumentasi di-reset ke konten default!');
    await fetchActivityLogs();
  } catch (err) {
    docsError.value = err.message || 'Gagal mereset dokumentasi.';
  } finally {
    docsSaving.value = false;
  }
};

const checkSession = async () => {
  authChecking.value = true;
  const token = getToken();
  if (!token) {
    isAuthenticated.value = false;
    authChecking.value = false;
    return;
  }
  try {
    const res = await fetch(`${API_BASE}/v1/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
      isAuthenticated.value = false;
    } else {
      const data = await res.json();
      if (data.role && data.role !== 'admin') {
        sessionStorage.removeItem(TOKEN_STORAGE_KEY);
        isAuthenticated.value = false;
        loginError.value = 'Akun ini tidak memiliki akses ke dashboard admin.';
        return;
      }
      adminUsername.value = data.username || 'admin';
      isAuthenticated.value = true;
      await Promise.all([
        store.loadRemoteConfig(true),
        fetchContactMessages(),
        fetchActivityLogs(),
        fetchUsers(),
        fetchDocsAdmin(),
        fetchMedia(),
        fetchPlaygroundAdmin(),
      ]);
    }
  } catch {
    isAuthenticated.value = false;
  } finally {
    authChecking.value = false;
  }
};

const handleLogin = async () => {
  loginLoading.value = true;
  loginError.value = '';
  try {
    const res = await fetch(`${API_BASE}/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: loginForm.username.trim(),
        password: loginForm.password,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Username atau password salah.');
    }
    if (data.role && data.role !== 'admin') {
      throw new Error('Akun ini tidak memiliki akses ke dashboard admin.');
    }
    sessionStorage.setItem(TOKEN_STORAGE_KEY, data.token);
    adminUsername.value = data.username || loginForm.username.trim();
    loginForm.password = '';
    isAuthenticated.value = true;
    await Promise.all([
      store.loadRemoteConfig(true),
      fetchContactMessages(),
      fetchActivityLogs(),
      fetchUsers(),
      fetchDocsAdmin(),
      fetchMedia(),
      fetchPlaygroundAdmin(),
    ]);
  } catch (err) {
    loginError.value = err.message || 'Gagal login ke server.';
  } finally {
    loginLoading.value = false;
  }
};

const handleLogout = async () => {
  const token = getToken();
  if (token) {
    fetch(`${API_BASE}/v1/auth/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    }).catch(() => {});
  }
  sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  isAuthenticated.value = false;
  adminUsername.value = '';
  contactMessages.value = [];
  activityLogs.value = [];
  usersList.value = [];
  vpsStatus.value = null;
};

onMounted(() => {
  themeStore.initTheme();
  checkSession();
});

const iconOptions = ['github', 'instagram', 'facebook', 'discord', 'linkedin', 'external'];

const uniqueId = (prefix) => `${prefix}-${Math.random().toString(36).slice(2, 9)}`;

const confirmClearSection = (sectionKey, label) => {
  if (!window.confirm(`Kosongkan seluruh isi section "${label}"? Section dan menunya akan hilang di situs publik setelah Anda klik "Simpan Perubahan".`)) {
    return;
  }
  store.clearSection(sectionKey);
  toast.showToast(`Section "${label}" dikosongkan. Klik "Simpan Perubahan" untuk menerapkan ke situs.`);
};

const addTypingRole = () => store.data.hero.typingRoles.push('');
const removeTypingRole = (index) => store.data.hero.typingRoles.splice(index, 1);

const addHeroStat = () => store.data.hero.stats.push({ number: '', label: '' });
const removeHeroStat = (index) => store.data.hero.stats.splice(index, 1);

const addFloatingBadge = () => {
  store.data.hero.floatingBadges.push({
    id: uniqueId('badge'),
    title: 'Badge Baru',
    sub: '',
    type: 'top-left',
    icon: 'server',
  });
};
const removeFloatingBadge = (index) => store.data.hero.floatingBadges.splice(index, 1);

const addAboutParagraph = () => store.data.about.narrativeParagraphs.push('');
const removeAboutParagraph = (index) => store.data.about.narrativeParagraphs.splice(index, 1);

const addBentoFeature = () => {
  store.data.about.bentoFeatures.push({
    id: uniqueId('feature'),
    title: 'Fitur Baru',
    desc: '',
    tags: [],
    icon: 'server',
    color: '#38bdf8',
  });
};
const removeBentoFeature = (index) => store.data.about.bentoFeatures.splice(index, 1);
const updateBentoTags = (feat, raw) => {
  feat.tags = String(raw || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
};

const addSkillCategory = () => {
  store.data.skills.categories.push({
    id: uniqueId('skill-cat'),
    title: 'Kategori Baru',
    icon: 'code',
    skills: [{ name: 'Teknologi Baru', badge: '' }],
  });
};
const removeSkillCategory = (index) => store.data.skills.categories.splice(index, 1);
const addSkillItem = (cat) => {
  if (!Array.isArray(cat.skills)) cat.skills = [];
  cat.skills.push({ name: '', badge: '' });
};
const removeSkillItem = (cat, index) => cat.skills.splice(index, 1);

const addSocial = () => {
  store.data.socials.push({ id: uniqueId('social'), label: '', url: '', icon: 'external' });
};
const removeSocial = (index) => store.data.socials.splice(index, 1);

const portfolioCategoryOptions = computed(() => {
  const custom = (store.data.portfolio.categories || []).filter((c) => c?.id && c.id !== 'all');
  if (custom.length > 0) return custom;
  return [
    { id: 'rust', label: 'Rust & Infra' },
    { id: 'go', label: 'Golang' },
    { id: 'java', label: 'Java' },
    { id: 'mobile', label: 'Mobile & Offline' },
    { id: 'web', label: 'Web & Frontend' },
  ];
});

const addPortfolioCategory = () => {
  store.data.portfolio.categories.push({ id: uniqueId('cat'), label: 'Kategori Baru' });
};
const removePortfolioCategory = (index) => store.data.portfolio.categories.splice(index, 1);

const addPortfolio = () => {
  store.data.portfolio.items.push({
    id: uniqueId('project'),
    title: 'Project Baru',
    description: '',
    image: '',
    link: '',
    category: portfolioCategoryOptions.value[0]?.id || 'web',
    categoryLabel: '',
    tags: [],
  });
};
const removePortfolio = (index) => store.data.portfolio.items.splice(index, 1);
const updateItemTags = (item, raw) => {
  item.tags = String(raw || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
};

const addBlog = () => {
  store.data.blog.items.push({
    id: uniqueId('blog'),
    title: 'Judul Baru',
    category: 'Programming',
    readTime: '5 menit baca',
    label: 'Rekomendasi',
    description: '',
    image: '',
    link: '',
  });
};
const removeBlog = (index) => store.data.blog.items.splice(index, 1);

const addNavLink = () => {
  store.data.navLinks.push({
    id: uniqueId('nav'),
    label: 'Menu Baru',
    href: '',
    to: '',
    children: [],
  });
};
const removeNavLink = (index) => store.data.navLinks.splice(index, 1);
const moveNavLink = (index, delta) => {
  const target = index + delta;
  if (target < 0 || target >= store.data.navLinks.length) return;
  const [item] = store.data.navLinks.splice(index, 1);
  store.data.navLinks.splice(target, 0, item);
};
const addNavChild = (navIndex) => {
  const item = store.data.navLinks[navIndex];
  if (!item) return;
  if (!Array.isArray(item.children)) item.children = [];
  item.children.push({
    id: uniqueId('subnav'),
    label: 'Sub-menu Baru',
    href: '',
    to: '',
  });
};
const removeNavChild = (navIndex, childIndex) => {
  const item = store.data.navLinks[navIndex];
  if (!item || !Array.isArray(item.children)) return;
  item.children.splice(childIndex, 1);
};

const addField = () => {
  store.data.contact.fields.push({
    id: uniqueId('field'),
    label: 'Field Baru',
    name: 'field_baru',
    type: 'text',
    placeholder: '',
    required: false,
  });
};
const removeField = (index) => store.data.contact.fields.splice(index, 1);

const saveSiteConfig = async () => {
  const token = getToken();
  if (!token || savingConfig.value) return;
  savingConfig.value = true;
  try {
    await store.saveRemoteConfig(token);
    toast.showToast('Perubahan berhasil disimpan ke server dan langsung live!');
    await fetchActivityLogs();
  } catch (err) {
    toast.showToast(err.message || 'Gagal menyimpan perubahan.');
  } finally {
    savingConfig.value = false;
  }
};

const resetSite = async () => {
  const token = getToken();
  if (!token || savingConfig.value) return;
  if (!window.confirm('Reset seluruh konten situs ke default bawaan?')) return;
  savingConfig.value = true;
  try {
    await store.resetRemoteConfig(token);
    toast.showToast('Konten situs berhasil di-reset ke default.');
    await fetchActivityLogs();
  } catch (err) {
    toast.showToast(err.message || 'Gagal mereset konfigurasi.');
  } finally {
    savingConfig.value = false;
  }
};
</script>

<style scoped>
.admin-wrapper {
  background-color: var(--bg-base);
  background-image: var(--bg-gradient);
  background-attachment: fixed;
  color: var(--text-main);
  transition: background-color var(--transition-normal), color var(--transition-normal);
}

/* Header */
.adm-header {
  position: sticky;
  top: 0;
  z-index: 30;
  background: var(--bg-surface-card);
  border-bottom: 1px solid var(--border-subtle);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
}

.adm-header-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 14px;
  padding-bottom: 14px;
}

.adm-header-left {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.adm-brand {
  font-size: 1.15rem;
  font-weight: 800;
  color: var(--text-main);
  letter-spacing: -0.02em;
}

.adm-dot {
  color: var(--accent-cyan);
}

.adm-brand-sub {
  color: var(--text-muted);
  font-weight: 600;
}

.adm-divider {
  color: var(--text-dim);
}

.adm-page-label {
  font-size: 0.92rem;
  font-weight: 600;
  color: var(--text-muted);
}

.adm-user-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
  background: rgba(16, 185, 129, 0.12);
  border: 1px solid rgba(16, 185, 129, 0.3);
  color: var(--accent-emerald);
}

.adm-online-dot {
  width: 6px;
  height: 6px;
  border-radius: 9999px;
  background: var(--accent-emerald);
}

.adm-header-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

/* Main */
.adm-main {
  padding-top: 28px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* KPI Strip */
.adm-stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.adm-stat-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
  padding: 18px 20px;
  border-radius: var(--radius-md);
  background: var(--bg-surface-card);
  border: 1px solid var(--border-subtle);
  box-shadow: var(--shadow-subtle);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  cursor: pointer;
  transition: border-color var(--transition-fast), transform var(--transition-fast);
}

.adm-stat-card:hover,
.adm-stat-card.active {
  border-color: var(--border-hover);
  transform: translateY(-2px);
}

.adm-stat-label {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.adm-stat-value {
  font-family: var(--font-mono);
  font-size: 1.75rem;
  font-weight: 800;
  color: var(--text-main);
  margin: 4px 0 2px;
  line-height: 1.1;
}

.adm-stat-hint {
  font-size: 0.78rem;
  color: var(--text-dim);
}

/* Tabs */
.adm-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 6px;
  border-radius: var(--radius-md);
  background: var(--bg-surface-card);
  border: 1px solid var(--border-subtle);
  backdrop-filter: blur(12px);
}

.adm-tab-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 16px;
  border-radius: var(--radius-sm);
  font-size: 0.86rem;
  font-weight: 600;
  color: var(--text-muted);
  background: transparent;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.adm-tab-btn:hover {
  color: var(--text-main);
  background: var(--bg-surface-elevated);
}

.adm-tab-btn.active {
  color: var(--accent-cyan);
  background: rgba(56, 189, 248, 0.12);
  border: 1px solid rgba(56, 189, 248, 0.3);
}

.adm-tab-badge {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  padding: 1px 7px;
  border-radius: 9999px;
  background: var(--bg-surface-elevated);
  color: var(--text-main);
}

/* Cards & Sections */
.adm-card {
  background: var(--bg-surface-card);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-elevated);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
}

.adm-section {
  padding: 24px;
}

.adm-subcard {
  padding: 18px;
  border-radius: var(--radius-md);
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
}

.adm-section-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
}

.adm-section-title {
  font-size: 1.2rem;
  font-weight: 700;
  color: var(--text-main);
}

.adm-section-sub {
  font-size: 0.84rem;
  color: var(--text-muted);
  margin-top: 2px;
}

.adm-subsection {
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid var(--border-subtle);
}

.adm-title {
  color: var(--text-main);
}

.adm-muted {
  color: var(--text-muted);
}

.adm-item-title {
  font-size: 1rem;
  font-weight: 700;
  color: var(--text-main);
}

.adm-back-link {
  color: var(--text-muted);
}

.adm-back-link:hover {
  color: var(--accent-cyan);
}

.adm-link {
  color: var(--accent-cyan);
  font-weight: 500;
}

.adm-link:hover {
  text-decoration: underline;
}

.adm-mono {
  font-family: var(--font-mono);
}

/* Layouts */
.adm-stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.adm-stack-lg {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.adm-grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.adm-grid-3 {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.adm-span-2 {
  grid-column: span 2 / span 2;
}

.adm-span-3 {
  grid-column: span 3 / span 3;
}

.adm-inline-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.adm-inline-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.adm-select-compact {
  width: auto;
  padding: 0.45rem 0.75rem;
  font-size: 0.8rem;
}

/* Messages */
.adm-msg-top {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.adm-msg-title-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.adm-meta-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-top: 4px;
  font-size: 0.78rem;
  color: var(--text-muted);
}

.adm-msg-body {
  margin-top: 12px;
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  background: var(--bg-input);
  border: 1px solid var(--border-subtle);
  color: var(--text-main);
  font-size: 0.9rem;
  line-height: 1.6;
  white-space: pre-wrap;
}

/* Logs */
.adm-log-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 520px;
  overflow-y: auto;
  padding-right: 4px;
}

.adm-log-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  border-radius: var(--radius-sm);
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
  font-size: 0.82rem;
}

.adm-log-left {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.adm-log-detail {
  color: var(--text-main);
}

.adm-log-right {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  font-size: 0.74rem;
  color: var(--text-muted);
}

/* Pills & Alerts */
.adm-pill {
  display: inline-flex;
  align-items: center;
  padding: 2px 9px;
  border-radius: 9999px;
  font-size: 0.72rem;
  font-weight: 600;
}

.adm-pill-emerald {
  background: rgba(16, 185, 129, 0.14);
  color: #10b981;
}

.adm-pill-amber {
  background: rgba(245, 158, 11, 0.15);
  color: #d97706;
}

.adm-pill-red {
  background: rgba(239, 68, 68, 0.14);
  color: #ef4444;
}

.adm-pill-cyan {
  background: rgba(14, 165, 233, 0.14);
  color: #0284c7;
}

.adm-alert-error {
  padding: 11px 14px;
  border-radius: var(--radius-sm);
  background: rgba(239, 68, 68, 0.12);
  border: 1px solid rgba(239, 68, 68, 0.35);
  color: #ef4444;
  font-size: 0.86rem;
}

.adm-empty {
  padding: 36px 16px;
  border-radius: var(--radius-md);
  border: 1px dashed var(--border-subtle);
  text-align: center;
  font-size: 0.88rem;
  color: var(--text-muted);
}

/* Buttons */
.adm-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 7px 14px;
  border-radius: var(--radius-sm);
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition-fast);
  border: 1px solid transparent;
}

.adm-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.adm-btn-xs {
  padding: 5px 11px;
  font-size: 0.76rem;
}

.adm-btn-ghost {
  background: var(--bg-surface-elevated);
  border-color: var(--border-subtle);
  color: var(--text-main);
}

.adm-btn-ghost:hover {
  border-color: var(--border-hover);
  color: var(--accent-cyan);
}

.adm-btn-accent {
  background: rgba(14, 165, 233, 0.14);
  border-color: rgba(14, 165, 233, 0.35);
  color: var(--accent-cyan-dark);
}

:root .adm-btn-accent {
  color: var(--accent-cyan);
}

[data-theme="light"] .adm-btn-accent {
  color: #0284c7;
}

.adm-btn-accent:hover {
  background: rgba(14, 165, 233, 0.22);
}

.adm-btn-danger-outline {
  background: rgba(239, 68, 68, 0.08);
  border-color: rgba(239, 68, 68, 0.35);
  color: #ef4444;
}

.adm-btn-danger-outline:hover {
  background: rgba(239, 68, 68, 0.16);
}

.adm-btn-primary {
  background: linear-gradient(135deg, #0ea5e9, #0284c7);
  color: #ffffff;
  border-color: transparent;
  box-shadow: 0 4px 14px -2px rgba(14, 165, 233, 0.4);
}

.adm-btn-primary:hover {
  filter: brightness(1.08);
}

.adm-btn-solid {
  background: var(--text-main);
  color: var(--bg-base);
}

.adm-btn-solid:hover {
  opacity: 0.9;
}

.adm-checkbox-label {
  display: inline-flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 0.84rem;
  color: var(--text-main);
  cursor: pointer;
}

.adm-perm-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 10px 16px;
}

.adm-perm-desc {
  display: block;
  font-size: 0.75rem;
  color: var(--text-muted);
  font-weight: 400;
}

@media (max-width: 900px) {
  .adm-stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .adm-grid-3 {
    grid-template-columns: 1fr;
  }

  .adm-span-3 {
    grid-column: span 1 / span 1;
  }
}

@media (max-width: 640px) {
  .adm-stats-grid,
  .adm-grid-2 {
    grid-template-columns: 1fr;
  }

  .adm-span-2 {
    grid-column: span 1 / span 1;
  }

  .adm-section {
    padding: 18px 14px;
  }
}

.adm-doc-preview {
  padding: 1rem 1.25rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-subtle);
  background: var(--bg-input);
  color: var(--text-main);
  font-size: 0.9rem;
  line-height: 1.7;
  max-height: 460px;
  overflow: auto;
}

.adm-doc-preview :deep(h3),
.adm-doc-preview :deep(h4) {
  color: var(--accent-cyan);
  font-weight: 700;
  margin: 1rem 0 0.45rem;
}

.adm-doc-preview :deep(p),
.adm-doc-preview :deep(li) {
  color: var(--text-muted);
}

.adm-doc-preview :deep(ul),
.adm-doc-preview :deep(ol) {
  margin: 0.4rem 0 0.85rem 1.25rem;
}

.adm-doc-preview :deep(pre) {
  padding: 0.85rem 1rem;
  border-radius: 8px;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  overflow-x: auto;
  font-family: var(--font-mono);
  font-size: 0.82rem;
  margin: 0.75rem 0;
}

.adm-doc-preview :deep(code) {
  font-family: var(--font-mono);
  color: var(--accent-cyan);
}

.adm-doc-preview :deep(table) {
  width: 100%;
  border-collapse: collapse;
  margin: 0.75rem 0;
  font-size: 0.84rem;
}

.adm-doc-preview :deep(th),
.adm-doc-preview :deep(td) {
  padding: 0.5rem 0.7rem;
  border: 1px solid var(--border-subtle);
  text-align: left;
}

/* Media Drive Grid */
.adm-media-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 14px;
}

.adm-media-card {
  display: flex;
  flex-direction: column;
  padding: 0;
  overflow: hidden;
}

.adm-media-preview {
  height: 150px;
  background: var(--bg-input);
  border-bottom: 1px solid var(--border-subtle);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.adm-media-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.adm-media-file-icon {
  padding: 10px 18px;
  border-radius: var(--radius-sm);
  background: rgba(56, 189, 248, 0.14);
  border: 1px solid rgba(56, 189, 248, 0.35);
  color: var(--accent-cyan);
  font-weight: 700;
  font-size: 0.9rem;
}

.adm-media-body {
  padding: 14px;
}

.adm-truncate {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.adm-pg-user-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.adm-pg-avatar {
  width: 40px;
  height: 40px;
  border-radius: 9999px;
  object-fit: cover;
  border: 1px solid var(--border-subtle);
  flex-shrink: 0;
}

.adm-pg-avatar-xs {
  width: 24px;
  height: 24px;
  border-radius: 9999px;
  object-fit: cover;
  border: 1px solid var(--border-subtle);
  flex-shrink: 0;
}

.adm-pg-avatar-fallback {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(56, 189, 248, 0.16);
  color: var(--accent-cyan);
  font-weight: 700;
  font-size: 0.85rem;
}

.adm-pg-stats-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.85rem;
  padding-top: 0.75rem;
  border-top: 1px solid var(--border-subtle);
}

.adm-pg-drawer {
  margin-top: 0.75rem;
  padding: 0.85rem;
  border-radius: var(--radius-sm);
  background: var(--bg-input);
  border: 1px solid var(--border-subtle);
}

.adm-pg-chip-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.adm-pg-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.3rem 0.6rem;
  border-radius: 9999px;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  font-size: 0.78rem;
}

.adm-pg-comment-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.6rem 0.75rem;
  border-radius: var(--radius-sm);
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
}

.adm-pg-users-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.adm-pg-pagination {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--border-subtle);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

@media (max-width: 860px) {
  .adm-pg-users-grid {
    grid-template-columns: 1fr;
  }
}

.adm-vps-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.adm-vps-big {
  font-size: 1.75rem;
  font-weight: 800;
  line-height: 1.2;
  margin-bottom: 0.45rem;
}

.adm-vps-bar {
  height: 7px;
  width: 100%;
  border-radius: 9999px;
  background: var(--bg-input);
  border: 1px solid var(--border-subtle);
  overflow: hidden;
}

.adm-vps-bar-fill {
  height: 100%;
  border-radius: 9999px;
  transition: width 260ms ease;
}

.adm-vps-bar-ok {
  background: linear-gradient(90deg, #10b981, #38bdf8);
}

.adm-vps-bar-warn {
  background: linear-gradient(90deg, #f59e0b, #fb923c);
}

.adm-vps-bar-danger {
  background: linear-gradient(90deg, #ef4444, #f97316);
}

@media (max-width: 1024px) {
  .adm-vps-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .adm-vps-grid {
    grid-template-columns: 1fr;
  }
}
</style>
