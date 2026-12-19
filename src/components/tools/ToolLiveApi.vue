<template>
  <!-- 1. Live SSL / DNS / HTTP Inspector -->
  <section v-if="activeTool === 'live-net-inspect'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <div class="segmented-control">
          <button type="button" class="seg-btn" :class="{ active: inspectMode === 'ssl' }" @click="inspectMode = 'ssl'">SSL Cert</button>
          <button type="button" class="seg-btn" :class="{ active: inspectMode === 'dns' }" @click="inspectMode = 'dns'">DNS Lookup</button>
          <button type="button" class="seg-btn" :class="{ active: inspectMode === 'http' }" @click="inspectMode = 'http'">HTTP &amp; Redirects</button>
        </div>
      </div>
      <span class="pane-meta">Powered by Rust API • api.idebox.my.id</span>
    </div>

    <form class="tool-toolbar" style="border-bottom:none;padding-bottom:0" @submit.prevent="runInspect">
      <div class="toolbar-group" style="flex:1">
        <input
          v-model="inspectTarget"
          type="text"
          class="tool-input mono"
          style="flex:1;min-width:240px"
          :placeholder="inspectMode === 'http' ? 'https://www.idebox.my.id/' : 'www.idebox.my.id'"
        />
        <input
          v-if="inspectMode === 'ssl'"
          v-model.number="inspectPort"
          type="number"
          min="1"
          max="65535"
          class="tool-input mono"
          style="width:96px"
          placeholder="443"
        />
        <button type="submit" class="tool-btn tool-btn-primary" :disabled="inspectLoading">
          {{ inspectLoading ? 'Memeriksa...' : 'Periksa Sekarang' }}
        </button>
      </div>
    </form>

    <div v-if="inspectError" class="tool-alert tool-alert-error">{{ inspectError }}</div>

    <!-- SSL Result -->
    <template v-if="inspectMode === 'ssl' && sslResult">
      <div class="info-grid" style="margin-bottom:1rem">
        <div class="info-card">
          <span class="info-label">Status Sertifikat</span>
          <span class="info-value" :style="{ color: sslResult.valid ? '#10b981' : '#f87171' }">
            {{ sslResult.valid ? 'VALID (HTTPS Aman)' : 'INVALID / EXPIRED' }}
          </span>
        </div>
        <div class="info-card">
          <span class="info-label">Sisa Masa Berlaku</span>
          <span class="info-value">{{ sslResult.days_remaining }} hari</span>
        </div>
        <div class="info-card">
          <span class="info-label">Chain Length</span>
          <span class="info-value">{{ sslResult.chain_length }} cert</span>
        </div>
        <div class="info-card">
          <span class="info-label">Handshake Latency</span>
          <span class="info-value">{{ sslResult.latency_ms }} ms</span>
        </div>
      </div>
      <div class="editor-pane">
        <div class="pane-header">
          <span>Detail Sertifikat TLS ({{ sslResult.host }}:{{ sslResult.port }})</span>
          <button type="button" class="mini-link-btn" @click="copyText(JSON.stringify(sslResult, null, 2), 'JSON SSL disalin!')">Copy JSON</button>
        </div>
        <JsonCodeView :value="JSON.stringify(sslResult, null, 2)" compact highlight="always" />
      </div>
    </template>

    <!-- DNS Result -->
    <template v-if="inspectMode === 'dns' && dnsResult">
      <div class="info-grid" style="margin-bottom:1rem">
        <div class="info-card">
          <span class="info-label">Host</span>
          <span class="info-value">{{ dnsResult.host }}</span>
        </div>
        <div class="info-card">
          <span class="info-label">A Records (IPv4)</span>
          <span class="info-value">{{ dnsResult.a_records.length }}</span>
        </div>
        <div class="info-card">
          <span class="info-label">AAAA Records (IPv6)</span>
          <span class="info-value">{{ dnsResult.aaaa_records.length }}</span>
        </div>
        <div class="info-card">
          <span class="info-label">Lookup Latency</span>
          <span class="info-value">{{ dnsResult.latency_ms }} ms</span>
        </div>
      </div>
      <div class="split-editor">
        <div class="editor-pane">
          <div class="pane-header">
            <span>A Records (IPv4)</span>
            <button type="button" class="mini-link-btn" :disabled="!dnsResult.a_records.length" @click="copyText(dnsResult.a_records.join('\n'))">Copy</button>
          </div>
          <textarea :value="dnsResult.a_records.join('\n') || '(tidak ada)'" class="code-textarea compact" readonly></textarea>
        </div>
        <div class="editor-pane">
          <div class="pane-header">
            <span>AAAA Records (IPv6)</span>
            <button type="button" class="mini-link-btn" :disabled="!dnsResult.aaaa_records.length" @click="copyText(dnsResult.aaaa_records.join('\n'))">Copy</button>
          </div>
          <textarea :value="dnsResult.aaaa_records.join('\n') || '(tidak ada)'" class="code-textarea compact" readonly></textarea>
        </div>
      </div>
    </template>

    <!-- HTTP Result -->
    <template v-if="inspectMode === 'http' && httpResult">
      <div class="info-grid" style="margin-bottom:1rem">
        <div class="info-card">
          <span class="info-label">Final Status</span>
          <span class="info-value" :style="{ color: httpResult.status < 400 ? '#10b981' : '#f87171' }">HTTP {{ httpResult.status }}</span>
        </div>
        <div class="info-card">
          <span class="info-label">Redirect Hops</span>
          <span class="info-value">{{ httpResult.hops.length }}</span>
        </div>
        <div class="info-card">
          <span class="info-label">Total Latency</span>
          <span class="info-value">{{ httpResult.total_latency_ms }} ms</span>
        </div>
        <div class="info-card">
          <span class="info-label">HSTS Enabled</span>
          <span class="info-value" :style="{ color: httpResult.security_headers?.['strict-transport-security'] ? '#10b981' : '#f59e0b' }">
            {{ httpResult.security_headers?.['strict-transport-security'] ? 'Ya' : 'Tidak' }}
          </span>
        </div>
      </div>
      <div class="editor-pane">
        <div class="pane-header">
          <span>Final URL: {{ httpResult.final_url }}</span>
          <button type="button" class="mini-link-btn" @click="copyText(JSON.stringify(httpResult, null, 2), 'JSON HTTP disalin!')">Copy JSON</button>
        </div>
        <JsonCodeView :value="JSON.stringify(httpResult, null, 2)" compact highlight="always" style="min-height:280px" />
      </div>
    </template>
  </section>

  <!-- 2. Live Webhook Inspector / Request Bin -->
  <section v-else-if="activeTool === 'live-webhook-bin'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <button type="button" class="tool-btn tool-btn-primary" :disabled="binLoading" @click="createNewBin">
          {{ binLoading ? 'Membuat...' : '+ Buat Bin Baru' }}
        </button>
        <button type="button" class="tool-btn" :disabled="!activeBinId || binLoading" @click="fetchBinRequests">
          Refresh ({{ binRequests.length }})
        </button>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!activeBinId" @click="sendTestWebhook">
          Kirim Test POST
        </button>
        <button type="button" class="tool-btn" :class="{ 'tool-btn-primary': autoPoll }" :disabled="!activeBinId" @click="toggleAutoPoll">
          {{ autoPoll ? '● Auto-Refresh ON (3s)' : 'Auto-Refresh OFF' }}
        </button>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn tool-btn-danger" :disabled="!activeBinId || !binRequests.length" @click="clearBin">
          Bersihkan Request
        </button>
      </div>
    </div>

    <div v-if="binError" class="tool-alert tool-alert-error">{{ binError }}</div>

    <div v-if="activeBinId" class="editor-pane" style="margin-bottom:1rem">
      <div class="pane-header">
        <span>Webhook Endpoint URL (kirim GET/POST/PUT/DELETE ke sini)</span>
        <div class="toolbar-group">
          <button type="button" class="mini-link-btn" @click="copyText(activeHookUrl, 'Hook URL disalin!')">Copy URL</button>
          <button type="button" class="mini-link-btn" @click="copyText(sampleCurlCmd, 'Perintah cURL disalin!')">Copy cURL</button>
        </div>
      </div>
      <input :value="activeHookUrl" type="text" class="tool-input mono" style="width:100%;border:none;border-radius:0" readonly />
    </div>

    <div v-else class="tool-alert" style="margin-bottom:0">
      Klik <strong>+ Buat Bin Baru</strong> untuk mendapatkan URL webhook pribadi di <code>api.idebox.my.id</code>.
    </div>

    <div v-if="activeBinId && !binRequests.length" class="tool-alert" style="margin-bottom:0">
      Belum ada request masuk ke <code>{{ activeHookUrl }}</code>. Klik <strong>Kirim Test POST</strong> atau kirim dari terminal pakai cURL.
    </div>

    <div v-if="binRequests.length" class="split-editor" style="margin-top:0.5rem">
      <div class="editor-pane">
        <div class="pane-header"><span>Daftar Request Masuk ({{ binRequests.length }})</span></div>
        <div style="min-height:460px;max-height:640px;overflow-y:auto;padding:0.5rem;display:flex;flex-direction:column;gap:0.4rem">
          <button
            v-for="req in binRequests"
            :key="req.id"
            type="button"
            class="tool-chip"
            :class="{ active: selectedReqId === req.id }"
            style="justify-content:space-between;width:100%;text-align:left"
            @click="selectedReqId = req.id"
          >
            <span>
              <span class="tab-badge" style="margin-right:0.4rem">{{ req.method }}</span>
              <span class="mono">{{ req.path }}</span>
            </span>
            <span class="pane-meta">{{ req.created_at.slice(11, 19) }} UTC</span>
          </button>

          <button
            v-if="binHasMore"
            type="button"
            class="tool-btn"
            style="justify-content:center"
            :disabled="binLoadingMore"
            @click="loadMoreBinRequests"
          >
            {{ binLoadingMore ? 'Memuat...' : 'Muat Lebih Banyak Request' }}
          </button>
        </div>
      </div>

      <div class="editor-pane">
        <div class="pane-header">
          <span>Detail Request</span>
          <button
            v-if="selectedRequest"
            type="button"
            class="mini-link-btn"
            @click="copyText(JSON.stringify(selectedRequest, null, 2), 'Detail request disalin!')"
          >Copy JSON</button>
        </div>
        <JsonCodeView
          :value="selectedRequest ? JSON.stringify(selectedRequest, null, 2) : ''"
          highlight="always"
          style="min-height:clamp(460px, 58vh, 640px);max-height:700px"
          placeholder="Pilih salah satu request di kiri untuk melihat detail JSON..."
        />
      </div>
    </div>
  </section>

  <!-- 3. Live URL Shortener & Stats -->
  <section v-else-if="activeTool === 'live-shortener'" class="tool-panel">
    <div class="tool-toolbar">
      <span class="pane-meta">Shortlink disimpan di PostgreSQL Rust VPS • https://api.idebox.my.id/s/&lt;code&gt;</span>
    </div>

    <form class="tool-toolbar" style="border-bottom:none" @submit.prevent="createShortLink">
      <div class="toolbar-group" style="flex:1;flex-wrap:wrap">
        <input
          v-model="shortUrlInput"
          type="url"
          required
          class="tool-input mono"
          style="flex:2;min-width:260px"
          placeholder="https://www.idebox.my.id/tools"
        />
        <input
          v-model="shortCodeInput"
          type="text"
          class="tool-input mono"
          style="flex:1;min-width:160px"
          placeholder="Kode custom (opsional)"
        />
        <button type="submit" class="tool-btn tool-btn-primary" :disabled="shortLoading">
          {{ shortLoading ? 'Membuat...' : 'Buat Shortlink' }}
        </button>
      </div>
    </form>

    <div v-if="shortError" class="tool-alert tool-alert-error">{{ shortError }}</div>

    <div v-if="createdShort" class="tool-alert tool-alert-success" style="display:flex;align-items:center;justify-content:space-between;gap:0.75rem;flex-wrap:wrap">
      <span>
        Shortlink aktif: <a :href="createdShort.short_url" target="_blank" rel="noopener" class="mono" style="text-decoration:underline">{{ createdShort.short_url }}</a>
      </span>
      <button type="button" class="tool-btn tool-btn-emerald" @click="copyText(createdShort.short_url, 'Shortlink disalin!')">Copy Link</button>
    </div>

    <div style="border-top:1px solid var(--border-subtle);margin-top:1.25rem;padding-top:1rem">
      <form class="tool-toolbar" style="border-bottom:none;padding-bottom:0" @submit.prevent="checkShortStats">
        <div class="toolbar-group" style="flex:1">
          <input
            v-model="statsCodeInput"
            type="text"
            class="tool-input mono"
            style="flex:1;min-width:200px"
            placeholder="Cek statistik kode shortlink (contoh: home)"
          />
          <button type="submit" class="tool-btn" :disabled="statsLoading">
            {{ statsLoading ? 'Memuat...' : 'Cek Statistik' }}
          </button>
        </div>
      </form>

      <div v-if="statsError" class="tool-alert tool-alert-error">{{ statsError }}</div>

      <div v-if="shortStats" class="info-grid" style="margin-top:0.75rem">
        <div class="info-card"><span class="info-label">Kode</span><span class="info-value mono">{{ shortStats.code }}</span></div>
        <div class="info-card"><span class="info-label">Total Klik</span><span class="info-value">{{ shortStats.clicks }}</span></div>
        <div class="info-card"><span class="info-label">Target URL</span><span class="info-value mono" style="font-size:0.8rem;word-break:break-all">{{ shortStats.target_url }}</span></div>
        <div class="info-card"><span class="info-label">Terakhir Diklik</span><span class="info-value">{{ shortStats.last_clicked_at || 'Belum ada' }}</span></div>
      </div>
    </div>
  </section>

  <!-- 4. Burn-After-Reading Secret Share -->
  <section v-else-if="activeTool === 'live-secret-share'" class="tool-panel">
    <div class="tool-toolbar">
      <span class="pane-meta">Zero-Knowledge AES-256-GCM di browser • Ciphertext disimpan di PostgreSQL VPS &amp; hancur setelah 1x dibuka</span>
    </div>

    <div class="editor-pane" style="margin-bottom:1rem">
      <div class="pane-header">
        <span>Isi Rahasia (.env, API Key, Password, Catatan Sensitif)</span>
        <span class="pane-meta">{{ secretPlaintext.length }} karakter</span>
      </div>
      <textarea
        v-model="secretPlaintext"
        class="code-textarea compact"
        placeholder="DATABASE_URL=postgres://user:pass@host:5432/db&#10;API_SECRET=sk_live_..."
      ></textarea>
    </div>

    <div class="tool-toolbar" style="border-bottom:none;padding-top:0">
      <div class="toolbar-group" style="flex-wrap:wrap">
        <label class="pane-meta" for="secret-ttl-select">Masa Berlaku (TTL):</label>
        <select id="secret-ttl-select" v-model.number="secretTtl" class="tool-input" style="width:auto;min-width:150px">
          <option :value="900">15 Menit</option>
          <option :value="3600">1 Jam</option>
          <option :value="86400">24 Jam</option>
          <option :value="604800">7 Hari</option>
        </select>
        <button
          type="button"
          class="tool-btn tool-btn-primary"
          :disabled="secretLoading || !secretPlaintext.trim()"
          @click="createBurnSecret"
        >
          {{ secretLoading ? 'Mengenkripsi & Menyimpan...' : '🔥 Buat Link Sekali Baca' }}
        </button>
      </div>
    </div>

    <div v-if="secretError" class="tool-alert tool-alert-error">{{ secretError }}</div>

    <div v-if="createdSecretUrl" class="tool-alert tool-alert-success" style="display:flex;flex-direction:column;gap:0.65rem">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:0.75rem;flex-wrap:wrap">
        <strong>Link sekali baca siap dibagikan!</strong>
        <span class="pane-meta">Kadaluarsa: {{ createdSecretExpiry }}</span>
      </div>
      <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap">
        <input
          :value="createdSecretUrl"
          type="text"
          readonly
          class="tool-input mono"
          style="flex:1;min-width:240px"
        />
        <button
          type="button"
          class="tool-btn tool-btn-emerald"
          @click="copyText(createdSecretUrl, 'Link secret disalin!')"
        >
          Copy Link
        </button>
      </div>
      <span class="pane-meta">
        Kunci enkripsi ada di bagian <code>#...</code> dan tidak pernah dikirim ke server. Jangan buka link ini sendiri jika tidak ingin langsung menghancurkannya.
      </span>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onUnmounted } from 'vue';
import JsonCodeView from './JsonCodeView.vue';
import { useToolCopy } from './useToolCopy';
import { encryptSecret } from '../../utils/secretCrypto';
import { API_BASE } from '../../config/api';

defineProps({
  activeTool: { type: String, required: true },
});
const { copyText, toastStore } = useToolCopy();

// ---- 1. SSL / DNS / HTTP Inspector ----
const inspectMode = ref('ssl');
const inspectTarget = ref('www.idebox.my.id');
const inspectPort = ref(443);
const inspectLoading = ref(false);
const inspectError = ref('');
const sslResult = ref(null);
const dnsResult = ref(null);
const httpResult = ref(null);

async function runInspect() {
  const target = inspectTarget.value.trim();
  if (!target) return;
  inspectLoading.value = true;
  inspectError.value = '';
  try {
    let endpoint = '';
    if (inspectMode.value === 'ssl') {
      const host = target.replace(/^https?:\/\//i, '').split('/')[0].split(':')[0];
      endpoint = `${API_BASE}/v1/inspect/ssl?host=${encodeURIComponent(host)}&port=${inspectPort.value || 443}`;
    } else if (inspectMode.value === 'dns') {
      const host = target.replace(/^https?:\/\//i, '').split('/')[0].split(':')[0];
      endpoint = `${API_BASE}/v1/inspect/dns?host=${encodeURIComponent(host)}`;
    } else {
      endpoint = `${API_BASE}/v1/inspect/http?url=${encodeURIComponent(target)}`;
    }
    const res = await fetch(endpoint);
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || `HTTP ${res.status}`);
    }
    if (inspectMode.value === 'ssl') sslResult.value = data;
    else if (inspectMode.value === 'dns') dnsResult.value = data;
    else httpResult.value = data;
  } catch (err) {
    inspectError.value = err.message || 'Gagal menghubungi api.idebox.my.id';
  } finally {
    inspectLoading.value = false;
  }
}

// ---- 2. Webhook Inspector / Request Bin ----
const activeBinId = ref('');
const binRequests = ref([]);
const selectedReqId = ref('');
const binLoading = ref(false);
const binLoadingMore = ref(false);
const binHasMore = ref(false);
const binNextCursor = ref(null);
const binError = ref('');
const autoPoll = ref(false);
let pollTimer = null;
let binRequestSeq = 0;
const BIN_REQUESTS_PAGE_LIMIT = 100;

const activeHookUrl = computed(() =>
  activeBinId.value ? `${API_BASE}/v1/hook/${activeBinId.value}` : ''
);
const sampleCurlCmd = computed(() =>
  activeHookUrl.value
    ? `curl -X POST "${activeHookUrl.value}" -H "Content-Type: application/json" -d '{"event":"ping","from":"idebox"}'`
    : ''
);
const selectedRequest = computed(
  () => binRequests.value.find((r) => r.id === selectedReqId.value) || binRequests.value[0] || null
);

async function createNewBin() {
  binLoading.value = true;
  binError.value = '';
  try {
    const res = await fetch(`${API_BASE}/v1/bins`, { method: 'POST' });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    activeBinId.value = data.id;
    binRequests.value = [];
    binNextCursor.value = null;
    binHasMore.value = false;
    selectedReqId.value = '';
    toastStore.show('Webhook Bin baru siap dipakai!', 'success');
  } catch (err) {
    binError.value = err.message || 'Gagal membuat bin';
  } finally {
    binLoading.value = false;
  }
}

async function fetchBinRequestsPage(append = false) {
  if (!activeBinId.value) return;
  if (append && (!binNextCursor.value || binLoadingMore.value || binLoading.value)) return;
  const seq = ++binRequestSeq;
  if (append) {
    binLoadingMore.value = true;
  } else {
    binLoading.value = true;
  }
  try {
    const params = new URLSearchParams({ limit: String(BIN_REQUESTS_PAGE_LIMIT) });
    if (append && binNextCursor.value) params.set('cursor', String(binNextCursor.value));
    const res = await fetch(`${API_BASE}/v1/bins/${activeBinId.value}/requests?${params.toString()}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    if (seq !== binRequestSeq) return;
    const incoming = data.requests || [];
    if (append) {
      const seen = new Set(binRequests.value.map((r) => r.id));
      binRequests.value = [...binRequests.value, ...incoming.filter((r) => !seen.has(r.id))];
    } else {
      binRequests.value = incoming;
    }
    binNextCursor.value = data.next_cursor || null;
    binHasMore.value = Boolean(data.has_more && data.next_cursor);
    if (!selectedReqId.value && binRequests.value.length) {
      selectedReqId.value = binRequests.value[0].id;
    }
  } catch (err) {
    if (seq !== binRequestSeq) return;
    binError.value = err.message || 'Gagal memuat request';
  } finally {
    if (seq === binRequestSeq) {
      binLoading.value = false;
      binLoadingMore.value = false;
    }
  }
}

function fetchBinRequests() {
  return fetchBinRequestsPage(false);
}

function loadMoreBinRequests() {
  return fetchBinRequestsPage(true);
}

async function sendTestWebhook() {
  if (!activeHookUrl.value) return;
  try {
    await fetch(activeHookUrl.value, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: 'test.webhook', source: 'www.idebox.my.id', ts: new Date().toISOString() }),
    });
    await fetchBinRequests();
    toastStore.show('Test webhook terkirim!', 'success');
  } catch (err) {
    binError.value = err.message || 'Gagal mengirim test webhook';
  }
}

async function clearBin() {
  if (!activeBinId.value) return;
  await fetch(`${API_BASE}/v1/bins/${activeBinId.value}/requests`, { method: 'DELETE' });
  binRequests.value = [];
  binNextCursor.value = null;
  binHasMore.value = false;
  selectedReqId.value = '';
}

function toggleAutoPoll() {
  autoPoll.value = !autoPoll.value;
  if (autoPoll.value) {
    fetchBinRequests();
    pollTimer = setInterval(fetchBinRequests, 3000);
  } else if (pollTimer) {
    clearInterval(pollTimer);
    pollTimer = null;
  }
}

onUnmounted(() => {
  if (pollTimer) clearInterval(pollTimer);
});

// ---- 3. URL Shortener ----
const shortUrlInput = ref('');
const shortCodeInput = ref('');
const shortLoading = ref(false);
const shortError = ref('');
const createdShort = ref(null);

const statsCodeInput = ref('home');
const statsLoading = ref(false);
const statsError = ref('');
const shortStats = ref(null);

async function createShortLink() {
  shortLoading.value = true;
  shortError.value = '';
  try {
    const body = { url: shortUrlInput.value.trim() };
    if (shortCodeInput.value.trim()) body.code = shortCodeInput.value.trim();
    const res = await fetch(`${API_BASE}/v1/short`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    createdShort.value = data;
    statsCodeInput.value = data.code;
    toastStore.show('Shortlink berhasil dibuat!', 'success');
  } catch (err) {
    shortError.value = err.message || 'Gagal membuat shortlink';
  } finally {
    shortLoading.value = false;
  }
}

async function checkShortStats() {
  const code = statsCodeInput.value.trim();
  if (!code) return;
  statsLoading.value = true;
  statsError.value = '';
  try {
    const res = await fetch(`${API_BASE}/v1/short/${encodeURIComponent(code)}/stats`);
    if (res.status === 404) throw new Error(`Kode "${code}" tidak ditemukan`);
    const data = await res.json();
    shortStats.value = data;
  } catch (err) {
    shortStats.value = null;
    statsError.value = err.message || 'Gagal mengambil statistik';
  } finally {
    statsLoading.value = false;
  }
}

// ---- 4. Burn-After-Reading Secret Share ----
const secretPlaintext = ref('');
const secretTtl = ref(3600);
const secretLoading = ref(false);
const secretError = ref('');
const createdSecretUrl = ref('');
const createdSecretExpiry = ref('');

async function createBurnSecret() {
  const raw = secretPlaintext.value;
  if (!raw.trim()) return;
  secretLoading.value = true;
  secretError.value = '';
  createdSecretUrl.value = '';
  try {
    const { ciphertext, iv, key } = await encryptSecret(raw);
    const res = await fetch(`${API_BASE}/v1/secret`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ciphertext,
        iv,
        ttl_seconds: secretTtl.value,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);

    createdSecretUrl.value = `${window.location.origin}/secret/${data.id}#${key}`;
    createdSecretExpiry.value = new Date(data.expires_at).toLocaleString('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
    secretPlaintext.value = '';
    toastStore.show('Secret terenkripsi & link sekali baca berhasil dibuat!', 'success');
  } catch (err) {
    secretError.value = err.message || 'Gagal membuat secret';
  } finally {
    secretLoading.value = false;
  }
}
</script>
