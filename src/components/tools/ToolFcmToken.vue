<template>
  <section class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <span class="pane-meta">Generate JWT RS256 &amp; tukar ke Firebase/Google OAuth2 Access Token</span>
      </div>
      <div class="toolbar-group">
        <label class="tool-btn fcm-file-btn">
          Load .json
          <input type="file" accept=".json,application/json,.txt" style="display: none" @change="onFile" />
        </label>
        <button type="button" class="tool-btn" @click="clearAll">Clear</button>
      </div>
    </div>

    <div v-if="err" class="tool-alert tool-alert-error">{{ err }}</div>

    <div class="tool-alert tool-alert-warn fcm-note">
      <strong>Referensi <code>go-fcm-token-generator</code>:</strong> parse service account JSON
      (<code>SERVICE_ACCOUNT_B64</code> Base64 atau JSON mentah), buat JWT RS256 dengan scope
      <code>firebase.messaging</code>, lalu tukar ke Google OAuth2 token. <strong>Generate JWT</strong> berjalan
      100% offline; tombol <strong>Tukar ke Access Token</strong> / <strong>Cek Akses Project</strong> hanya mengirim
      request langsung dari browser ke endpoint Google (tidak ada data yang dikirim ke server lain / disimpan).
    </div>

    <div class="info-card fcm-card">
      <div class="fcm-head">
        <span class="info-label">Service Account JSON (raw JSON atau Base64 dari SERVICE_ACCOUNT_B64)</span>
        <span class="pane-meta">{{ saInput.length }} char</span>
      </div>
      <textarea
        v-model="saInput"
        class="code-textarea compact fcm-sa"
        spellcheck="false"
        placeholder='{"type":"service_account","project_id":"...","private_key":"-----BEGIN PRIVATE KEY-----...","client_email":"...@....iam.gserviceaccount.com"}'
      ></textarea>
    </div>

    <div v-if="saMeta" class="info-grid fcm-meta-grid">
      <div class="info-card">
        <span class="info-label">project_id</span>
        <code class="info-value fcm-break">{{ saMeta.project_id || '—' }}</code>
      </div>
      <div class="info-card">
        <span class="info-label">client_email</span>
        <code class="info-value fcm-break">{{ saMeta.client_email || '—' }}</code>
      </div>
      <div class="info-card">
        <span class="info-label">token_uri</span>
        <code class="info-value fcm-break">{{ saMeta.token_uri || 'https://oauth2.googleapis.com/token' }}</code>
      </div>
    </div>
    <div v-if="saParseError" class="tool-alert tool-alert-warn" style="margin-bottom: 1rem">{{ saParseError }}</div>

    <div class="info-grid fcm-grid">
      <div class="info-card">
        <span class="info-label">Scope untuk JWT</span>
        <select v-model="scope" class="tool-select" style="width: 100%">
          <option value="https://www.googleapis.com/auth/firebase.messaging">firebase.messaging (FCM)</option>
          <option value="https://www.googleapis.com/auth/cloud-platform">cloud-platform (Resource Manager)</option>
        </select>
      </div>
      <div class="info-card">
        <span class="info-label">Masa Berlaku JWT (detik)</span>
        <input v-model.number="lifetimeSec" type="number" min="60" max="3600" class="tool-input mono" style="width: 100%" />
      </div>
    </div>

    <div class="tool-toolbar fcm-actions">
      <div class="toolbar-group">
        <button type="button" class="tool-btn" :disabled="busy" @click="generateJwtOnly">
          {{ busy && busyKind === 'jwt' ? 'Membuat...' : 'Generate JWT (Offline)' }}
        </button>
        <button type="button" class="tool-btn tool-btn-primary" :disabled="busy" @click="exchangeAccessToken">
          {{ busy && busyKind === 'token' ? 'Meminta token...' : 'Tukar ke Access Token' }}
        </button>
      </div>
    </div>

    <div v-if="jwtAssertion" class="info-card fcm-out-card">
      <div class="fcm-head">
        <span class="info-label">JWT Assertion (RS256)</span>
        <button type="button" class="mini-link-btn" @click="copyText(jwtAssertion, 'JWT disalin!')">Copy</button>
      </div>
      <code class="info-value fcm-break">{{ jwtAssertion }}</code>
      <span class="info-sub">exp: {{ jwtExpText }}</span>
    </div>

    <div v-if="tokenResult" class="info-card fcm-out-card fcm-token-card">
      <div class="fcm-head">
        <span class="info-label">Access Token</span>
        <button type="button" class="mini-link-btn" @click="copyText(tokenResult.access_token, 'Access token disalin!')">Copy</button>
      </div>
      <code class="info-value fcm-break fcm-emerald">{{ tokenResult.access_token }}</code>
      <div class="fcm-token-meta">
        <span class="info-sub">token_type: <strong>{{ tokenResult.token_type || '—' }}</strong></span>
        <span class="info-sub">expires_in: <strong>{{ tokenResult.expires_in || '—' }} detik</strong></span>
        <span class="info-sub">expiry: <strong>{{ tokenResult.expiryText }}</strong></span>
      </div>
    </div>

    <div v-if="lastError" class="tool-alert tool-alert-error" style="margin-top: 0.9rem">
      <strong>Request Google gagal:</strong> {{ lastError }}
      <div v-if="jwtAssertion" style="margin-top: 0.5rem">
        Browser mungkin memblokir request karena CORS / offline. Gunakan cURL berikut dari terminal:
      </div>
    </div>

    <details v-if="jwtAssertion" class="fcm-curl">
      <summary>cURL Tukar JWT → Access Token</summary>
      <pre class="fcm-pre">{{ curlCommand }}</pre>
      <button type="button" class="tool-btn tool-btn-emerald" @click="copyText(curlCommand, 'cURL disalin!')">Copy cURL</button>
    </details>

    <div class="info-card fcm-card" style="margin-top: 1rem">
      <div class="fcm-head">
        <span class="info-label">Cek Akses Project (Cloud Resource Manager)</span>
      </div>
      <div class="toolbar-group">
        <input v-model="projectId" class="tool-input mono" style="flex: 1; min-width: 180px" placeholder="FIREBASE_PROJECT_ID" />
        <button type="button" class="tool-btn" :disabled="busy || !projectId.trim()" @click="checkProjectAccess">
          {{ busy && busyKind === 'project' ? 'Mengecek...' : 'Cek Akses Project' }}
        </button>
      </div>
      <span class="info-sub">
        Membuat token cloud-platform lalu memanggil <code>cloudresourcemanager.googleapis.com/v1/projects/&lt;project_id&gt;</code>
        (sesuai <code>checkProjectAccess</code> di Go).
      </span>
      <div v-if="projectCheck" class="tool-alert" :class="projectCheck.ok ? 'tool-alert-success' : 'tool-alert-error'" style="margin-top: 0.75rem">
        <strong>{{ projectCheck.ok ? `Project ${projectId} terverifikasi!` : 'Cek project gagal' }}</strong>
        <pre v-if="projectCheck.body" class="fcm-pre" style="margin-top: 0.5rem">{{ projectCheck.body }}</pre>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { useToolCopy } from './useToolCopy';
import {
  b64ToBytes,
  bytesToUtf8,
  stringToB64Url,
  rs256SignPem,
} from './cryptoHelpers';

const { copyText, toastStore } = useToolCopy();

const SCOPE_FCM = 'https://www.googleapis.com/auth/firebase.messaging';
const SCOPE_CLOUD = 'https://www.googleapis.com/auth/cloud-platform';

const saInput = ref('');
const scope = ref(SCOPE_FCM);
const lifetimeSec = ref(3600);
const projectId = ref('');
const busy = ref(false);
const busyKind = ref('');
const err = ref('');
const lastError = ref('');
const jwtAssertion = ref('');
const jwtExp = ref(0);
const tokenResult = ref(null);
const projectCheck = ref(null);

function readServiceAccount() {
  const raw = saInput.value.trim();
  if (!raw) return { meta: null, error: '' };
  try {
    let jsonStr = raw;
    if (!raw.startsWith('{')) {
      jsonStr = bytesToUtf8(b64ToBytes(raw));
    }
    let obj = JSON.parse(jsonStr);
    if (typeof obj === 'string') obj = JSON.parse(obj);
    if (!obj || typeof obj !== 'object' || !obj.client_email || !obj.private_key) {
      throw new Error('JSON tidak memiliki field client_email / private_key (bukan service account).');
    }
    return { meta: obj, error: '' };
  } catch (e) {
    return { meta: null, error: `Gagal parse service account: ${e.message}` };
  }
}

const parsedSa = computed(() => readServiceAccount());
const saMeta = computed(() => parsedSa.value.meta);
const saParseError = computed(() => parsedSa.value.error);

function requireServiceAccount() {
  if (!saInput.value.trim()) throw new Error('Service Account JSON masih kosong.');
  const parsed = readServiceAccount();
  if (parsed.error) throw new Error(parsed.error.replace(/^Gagal parse service account:\s*/, ''));
  return parsed.meta;
}

watch(saMeta, (meta) => {
  if (meta && !projectId.value) projectId.value = meta.project_id || '';
});

const jwtExpText = computed(() => {
  if (!jwtExp.value) return '—';
  return new Date(jwtExp.value * 1000).toLocaleString();
});

const curlCommand = computed(() => {
  const uri = saMeta.value?.token_uri || 'https://oauth2.googleapis.com/token';
  return `curl -X POST '${uri}' \\\n  -H 'Content-Type: application/x-www-form-urlencoded' \\\n  --data-urlencode 'grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer' \\\n  --data-urlencode 'assertion=${jwtAssertion.value}'`;
});

async function buildJwt(sa, useScope, life) {
  const tokenUri = sa.token_uri || 'https://oauth2.googleapis.com/token';
  const now = Math.floor(Date.now() / 1000);
  const ttl = Math.min(3600, Math.max(60, Number(life) || 3600));
  const header = { alg: 'RS256', typ: 'JWT' };
  const claims = {
    iss: sa.client_email,
    scope: useScope,
    aud: tokenUri,
    iat: now,
    exp: now + ttl,
  };
  const signingInput = `${stringToB64Url(JSON.stringify(header))}.${stringToB64Url(JSON.stringify(claims))}`;
  const sig = await rs256SignPem(sa.private_key, signingInput);
  return { jwt: `${signingInput}.${sig}`, tokenUri, exp: now + ttl };
}

async function requestToken(jwtObj) {
  const body = new URLSearchParams({
    grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
    assertion: jwtObj.jwt,
  });
  const res = await fetch(jwtObj.tokenUri, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = { raw: text };
  }
  if (!res.ok) {
    const msg = data.error_description || data.error || text || `HTTP ${res.status}`;
    throw new Error(`HTTP ${res.status}: ${msg}`);
  }
  if (!data.access_token) {
    throw new Error(`Response tidak berisi access_token: ${text.slice(0, 300)}`);
  }
  return data;
}

async function generateJwtOnly() {
  err.value = '';
  lastError.value = '';
  busy.value = true;
  busyKind.value = 'jwt';
  try {
    const sa = requireServiceAccount();
    const built = await buildJwt(sa, scope.value, lifetimeSec.value);
    jwtAssertion.value = built.jwt;
    jwtExp.value = built.exp;
    tokenResult.value = null;
    toastStore.showToast('JWT RS256 berhasil dibuat (offline)!');
  } catch (e) {
    err.value = `Generate JWT gagal: ${e.message}`;
  } finally {
    busy.value = false;
    busyKind.value = '';
  }
}

async function exchangeAccessToken() {
  err.value = '';
  lastError.value = '';
  busy.value = true;
  busyKind.value = 'token';
  try {
    const sa = requireServiceAccount();
    const built = await buildJwt(sa, scope.value, lifetimeSec.value);
    jwtAssertion.value = built.jwt;
    jwtExp.value = built.exp;
    const data = await requestToken(built);
    tokenResult.value = {
      access_token: data.access_token,
      token_type: data.token_type,
      expires_in: data.expires_in,
      expiryText: data.expires_in ? new Date(Date.now() + Number(data.expires_in) * 1000).toLocaleString() : '—',
    };
    toastStore.showToast('Access token berhasil didapat dari Google!');
  } catch (e) {
    lastError.value = e.message;
    err.value = `Tukar access token gagal: ${e.message}`;
  } finally {
    busy.value = false;
    busyKind.value = '';
  }
}

async function checkProjectAccess() {
  err.value = '';
  lastError.value = '';
  projectCheck.value = null;
  busy.value = true;
  busyKind.value = 'project';
  try {
    const sa = requireServiceAccount();
    const pid = projectId.value.trim();
    if (!pid) throw new Error('Project ID wajib diisi.');
    const built = await buildJwt(sa, SCOPE_CLOUD, 3600);
    jwtAssertion.value = built.jwt;
    jwtExp.value = built.exp;
    const data = await requestToken(built);
    tokenResult.value = {
      access_token: data.access_token,
      token_type: data.token_type,
      expires_in: data.expires_in,
      expiryText: data.expires_in ? new Date(Date.now() + Number(data.expires_in) * 1000).toLocaleString() : '—',
    };
    const url = `https://cloudresourcemanager.googleapis.com/v1/projects/${encodeURIComponent(pid)}`;
    const res = await fetch(url, { headers: { Authorization: `Bearer ${data.access_token}` } });
    const text = await res.text();
    let pretty = text;
    try {
      pretty = JSON.stringify(JSON.parse(text), null, 2);
    } catch {
      // biarkan teks
    }
    if (!res.ok) {
      projectCheck.value = { ok: false, body: `HTTP ${res.status}: ${pretty.slice(0, 800)}` };
      lastError.value = `Cloud Resource Manager HTTP ${res.status}`;
    } else {
      projectCheck.value = { ok: true, body: pretty.slice(0, 1500) };
      toastStore.showToast(`Project ${pid} terverifikasi!`);
    }
  } catch (e) {
    lastError.value = e.message;
    projectCheck.value = { ok: false, body: e.message };
    err.value = `Cek akses project gagal: ${e.message}`;
  } finally {
    busy.value = false;
    busyKind.value = '';
  }
}

function onFile(ev) {
  const file = ev.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    saInput.value = String(reader.result || '');
    err.value = '';
    toastStore.showToast(`Service account dimuat dari ${file.name}`);
  };
  reader.onerror = () => {
    err.value = 'Gagal membaca file JSON.';
  };
  reader.readAsText(file);
  ev.target.value = '';
}

function clearAll() {
  err.value = '';
  lastError.value = '';
  saInput.value = '';
  jwtAssertion.value = '';
  jwtExp.value = 0;
  tokenResult.value = null;
  projectCheck.value = null;
  projectId.value = '';
}
</script>

<style scoped>
.fcm-note {
  font-size: 0.82rem;
  line-height: 1.6;
}
.fcm-note code, .info-sub code {
  font-family: var(--font-mono);
  font-size: 0.78rem;
  word-break: break-all;
  overflow-wrap: anywhere;
}
.fcm-card {
  margin-bottom: 1rem;
}
.fcm-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin-bottom: 0.35rem;
}
.fcm-sa {
  min-height: 140px;
  font-size: 0.74rem;
  word-break: break-all;
}
.fcm-meta-grid {
  margin-bottom: 1rem;
}
.fcm-grid {
  margin-bottom: 0.9rem;
}
.fcm-break {
  font-size: 0.76rem;
  line-height: 1.5;
  word-break: break-all;
  max-height: 140px;
  overflow: auto;
}
.fcm-emerald {
  color: var(--accent-emerald);
}
.fcm-actions {
  border-bottom: none;
  padding-bottom: 0;
  margin-bottom: 0.75rem;
}
.fcm-out-card {
  margin-top: 0.75rem;
}
.fcm-token-card {
  border-color: rgba(16, 185, 129, 0.35);
}
.fcm-token-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 0.4rem;
}
.fcm-curl {
  margin-top: 0.9rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  background: var(--bg-input);
  padding: 0.85rem 1rem;
}
.fcm-curl summary {
  cursor: pointer;
  font-weight: 700;
  font-size: 0.88rem;
  color: var(--text-main);
}
.fcm-pre {
  font-family: var(--font-mono);
  font-size: 0.74rem;
  line-height: 1.55;
  white-space: pre-wrap;
  word-break: break-all;
  background: rgba(15, 23, 42, 0.45);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  padding: 0.7rem;
  margin: 0.65rem 0;
  color: var(--text-main);
  max-height: 220px;
  overflow: auto;
}
.fcm-file-btn {
  cursor: pointer;
}
</style>
