<template>
  <section class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <div class="segmented-control">
          <button type="button" class="seg-btn" :class="{ active: action === 'update' }" @click="action = 'update'">update</button>
          <button type="button" class="seg-btn" :class="{ active: action === 'create' }" @click="action = 'create'">create</button>
        </div>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" @click="generateNewSecret">Generate Secret Baru</button>
        <button type="button" class="tool-btn" @click="resetAll">Reset</button>
      </div>
    </div>

    <div class="tool-alert tool-alert-warn sc-note">
      <strong>Referensi <code>sanctum-token-helper</code>:</strong> generate secret 32 byte (64 hex), hitung
      SHA-256 untuk kolom <code>token</code> di tabel <code>personal_access_tokens</code>, susun
      <code>apiKey = id|secret</code>, SQL UPDATE/INSERT, payload JSON, dan perintah cURL.
      Semua diproses lokal di browser — tidak ada koneksi ke database / eksekusi SQL.
    </div>

    <div class="info-grid sc-grid">
      <div class="info-card">
        <span class="info-label">Token ID ({{ action === 'update' ? 'wajib' : 'opsional' }})</span>
        <input v-model="tokenId" class="tool-input mono" style="width: 100%" :placeholder="action === 'update' ? '3' : 'kosong = auto increment'" />
      </div>
      <template v-if="action === 'create'">
        <div class="info-card">
          <span class="info-label">tokenable_id</span>
          <input v-model="tokenableId" class="tool-input mono" style="width: 100%" placeholder="1" />
        </div>
        <div class="info-card">
          <span class="info-label">tokenable_type</span>
          <input v-model="tokenableType" class="tool-input mono" style="width: 100%" placeholder="App\Models\User" />
        </div>
        <div class="info-card">
          <span class="info-label">token name</span>
          <input v-model="tokenName" class="tool-input mono" style="width: 100%" placeholder="iframe_new" />
        </div>
        <div class="info-card sc-span-2">
          <span class="info-label">abilities (JSON array)</span>
          <input v-model="abilities" class="tool-input mono" style="width: 100%" spellcheck="false" placeholder='["read","create","update","delete"]' />
        </div>
      </template>
      <div class="info-card sc-span-2">
        <div class="sc-head">
          <span class="info-label">Plaintext Secret (64 hex; kosong = auto random)</span>
          <button type="button" class="mini-link-btn" @click="secret = ''; generateNewSecret()">Pakai Auto Random</button>
        </div>
        <input v-model="secret" class="tool-input mono" style="width: 100%" spellcheck="false" :placeholder="`Auto: ${autoSecret}`" />
        <span class="info-sub">Secret efektif: <code>{{ effectiveSecret }}</code></span>
      </div>
    </div>

    <div class="info-grid sc-grid">
      <div class="info-card sc-span-2">
        <span class="info-label">Endpoint URL (untuk cURL)</span>
        <input v-model="url" class="tool-input mono" style="width: 100%" spellcheck="false" />
      </div>
      <div class="info-card">
        <span class="info-label">X-DASHBOARD-KEY</span>
        <input v-model="dashboardKey" class="tool-input mono" style="width: 100%" spellcheck="false" />
      </div>
      <div class="info-card">
        <span class="info-label">username</span>
        <input v-model="username" class="tool-input mono" style="width: 100%" spellcheck="false" />
      </div>
      <div class="info-card">
        <span class="info-label">userDsc</span>
        <input v-model="userDsc" class="tool-input mono" style="width: 100%" spellcheck="false" />
      </div>
      <div class="info-card">
        <span class="info-label">nameDsc</span>
        <input v-model="nameDsc" class="tool-input mono" style="width: 100%" spellcheck="false" />
      </div>
    </div>

    <div v-if="err" class="tool-alert tool-alert-error">{{ err }}</div>

    <div class="info-grid sc-result-grid">
      <div class="info-card sc-span-2">
        <div class="sc-head">
          <span class="info-label">Plaintext Secret (simpan di client / Sanctum apiKey)</span>
          <button type="button" class="mini-link-btn" @click="copyText(effectiveSecret, 'Secret disalin!')">Copy</button>
        </div>
        <code class="info-value sc-break">{{ effectiveSecret }}</code>
      </div>
      <div class="info-card sc-span-2">
        <div class="sc-head">
          <span class="info-label">SHA-256 Hash (isi kolom token)</span>
          <button type="button" class="mini-link-btn" :disabled="!tokenHash" @click="copyText(tokenHash, 'Hash disalin!')">Copy</button>
        </div>
        <code class="info-value sc-break sc-emerald">{{ tokenHash || 'menghitung...' }}</code>
      </div>
      <div class="info-card sc-span-2">
        <div class="sc-head">
          <span class="info-label">Sanctum apiKey ({{ displayId }}|secret)</span>
          <button type="button" class="mini-link-btn" @click="copyText(apiKey, 'apiKey disalin!')">Copy</button>
        </div>
        <code class="info-value sc-break">{{ apiKey }}</code>
      </div>
    </div>

    <div class="info-card sc-out-card">
      <div class="sc-head">
        <span class="info-label">SQL Query ({{ action.toUpperCase() }})</span>
        <button type="button" class="mini-link-btn" :disabled="!sqlQuery" @click="copyText(sqlQuery, 'SQL disalin!')">Copy SQL</button>
      </div>
      <pre class="sc-pre">{{ sqlQuery }}</pre>
    </div>

    <div class="info-card sc-out-card">
      <div class="sc-head">
        <span class="info-label">Payload JSON</span>
        <button type="button" class="mini-link-btn" @click="copyText(payloadJson, 'Payload disalin!')">Copy</button>
      </div>
      <pre class="sc-pre">{{ payloadJson }}</pre>
    </div>

    <div class="info-card sc-out-card">
      <div class="sc-head">
        <span class="info-label">cURL Command</span>
        <button type="button" class="mini-link-btn" @click="copyText(curlCommand, 'cURL disalin!')">Copy cURL</button>
      </div>
      <pre class="sc-pre">{{ curlCommand }}</pre>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { useToolCopy } from './useToolCopy';
import { randomBytes, bytesToHex, sha256Hex } from './cryptoHelpers';

const { copyText, toastStore } = useToolCopy();

const makeSecret = () => bytesToHex(randomBytes(32));

const action = ref('update');
const tokenId = ref('3');
const tokenableId = ref('1');
const tokenableType = ref('App\\Models\\User');
const tokenName = ref('iframe_new');
const abilities = ref('["read","create","update","delete"]');
const autoSecret = ref(makeSecret());
const secret = ref('');
const tokenHash = ref('');
const err = ref('');

const url = ref('https://newdashboard-preprod-aws.myorbit.id/api/iframe/guard');
const dashboardKey = ref('e3AHbGqdR7e6KDbYHu4V3xU24RdiMOOs');
const username = ref('admin@admin.com');
const userDsc = ref('DSC001');
const nameDsc = ref('Agent Sandbox');

const effectiveSecret = computed(() => secret.value.trim() || autoSecret.value);

const displayId = computed(() => String(tokenId.value || '').trim() || '<ID_DATABASE>');

const apiKey = computed(() => `${displayId.value}|${effectiveSecret.value}`);

watch(
  effectiveSecret,
  async (val) => {
    try {
      tokenHash.value = await sha256Hex(val);
      err.value = '';
    } catch (e) {
      err.value = `Gagal menghitung SHA-256: ${e.message}`;
    }
  },
  { immediate: true }
);

const sqlQuery = computed(() => {
  const id = String(tokenId.value || '').trim();
  const hash = tokenHash.value || '<SHA256>';
  if (action.value === 'update') {
    if (!id) return '-- Token ID wajib diisi untuk mode update.';
    return `UPDATE personal_access_tokens SET token = '${hash}', updated_at = NOW() WHERE id = ${id};`;
  }
  const tType = tokenableType.value.trim();
  const tId = String(tokenableId.value || '').trim() || '0';
  const tName = tokenName.value.trim();
  const abs = abilities.value.trim();
  if (id) {
    return `INSERT INTO personal_access_tokens (id, tokenable_type, tokenable_id, name, token, abilities, created_at, updated_at) VALUES (${id}, '${tType}', ${tId}, '${tName}', '${hash}', '${abs}', NOW(), NOW());`;
  }
  return `INSERT INTO personal_access_tokens (tokenable_type, tokenable_id, name, token, abilities, created_at, updated_at) VALUES ('${tType}', ${tId}, '${tName}', '${hash}', '${abs}', NOW(), NOW());`;
});

const payloadObj = computed(() => ({
  username: username.value,
  apiKey: apiKey.value,
  userDsc: userDsc.value,
  nameDsc: nameDsc.value,
}));

const payloadJson = computed(() => JSON.stringify(payloadObj.value, null, 4));

const curlCommand = computed(
  () => `curl --location '${url.value}' \\\n--header 'X-DASHBOARD-KEY: ${dashboardKey.value}' \\\n--header 'Content-Type: application/json' \\\n--data-raw '${payloadJson.value}'`
);

function generateNewSecret() {
  autoSecret.value = makeSecret();
  secret.value = '';
  toastStore.showToast('Secret random baru berhasil dibuat!');
}

function resetAll() {
  action.value = 'update';
  tokenId.value = '3';
  tokenableId.value = '1';
  tokenableType.value = 'App\\Models\\User';
  tokenName.value = 'iframe_new';
  abilities.value = '["read","create","update","delete"]';
  autoSecret.value = makeSecret();
  secret.value = '';
  url.value = 'https://newdashboard-preprod-aws.myorbit.id/api/iframe/guard';
  dashboardKey.value = 'e3AHbGqdR7e6KDbYHu4V3xU24RdiMOOs';
  username.value = 'admin@admin.com';
  userDsc.value = 'DSC001';
  nameDsc.value = 'Agent Sandbox';
  err.value = '';
}
</script>

<style scoped>
.sc-note {
  font-size: 0.82rem;
  line-height: 1.6;
}
.sc-note code, .info-sub code {
  font-family: var(--font-mono);
  font-size: 0.78rem;
  word-break: break-all;
  overflow-wrap: anywhere;
}
.sc-grid {
  margin-bottom: 0.9rem;
}
.sc-span-2 {
  grid-column: span 2;
}
.sc-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin-bottom: 0.35rem;
}
.sc-break {
  font-size: 0.78rem;
  line-height: 1.55;
  word-break: break-all;
  max-height: 120px;
  overflow: auto;
}
.sc-emerald {
  color: var(--accent-emerald);
}
.sc-result-grid {
  margin-bottom: 0.9rem;
}
.sc-out-card {
  margin-bottom: 0.9rem;
}
.sc-pre {
  font-family: var(--font-mono);
  font-size: 0.74rem;
  line-height: 1.55;
  white-space: pre-wrap;
  word-break: break-all;
  background: rgba(15, 23, 42, 0.45);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  padding: 0.75rem;
  margin: 0;
  color: var(--text-main);
  max-height: 240px;
  overflow: auto;
}
@media (max-width: 640px) {
  .sc-span-2 {
    grid-column: span 1;
  }
}
</style>
