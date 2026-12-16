<template>
  <div class="admin-wrapper relative min-h-screen selection:bg-cyan-500 selection:text-white">
    <AmbientBackground />

    <!-- Checking Session -->
    <div v-if="authChecking" class="relative z-10 flex min-h-screen items-center justify-center px-4">
      <div class="text-center">
        <p class="text-sm text-slate-400">Memeriksa sesi login...</p>
      </div>
    </div>

    <!-- Login Gate -->
    <div v-else-if="!isAuthenticated" class="relative z-10 flex min-h-screen items-center justify-center px-4 py-12">
      <div class="login-card w-full max-w-md rounded-2xl p-8">
        <div class="mb-6 text-center">
          <h1 class="login-title text-2xl font-bold">Login</h1>
          <p class="login-subtitle mt-1 text-sm">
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

          <div
            v-if="loginError"
            class="rounded-lg border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-400"
          >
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
          <RouterLink to="/" class="login-back-link text-sm transition">
            ← Kembali ke Beranda
          </RouterLink>
        </div>
      </div>
    </div>

    <!-- Authenticated Dashboard -->
    <template v-else>
      <div class="relative z-10 min-h-screen text-white">
      <header class="border-b border-slate-700 bg-slate-950/70 py-5 backdrop-blur">
        <div class="container flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <h1 class="text-2xl font-bold">Dashboard Admin</h1>
            <span class="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
              @{{ adminUsername }}
            </span>
          </div>
          <div class="flex flex-wrap items-center gap-3">
            <RouterLink
              to="/"
              class="rounded-lg border border-primary px-4 py-2 text-sm font-semibold text-primary transition hover:bg-primary hover:text-white"
            >
              Lihat Situs
            </RouterLink>
            <button
              type="button"
              class="rounded-lg border border-red-400 px-4 py-2 text-sm font-semibold text-red-300 transition hover:bg-red-500/20"
              @click="resetSite"
            >
              Reset Default
            </button>
            <button
              type="button"
              class="rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-slate-400 hover:text-white"
              @click="handleLogout"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main class="container space-y-12 py-10">
        <!-- Inbox Pesan Kontak (PostgreSQL) -->
        <section class="rounded-2xl border border-slate-700/80 bg-slate-800/70 p-6 shadow-lg shadow-slate-900/40">
          <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 class="text-xl font-semibold">
                Pesan Masuk
                <span class="ml-2 rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-xs font-semibold text-cyan-300">
                  {{ contactMessages.length }}
                </span>
              </h2>
              <p class="mt-0.5 text-xs text-slate-400">
                Data langsung dari PostgreSQL VPS (api.idebox.my.id/v1/contact/messages)
              </p>
            </div>
            <button
              type="button"
              :disabled="messagesLoading"
              class="rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-4 py-2 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/20 disabled:opacity-50"
              @click="fetchContactMessages"
            >
              {{ messagesLoading ? 'Memuat...' : 'Muat Ulang Pesan' }}
            </button>
          </div>

          <div
            v-if="messagesError"
            class="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300"
          >
            {{ messagesError }}
          </div>

          <div
            v-if="!messagesLoading && contactMessages.length === 0"
            class="rounded-xl border border-dashed border-slate-700 py-10 text-center text-sm text-slate-400"
          >
            Belum ada pesan kontak yang masuk.
          </div>

          <div v-else class="space-y-4">
            <article
              v-for="msg in contactMessages"
              :key="msg.id"
              class="rounded-xl border border-slate-700/80 bg-slate-900/60 p-4"
            >
              <div class="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div class="flex flex-wrap items-center gap-2">
                    <h3 class="font-semibold text-white">{{ msg.nama }}</h3>
                    <span
                      class="rounded-full px-2 py-0.5 text-[11px] font-semibold"
                      :class="msg.telegram_sent ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'"
                    >
                      {{ msg.telegram_sent ? 'Telegram Terkirim' : 'Telegram Pending' }}
                    </span>
                  </div>
                  <div class="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
                    <a :href="`mailto:${msg.email}`" class="text-cyan-300 hover:underline">{{ msg.email }}</a>
                    <span>{{ msg.telepon }}</span>
                    <span class="font-mono">IP: {{ msg.remote_ip }}</span>
                    <span>{{ formatDate(msg.created_at) }}</span>
                  </div>
                </div>
                <button
                  type="button"
                  class="rounded-md border border-red-500/40 px-2.5 py-1 text-xs font-semibold text-red-300 transition hover:bg-red-500/20"
                  @click="deleteMessage(msg.id)"
                >
                  Hapus
                </button>
              </div>
              <p class="mt-3 whitespace-pre-wrap rounded-lg bg-slate-950/60 p-3 text-sm text-slate-200">
                {{ msg.pesan }}
              </p>
            </article>
          </div>
        </section>

        <!-- Activity & Security Logs (PostgreSQL) -->
        <section class="rounded-2xl border border-slate-700/80 bg-slate-800/70 p-6 shadow-lg shadow-slate-900/40">
          <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 class="text-xl font-semibold">
                Activity &amp; Security Logs
                <span class="ml-2 rounded-full bg-purple-500/15 px-2.5 py-0.5 text-xs font-semibold text-purple-300">
                  {{ activityLogs.length }}
                </span>
              </h2>
              <p class="mt-0.5 text-xs text-slate-400">
                Audit log login, pesan kontak, anti-spam, &amp; burn secret (maks 500 log terbaru)
              </p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <select
                v-model="logFilter"
                class="rounded-lg border border-slate-600 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:border-cyan-400 focus:outline-none"
                @change="fetchActivityLogs"
              >
                <option value="">Semua Event</option>
                <option value="auth.">Auth (Login/Logout)</option>
                <option value="contact.">Contact &amp; Anti-Spam</option>
                <option value="secret.">Burn Secret</option>
              </select>
              <button
                type="button"
                :disabled="logsLoading"
                class="rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/20 disabled:opacity-50"
                @click="fetchActivityLogs"
              >
                {{ logsLoading ? 'Memuat...' : 'Muat Ulang' }}
              </button>
              <button
                type="button"
                :disabled="logsLoading || activityLogs.length === 0"
                class="rounded-lg border border-red-500/40 px-3 py-1.5 text-xs font-semibold text-red-300 transition hover:bg-red-500/20 disabled:opacity-40"
                @click="clearActivityLogs"
              >
                Bersihkan Log
              </button>
            </div>
          </div>

          <div
            v-if="logsError"
            class="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300"
          >
            {{ logsError }}
          </div>

          <div
            v-if="!logsLoading && activityLogs.length === 0"
            class="rounded-xl border border-dashed border-slate-700 py-8 text-center text-sm text-slate-400"
          >
            Belum ada activity log yang tercatat.
          </div>

          <div v-else class="max-h-96 space-y-2 overflow-y-auto pr-1">
            <div
              v-for="log in activityLogs"
              :key="log.id"
              class="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-700/70 bg-slate-900/60 px-3.5 py-2.5 text-xs"
            >
              <div class="flex flex-wrap items-center gap-2">
                <span
                  class="rounded px-2 py-0.5 font-mono text-[11px] font-semibold"
                  :class="logBadgeClass(log.event_type)"
                >
                  {{ log.event_type }}
                </span>
                <span class="text-slate-200">{{ log.detail }}</span>
              </div>
              <div class="flex flex-wrap items-center gap-3 font-mono text-[11px] text-slate-400">
                <span>by {{ log.actor }}</span>
                <span v-if="log.remote_ip && log.remote_ip !== '-'">IP: {{ log.remote_ip }}</span>
                <span>{{ formatDate(log.created_at) }}</span>
              </div>
            </div>
          </div>
        </section>

        <section class="rounded-2xl bg-slate-800/70 p-6 shadow-lg shadow-slate-900/40">
        <h2 class="mb-4 text-xl font-semibold">Hero</h2>
        <div class="grid gap-4 md:grid-cols-2">
          <div>
            <label class="text-sm font-semibold text-slate-300">Sapaan</label>
            <input v-model="store.data.hero.greeting" type="text" class="admin-input" />
          </div>
          <div>
            <label class="text-sm font-semibold text-slate-300">Nama</label>
            <input v-model="store.data.hero.name" type="text" class="admin-input" />
          </div>
          <div class="md:col-span-2">
            <label class="text-sm font-semibold text-slate-300">Deskripsi</label>
            <textarea v-model="store.data.hero.description" rows="3" class="admin-input"></textarea>
          </div>
          <div>
            <label class="text-sm font-semibold text-slate-300">Link CTA</label>
            <input v-model="store.data.hero.cta.href" type="url" class="admin-input" />
          </div>
          <div>
            <label class="text-sm font-semibold text-slate-300">Teks CTA</label>
            <input v-model="store.data.hero.cta.text" type="text" class="admin-input" />
          </div>
          <div>
            <label class="text-sm font-semibold text-slate-300">Gambar Hero</label>
            <input v-model="store.data.hero.heroImage" type="text" class="admin-input" />
          </div>
          <div>
            <label class="text-sm font-semibold text-slate-300">Warna Blob</label>
            <input v-model="store.data.hero.backgroundShapeColor" type="color" class="admin-input h-11" />
          </div>
        </div>
        <div class="mt-6">
          <h3 class="mb-3 text-lg font-semibold">Role</h3>
          <div class="space-y-3">
            <div v-for="(role, index) in store.data.hero.roles" :key="`role-${index}`" class="flex items-center gap-3">
              <input v-model="store.data.hero.roles[index]" type="text" class="admin-input flex-1" />
              <button type="button" class="rounded-md border border-red-400 px-3 py-2 text-xs uppercase tracking-wide text-red-300" @click="removeRole(index)">
                Hapus
              </button>
            </div>
            <button type="button" class="rounded-md border border-primary px-3 py-2 text-xs font-semibold uppercase tracking-wide text-primary" @click="addRole">
              Tambah Role
            </button>
          </div>
        </div>
      </section>

      <section class="rounded-2xl bg-slate-800/70 p-6 shadow-lg shadow-slate-900/40">
        <h2 class="mb-4 text-xl font-semibold">Tentang Saya</h2>
        <div class="grid gap-4 md:grid-cols-2">
          <div>
            <label class="text-sm font-semibold text-slate-300">Judul</label>
            <input v-model="store.data.about.title" type="text" class="admin-input" />
          </div>
          <div>
            <label class="text-sm font-semibold text-slate-300">Sub Judul</label>
            <input v-model="store.data.about.heading" type="text" class="admin-input" />
          </div>
          <div class="md:col-span-2">
            <label class="text-sm font-semibold text-slate-300">Deskripsi</label>
            <textarea v-model="store.data.about.description" rows="4" class="admin-input"></textarea>
          </div>
          <div>
            <label class="text-sm font-semibold text-slate-300">Judul Ajakan</label>
            <input v-model="store.data.about.friendTitle" type="text" class="admin-input" />
          </div>
          <div class="md:col-span-2">
            <label class="text-sm font-semibold text-slate-300">Deskripsi Ajakan</label>
            <textarea v-model="store.data.about.friendDescription" rows="3" class="admin-input"></textarea>
          </div>
        </div>
      </section>

      <section class="rounded-2xl bg-slate-800/70 p-6 shadow-lg shadow-slate-900/40">
        <div class="flex items-center justify-between">
          <h2 class="text-xl font-semibold">Sosial Media</h2>
          <button type="button" class="rounded-md border border-primary px-3 py-2 text-xs font-semibold uppercase tracking-wide text-primary" @click="addSocial">
            Tambah Sosial
          </button>
        </div>
        <div class="mt-4 space-y-4">
          <div v-for="(social, index) in store.data.socials" :key="social.id" class="rounded-xl bg-slate-900/40 p-4">
            <div class="grid gap-4 md:grid-cols-3">
              <div>
                <label class="text-sm font-semibold text-slate-300">Label</label>
                <input v-model="social.label" type="text" class="admin-input" />
              </div>
              <div>
                <label class="text-sm font-semibold text-slate-300">URL</label>
                <input v-model="social.url" type="url" class="admin-input" />
              </div>
              <div>
                <label class="text-sm font-semibold text-slate-300">Ikon</label>
                <select v-model="social.icon" class="admin-input">
                  <option v-for="option in iconOptions" :key="option" :value="option">{{ option }}</option>
                </select>
              </div>
            </div>
            <button type="button" class="mt-3 rounded-md border border-red-400 px-3 py-2 text-xs uppercase tracking-wide text-red-300" @click="removeSocial(index)">
              Hapus Sosial
            </button>
          </div>
        </div>
      </section>

      <section class="rounded-2xl bg-slate-800/70 p-6 shadow-lg shadow-slate-900/40">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-xl font-semibold">Portfolio</h2>
            <p class="text-sm text-slate-400">Atur project yang tampil di halaman utama.</p>
          </div>
          <button type="button" class="rounded-md border border-primary px-3 py-2 text-xs font-semibold uppercase tracking-wide text-primary" @click="addPortfolio">
            Tambah Project
          </button>
        </div>
        <div class="mt-4 space-y-4">
          <div v-for="(item, index) in store.data.portfolio.items" :key="item.id || index" class="rounded-xl bg-slate-900/40 p-4">
            <div class="grid gap-4 md:grid-cols-2">
              <div>
                <label class="text-sm font-semibold text-slate-300">Judul</label>
                <input v-model="item.title" type="text" class="admin-input" />
              </div>
              <div>
                <label class="text-sm font-semibold text-slate-300">URL</label>
                <input v-model="item.link" type="url" class="admin-input" />
              </div>
              <div class="md:col-span-2">
                <label class="text-sm font-semibold text-slate-300">Deskripsi</label>
                <textarea v-model="item.description" rows="3" class="admin-input"></textarea>
              </div>
              <div>
                <label class="text-sm font-semibold text-slate-300">Kategori</label>
                <select v-model="item.category" class="admin-input">
                  <option value="java">Java</option>
                  <option value="go">Golang</option>
                  <option value="mobile">Mobile (React Native)</option>
                  <option value="web">Web & API</option>
                </select>
              </div>
              <div class="md:col-span-2">
                <label class="text-sm font-semibold text-slate-300">Gambar</label>
                <input v-model="item.image" type="text" class="admin-input" />
              </div>
            </div>
            <button type="button" class="mt-3 rounded-md border border-red-400 px-3 py-2 text-xs uppercase tracking-wide text-red-300" @click="removePortfolio(index)">
              Hapus Project
            </button>
          </div>
        </div>
      </section>

      <section class="rounded-2xl bg-slate-800/70 p-6 shadow-lg shadow-slate-900/40">
        <div class="flex items-center justify-between">
          <h2 class="text-xl font-semibold">Clients</h2>
          <button type="button" class="rounded-md border border-primary px-3 py-2 text-xs font-semibold uppercase tracking-wide text-primary" @click="addClient">
            Tambah Client
          </button>
        </div>
        <div class="mt-4 space-y-4">
          <div v-for="(client, index) in store.data.clients.items" :key="client.id || index" class="rounded-xl bg-slate-900/40 p-4">
            <div class="grid gap-4 md:grid-cols-3">
              <div>
                <label class="text-sm font-semibold text-slate-300">Nama</label>
                <input v-model="client.name" type="text" class="admin-input" />
              </div>
              <div>
                <label class="text-sm font-semibold text-slate-300">URL</label>
                <input v-model="client.url" type="url" class="admin-input" />
              </div>
              <div>
                <label class="text-sm font-semibold text-slate-300">Logo</label>
                <input v-model="client.logo" type="text" class="admin-input" />
              </div>
            </div>
            <button type="button" class="mt-3 rounded-md border border-red-400 px-3 py-2 text-xs uppercase tracking-wide text-red-300" @click="removeClient(index)">
              Hapus Client
            </button>
          </div>
        </div>
      </section>

      <section class="rounded-2xl bg-slate-800/70 p-6 shadow-lg shadow-slate-900/40">
        <div class="flex items-center justify-between">
          <h2 class="text-xl font-semibold">Blog</h2>
          <button type="button" class="rounded-md border border-primary px-3 py-2 text-xs font-semibold uppercase tracking-wide text-primary" @click="addBlog">
            Tambah Tulisan
          </button>
        </div>
        <div class="mt-4 space-y-4">
          <div v-for="(post, index) in store.data.blog.items" :key="post.id || index" class="rounded-xl bg-slate-900/40 p-4">
            <div class="grid gap-4 md:grid-cols-2">
              <div>
                <label class="text-sm font-semibold text-slate-300">Judul</label>
                <input v-model="post.title" type="text" class="admin-input" />
              </div>
              <div>
                <label class="text-sm font-semibold text-slate-300">URL</label>
                <input v-model="post.link" type="url" class="admin-input" />
              </div>
              <div class="md:col-span-2">
                <label class="text-sm font-semibold text-slate-300">Ringkasan</label>
                <textarea v-model="post.description" rows="3" class="admin-input"></textarea>
              </div>
              <div class="md:col-span-2">
                <label class="text-sm font-semibold text-slate-300">Gambar</label>
                <input v-model="post.image" type="text" class="admin-input" />
              </div>
            </div>
            <button type="button" class="mt-3 rounded-md border border-red-400 px-3 py-2 text-xs uppercase tracking-wide text-red-300" @click="removeBlog(index)">
              Hapus Tulisan
            </button>
          </div>
        </div>
        <div class="mt-6">
          <h3 class="mb-3 text-lg font-semibold">Kategori</h3>
          <div class="space-y-3">
            <div v-for="(category, index) in store.data.blog.categories" :key="`category-${index}`" class="flex items-center gap-3">
              <input v-model="store.data.blog.categories[index]" type="text" class="admin-input flex-1" />
              <button type="button" class="rounded-md border border-red-400 px-3 py-2 text-xs uppercase tracking-wide text-red-300" @click="removeCategory(index)">
                Hapus
              </button>
            </div>
            <button type="button" class="rounded-md border border-primary px-3 py-2 text-xs font-semibold uppercase tracking-wide text-primary" @click="addCategory">
              Tambah Kategori
            </button>
          </div>
        </div>
      </section>

      <section class="rounded-2xl bg-slate-800/70 p-6 shadow-lg shadow-slate-900/40">
        <h2 class="mb-4 text-xl font-semibold">Kontak</h2>
        <div class="grid gap-4 md:grid-cols-2">
          <div class="md:col-span-2">
            <label class="text-sm font-semibold text-slate-300">Google Script URL</label>
            <input v-model="store.data.contact.scriptUrl" type="url" class="admin-input" />
          </div>
          <div>
            <label class="text-sm font-semibold text-slate-300">Judul</label>
            <input v-model="store.data.contact.title" type="text" class="admin-input" />
          </div>
          <div>
            <label class="text-sm font-semibold text-slate-300">Sub Judul</label>
            <input v-model="store.data.contact.subtitle" type="text" class="admin-input" />
          </div>
          <div class="md:col-span-2">
            <label class="text-sm font-semibold text-slate-300">Deskripsi</label>
            <textarea v-model="store.data.contact.description" rows="3" class="admin-input"></textarea>
          </div>
        </div>
        <div class="mt-6">
          <h3 class="mb-3 text-lg font-semibold">Field Formulir</h3>
          <div class="space-y-4">
            <div v-for="(field, index) in store.data.contact.fields" :key="field.id || index" class="rounded-xl bg-slate-900/40 p-4">
              <div class="grid gap-4 md:grid-cols-3">
                <div>
                  <label class="text-sm font-semibold text-slate-300">Label</label>
                  <input v-model="field.label" type="text" class="admin-input" />
                </div>
                <div>
                  <label class="text-sm font-semibold text-slate-300">Nama Field</label>
                  <input v-model="field.name" type="text" class="admin-input" />
                </div>
                <div>
                  <label class="text-sm font-semibold text-slate-300">Tipe</label>
                  <select v-model="field.type" class="admin-input">
                    <option value="text">text</option>
                    <option value="email">email</option>
                    <option value="tel">tel</option>
                    <option value="textarea">textarea</option>
                  </select>
                </div>
                <div>
                  <label class="text-sm font-semibold text-slate-300">Placeholder</label>
                  <input v-model="field.placeholder" type="text" class="admin-input" />
                </div>
                <div>
                  <label class="text-sm font-semibold text-slate-300">ID</label>
                  <input v-model="field.id" type="text" class="admin-input" />
                </div>
                <div class="flex items-center gap-2">
                  <input v-model="field.required" type="checkbox" class="h-4 w-4 rounded border-slate-600" />
                  <span class="text-sm text-slate-300">Wajib</span>
                </div>
              </div>
              <button type="button" class="mt-3 rounded-md border border-red-400 px-3 py-2 text-xs uppercase tracking-wide text-red-300" @click="removeField(index)">
                Hapus Field
              </button>
            </div>
          </div>
          <button type="button" class="mt-4 rounded-md border border-primary px-3 py-2 text-xs font-semibold uppercase tracking-wide text-primary" @click="addField">
            Tambah Field
          </button>
        </div>
      </section>

      <section class="rounded-2xl bg-slate-800/70 p-6 shadow-lg shadow-slate-900/40">
        <h2 class="mb-4 text-xl font-semibold">Footer</h2>
        <div class="grid gap-4 md:grid-cols-3">
          <div>
            <label class="text-sm font-semibold text-slate-300">Nama Brand</label>
            <input v-model="store.data.brand.name" type="text" class="admin-input" />
          </div>
          <div>
            <label class="text-sm font-semibold text-slate-300">Email</label>
            <input v-model="store.data.footer.email" type="email" class="admin-input" />
          </div>
          <div>
            <label class="text-sm font-semibold text-slate-300">Lokasi</label>
            <input v-model="store.data.footer.location" type="text" class="admin-input" />
          </div>
          <div class="md:col-span-3">
            <label class="text-sm font-semibold text-slate-300">Link Map</label>
            <input v-model="store.data.footer.mapUrl" type="text" class="admin-input" />
          </div>
        </div>
      </section>
    </main>
      </div>
    </template>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue';
import { RouterLink } from 'vue-router';
import AmbientBackground from '../components/AmbientBackground.vue';
import { useSiteStore } from '../stores/site';
import { useThemeStore } from '../stores/theme';

const API_BASE = 'https://api.idebox.my.id';
const TOKEN_STORAGE_KEY = 'idebox_admin_token';

const store = useSiteStore();
const themeStore = useThemeStore();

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

const logBadgeClass = (eventType) => {
  if (eventType.includes('failed') || eventType.includes('honeypot') || eventType.includes('rate_limited')) {
    return 'bg-red-500/15 text-red-300';
  }
  if (eventType.includes('success') || eventType.includes('received') || eventType.includes('created')) {
    return 'bg-emerald-500/15 text-emerald-300';
  }
  if (eventType.includes('burned') || eventType.includes('deleted') || eventType.includes('cleared')) {
    return 'bg-amber-500/15 text-amber-300';
  }
  return 'bg-cyan-500/15 text-cyan-300';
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
      adminUsername.value = data.username || 'admin';
      isAuthenticated.value = true;
      await Promise.all([fetchContactMessages(), fetchActivityLogs()]);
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
    sessionStorage.setItem(TOKEN_STORAGE_KEY, data.token);
    adminUsername.value = data.username || loginForm.username.trim();
    loginForm.password = '';
    isAuthenticated.value = true;
    await Promise.all([fetchContactMessages(), fetchActivityLogs()]);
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
};

onMounted(() => {
  themeStore.initTheme();
  checkSession();
});

const iconOptions = ['github', 'instagram', 'facebook', 'discord', 'linkedin', 'external'];

const uniqueId = (prefix) => `${prefix}-${Math.random().toString(36).slice(2, 9)}`;

const addRole = () => {
  store.data.hero.roles.push('');
};

const removeRole = (index) => {
  store.data.hero.roles.splice(index, 1);
};

const addSocial = () => {
  store.data.socials.push({ id: uniqueId('social'), label: '', url: '', icon: 'external' });
};

const removeSocial = (index) => {
  store.data.socials.splice(index, 1);
};

const addPortfolio = () => {
  store.data.portfolio.items.push({
    id: uniqueId('project'),
    title: 'Project Baru',
    description: '',
    image: '/img/foto/102.jpg',
    link: '#',
  });
};

const removePortfolio = (index) => {
  store.data.portfolio.items.splice(index, 1);
};

const addClient = () => {
  store.data.clients.items.push({ id: uniqueId('client'), name: 'Client Baru', url: '#', logo: '/img/clients/google.svg' });
};

const removeClient = (index) => {
  store.data.clients.items.splice(index, 1);
};

const addBlog = () => {
  store.data.blog.items.push({
    id: uniqueId('blog'),
    title: 'Judul Baru',
    description: '',
    image: '/img/foto/103.jpg',
    link: '#',
  });
};

const removeBlog = (index) => {
  store.data.blog.items.splice(index, 1);
};

const addCategory = () => {
  store.data.blog.categories.push('Kategori Baru');
};

const removeCategory = (index) => {
  store.data.blog.categories.splice(index, 1);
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

const removeField = (index) => {
  store.data.contact.fields.splice(index, 1);
};

const resetSite = () => {
  store.resetData();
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

.login-card {
  background: var(--bg-surface-card);
  border: 1px solid var(--border-subtle);
  box-shadow: var(--shadow-elevated);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
}

.login-title {
  color: var(--text-main);
}

.login-subtitle {
  color: var(--text-muted);
}

.login-back-link {
  color: var(--text-muted);
}

.login-back-link:hover {
  color: var(--accent-cyan);
}

.admin-input {
  @apply mt-2 w-full rounded-lg border border-slate-600 bg-slate-900/60 p-3 text-sm text-white placeholder-slate-500 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary;
}
</style>
