<template>
  <div class="site-wrapper relative min-h-screen flex flex-col selection:bg-cyan-500 selection:text-white">
    <AmbientBackground />
    <HeaderNav />

    <main id="main-content" class="secret-page flex-1">
      <div class="container">
        <div class="secret-card">
          <span class="section-tag secret-tag">
            <span class="secret-dot" :class="statusDotClass" aria-hidden="true"></span>
            Zero-Knowledge • Burn After Reading
          </span>

          <!-- Loading State -->
          <div v-if="state === 'loading'" class="secret-state">
            <h1 class="secret-title">Memeriksa Secret...</h1>
            <p class="secret-desc">Memastikan link masih aktif tanpa membukanya terlebih dahulu.</p>
          </div>

          <!-- Ready to Burn -->
          <div v-else-if="state === 'ready'" class="secret-state">
            <h1 class="secret-title">Kamu Menerima Secret Sekali Baca</h1>
            <p class="secret-desc">
              Pesan ini dienkripsi end-to-end dengan <strong>AES-256-GCM</strong> di browser pengirim.
              Begitu kamu klik tombol di bawah, secret akan <strong>langsung dihapus permanen</strong> dari server PostgreSQL.
            </p>

            <div class="meta-box">
              <div class="meta-row">
                <span class="meta-label">Secret ID</span>
                <code class="meta-value">{{ secretId }}</code>
              </div>
              <div class="meta-row">
                <span class="meta-label">Berlaku Hingga</span>
                <span class="meta-value">{{ formattedExpiry }}</span>
              </div>
              <div class="meta-row">
                <span class="meta-label">Kunci Dekripsi</span>
                <span class="meta-value" :class="hasKey ? 'text-ok' : 'text-err'">
                  {{ hasKey ? 'Tersedia di URL fragment (#)' : 'Tidak ditemukan di URL!' }}
                </span>
              </div>
            </div>

            <div v-if="!hasKey" class="alert-box alert-error">
              Link tidak lengkap: kunci dekripsi setelah tanda <code>#</code> hilang. Minta pengirim mengirim ulang link utuhnya.
            </div>

            <div class="secret-actions">
              <button
                type="button"
                class="btn btn-primary"
                :disabled="!hasKey || burning"
                @click="revealAndBurn"
              >
                {{ burning ? 'Membuka & Menghancurkan...' : '🔥 Buka & Hancurkan Secret' }}
              </button>
              <RouterLink to="/tools" class="btn btn-outline">Buat Secret Baru</RouterLink>
            </div>
          </div>

          <!-- Revealed -->
          <div v-else-if="state === 'revealed'" class="secret-state">
            <h1 class="secret-title">Secret Berhasil Dibuka</h1>
            <p class="secret-desc">
              Data ini sudah <strong>dihapus permanen dari server</strong>. Salin sekarang sebelum menutup halaman ini!
            </p>

            <div class="revealed-box">
              <div class="revealed-header">
                <span class="revealed-label">Isi Secret (Terdekripsi Lokal)</span>
                <button type="button" class="copy-btn" @click="copyPlaintext">
                  {{ copied ? '✓ Tersalin' : 'Salin Teks' }}
                </button>
              </div>
              <pre class="revealed-content"><code>{{ plaintext }}</code></pre>
            </div>

            <div class="secret-actions">
              <RouterLink to="/tools" class="btn btn-primary">Buat Secret Baru</RouterLink>
              <RouterLink to="/" class="btn btn-outline">Kembali ke Beranda</RouterLink>
            </div>
          </div>

          <!-- Error / Expired / Burned -->
          <div v-else class="secret-state">
            <h1 class="secret-title">Secret Tidak Tersedia</h1>
            <p class="secret-desc">{{ errorMessage }}</p>

            <div class="secret-actions">
              <RouterLink to="/tools" class="btn btn-primary">Buat Secret Baru</RouterLink>
              <RouterLink to="/" class="btn btn-outline">Kembali ke Beranda</RouterLink>
            </div>
          </div>
        </div>
      </div>
    </main>

    <FooterSection />
    <ToastNotification />
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import AmbientBackground from '../components/AmbientBackground.vue';
import HeaderNav from '../components/HeaderNav.vue';
import FooterSection from '../components/FooterSection.vue';
import ToastNotification from '../components/ToastNotification.vue';
import { useThemeStore } from '../stores/theme';
import { useToastStore } from '../stores/toast';
import { decryptSecret } from '../utils/secretCrypto';

const API_BASE = 'https://api.idebox.my.id';

const route = useRoute();
const themeStore = useThemeStore();
const toastStore = useToastStore();

const secretId = computed(() => String(route.params.id || ''));
const hashKey = ref('');
const hasKey = computed(() => hashKey.value.length >= 16);

const state = ref('loading'); // loading | ready | revealed | error
const burning = ref(false);
const expiresAt = ref('');
const plaintext = ref('');
const errorMessage = ref('');
const copied = ref(false);

const statusDotClass = computed(() => {
  if (state.value === 'revealed') return 'dot-emerald';
  if (state.value === 'error') return 'dot-red';
  return 'dot-amber';
});

const formattedExpiry = computed(() => {
  if (!expiresAt.value) return '-';
  try {
    return new Date(expiresAt.value).toLocaleString('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return expiresAt.value;
  }
});

async function checkMeta() {
  state.value = 'loading';
  try {
    const res = await fetch(`${API_BASE}/v1/secret/${encodeURIComponent(secretId.value)}/meta`);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(
        data.error || 'Secret ini tidak ditemukan, sudah pernah dibuka, atau sudah kadaluarsa.'
      );
    }
    expiresAt.value = data.expires_at;
    state.value = 'ready';
  } catch (err) {
    errorMessage.value =
      err.message || 'Secret ini tidak ditemukan, sudah pernah dibuka, atau sudah kadaluarsa.';
    state.value = 'error';
  }
}

async function revealAndBurn() {
  if (!hasKey.value || burning.value) return;
  burning.value = true;
  try {
    const res = await fetch(`${API_BASE}/v1/secret/${encodeURIComponent(secretId.value)}/burn`, {
      method: 'POST',
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Secret sudah dibuka atau kadaluarsa.');
    }
    plaintext.value = await decryptSecret(data.ciphertext, data.iv, hashKey.value);
    state.value = 'revealed';

    // Clear key fragment from browser URL bar after decryption
    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, '', window.location.pathname);
    }
    toastStore.showToast('Secret dibuka dan telah dihapus permanen dari server.');
  } catch (err) {
    errorMessage.value =
      err.name === 'OperationError'
        ? 'Kunci dekripsi tidak cocok atau link rusak.'
        : err.message || 'Gagal membuka secret.';
    state.value = 'error';
  } finally {
    burning.value = false;
  }
}

async function copyPlaintext() {
  try {
    await navigator.clipboard.writeText(plaintext.value);
    copied.value = true;
    toastStore.showToast('Isi secret disalin ke clipboard!');
    setTimeout(() => {
      copied.value = false;
    }, 2000);
  } catch {
    toastStore.showToast('Gagal menyalin otomatis, silakan blok & copy manual.');
  }
}

onMounted(() => {
  themeStore.initTheme();
  hashKey.value = (window.location.hash || '').replace(/^#/, '').trim();
  document.title = 'Burn-After-Reading Secret | idebox.my.id';
  checkMeta();
});
</script>

<style scoped>
.site-wrapper {
  background-color: var(--bg-base);
  background-image: var(--bg-gradient);
  background-attachment: fixed;
  color: var(--text-main);
  transition: background-color var(--transition-normal), color var(--transition-normal);
}

.secret-page {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: calc(var(--header-height) + 48px) 0 72px;
  min-height: calc(100vh - 120px);
}

.secret-card {
  max-width: 700px;
  margin: 0 auto;
  padding: 40px 32px;
  background: var(--bg-surface-card);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-elevated);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  text-align: center;
}

.secret-tag {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 18px;
}

.secret-dot {
  width: 8px;
  height: 8px;
  border-radius: 9999px;
}

.dot-amber {
  background-color: var(--accent-amber);
  box-shadow: 0 0 10px rgba(245, 158, 11, 0.7);
}

.dot-emerald {
  background-color: var(--accent-emerald);
  box-shadow: 0 0 10px rgba(16, 185, 129, 0.7);
}

.dot-red {
  background-color: #ef4444;
  box-shadow: 0 0 10px rgba(239, 68, 68, 0.7);
}

.secret-title {
  font-size: clamp(1.5rem, 3.5vw, 2rem);
  font-weight: 700;
  color: var(--text-main);
  margin-bottom: 12px;
  letter-spacing: -0.02em;
}

.secret-desc {
  color: var(--text-muted);
  font-size: 0.96rem;
  max-width: 540px;
  margin: 0 auto 24px;
  line-height: 1.65;
}

.meta-box {
  text-align: left;
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  padding: 14px 18px;
  margin-bottom: 24px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 0.88rem;
}

.meta-label {
  color: var(--text-muted);
}

.meta-value {
  color: var(--text-main);
  font-weight: 600;
  font-family: var(--font-mono);
  font-size: 0.84rem;
}

.text-ok {
  color: var(--accent-emerald);
}

.text-err {
  color: #f87171;
}

.alert-box {
  padding: 12px 16px;
  border-radius: var(--radius-sm);
  font-size: 0.88rem;
  margin-bottom: 20px;
  text-align: left;
}

.alert-error {
  background: rgba(239, 68, 68, 0.12);
  border: 1px solid rgba(239, 68, 68, 0.35);
  color: #f87171;
}

.revealed-box {
  text-align: left;
  background: var(--bg-input);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  overflow: hidden;
  margin-bottom: 24px;
}

.revealed-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  background: var(--bg-surface-elevated);
  border-bottom: 1px solid var(--border-subtle);
}

.revealed-label {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-muted);
}

.copy-btn {
  padding: 5px 12px;
  border-radius: var(--radius-sm);
  background: var(--accent-cyan);
  color: #0b1120;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
}

.revealed-content {
  padding: 16px;
  margin: 0;
  font-family: var(--font-mono);
  font-size: 0.88rem;
  line-height: 1.6;
  color: var(--text-main);
  white-space: pre-wrap;
  word-break: break-word;
  max-height: 360px;
  overflow-y: auto;
}

.secret-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

@media (max-width: 640px) {
  .secret-card {
    padding: 30px 18px;
  }

  .meta-row {
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
  }
}
</style>
