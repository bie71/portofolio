<template>
  <section class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <div class="segmented-control">
          <button type="button" class="seg-btn" :class="{ active: tab === 'hex' }" @click="tab = 'hex'">Hex AES-CBC</button>
          <button type="button" class="seg-btn" :class="{ active: tab === 'signature' }" @click="tab = 'signature'">Signature Builder</button>
          <button type="button" class="seg-btn" :class="{ active: tab === 'token' }" @click="tab = 'token'">Token String</button>
        </div>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" @click="clearAll">Clear</button>
      </div>
    </div>

    <div v-if="err" class="tool-alert tool-alert-error">{{ err }}</div>

    <div class="tool-alert tool-alert-warn dhx-note">
      <strong>Referensi <code>decypt_hex</code>:</strong> AES-CBC + PKCS#5 padding, output <strong>Hex</strong>.
      Default key <code>X4uBQg5ZNyJwWEdTM3LHGxatezcmRApk</code>, IV = <code>key[:16]</code>.
      Signature memakai plaintext <code>token|unix_micro</code> (+2 jam) atau
      <code>email|name|groups|unix_micro</code>. Mode Token String memakai key = 32 karakter terakhir token,
      IV = 16 karakter pertama token, output Base64.
    </div>

    <!-- ================= HEX AES-CBC ================= -->
    <template v-if="tab === 'hex'">
      <div class="info-card dhx-key-card">
        <div class="dhx-head">
          <span class="info-label">Key (16 atau 32 byte)</span>
          <span class="pane-meta">{{ utf8Bytes(key).length }} byte</span>
        </div>
        <input v-model="key" class="tool-input mono" style="width: 100%" spellcheck="false" placeholder="Key AES-CBC..." />
        <div class="dhx-head" style="margin-top: 0.65rem">
          <span class="info-label">IV (16 byte)</span>
          <div class="toolbar-group">
            <span class="pane-meta">{{ utf8Bytes(iv).length }} byte</span>
            <button type="button" class="mini-link-btn" @click="iv = key.slice(0, 16)">Pakai key[:16]</button>
          </div>
        </div>
        <input v-model="iv" class="tool-input mono" style="width: 100%" spellcheck="false" placeholder="16 karakter IV..." />
      </div>

      <div class="toolbar-group dhx-row">
        <div class="segmented-control">
          <button type="button" class="seg-btn" :class="{ active: hexMode === 'decrypt' }" @click="hexMode = 'decrypt'">Decrypt</button>
          <button type="button" class="seg-btn" :class="{ active: hexMode === 'encrypt' }" @click="hexMode = 'encrypt'">Encrypt</button>
        </div>
      </div>

      <div class="tool-toolbar dhx-actions">
        <div class="toolbar-group">
          <button type="button" class="tool-btn tool-btn-primary" :disabled="busy" @click="runHex">
            {{ busy ? 'Memproses...' : hexMode === 'encrypt' ? 'Encrypt →' : '← Decrypt' }}
          </button>
        </div>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!hexOut" @click="copyText(hexOut, 'Hasil disalin!')">
          Copy Output
        </button>
      </div>

      <div class="split-editor">
        <div class="editor-pane">
          <div class="pane-header"><span>{{ hexMode === 'encrypt' ? 'Plaintext' : 'Ciphertext (Hex, boleh mengandung _)' }}</span></div>
          <textarea v-model="hexInput" class="code-textarea compact" spellcheck="false" :placeholder="hexMode === 'encrypt' ? 'Tulis plaintext...' : 'Tempel ciphertext hex...'"></textarea>
        </div>
        <div class="editor-pane">
          <div class="pane-header">
            <span>{{ hexMode === 'encrypt' ? 'Output Hex' : 'Plaintext' }}</span>
            <span class="pane-meta">{{ hexOut.length }} chars</span>
          </div>
          <textarea :value="hexOut" class="code-textarea compact" spellcheck="false" readonly></textarea>
        </div>
      </div>
    </template>

    <!-- ================= SIGNATURE BUILDER ================= -->
    <template v-else-if="tab === 'signature'">
      <div class="toolbar-group dhx-row">
        <label class="toolbar-label">
          Tipe Signature:
          <select v-model="sigType" class="tool-select">
            <option value="token">CreateSignature (token|unix_micro)</option>
            <option value="user">CreateSignatureNew (email|name|groups|unix_micro)</option>
          </select>
        </label>
        <label class="toolbar-label">
          Expiry (menit):
          <input v-model.number="sigExpiryMin" type="number" min="1" class="tool-input mono" style="width: 92px" />
        </label>
        <button type="button" class="tool-btn" @click="sigExpiryMin = 120">Reset +2 Jam</button>
      </div>

      <div v-if="sigType === 'token'" class="info-card dhx-key-card">
        <span class="info-label">Token</span>
        <textarea v-model="sigToken" class="code-textarea compact" style="min-height: 64px" spellcheck="false" placeholder="Token / payload yang akan ditandatangani..."></textarea>
      </div>
      <div v-else class="info-grid dhx-grid">
        <div class="info-card">
          <span class="info-label">Email</span>
          <input v-model="sigEmail" class="tool-input mono" style="width: 100%" placeholder="user@example.com" />
        </div>
        <div class="info-card">
          <span class="info-label">Name</span>
          <input v-model="sigName" class="tool-input mono" style="width: 100%" placeholder="Nama user" />
        </div>
        <div class="info-card">
          <span class="info-label">Group IDs (pisah koma)</span>
          <input v-model="sigGroups" class="tool-input mono" style="width: 100%" placeholder="1,2,3" />
        </div>
      </div>

      <div class="info-card dhx-key-card">
        <div class="dhx-head">
          <span class="info-label">Key (default 32 byte)</span>
          <span class="pane-meta">{{ utf8Bytes(key).length }} byte</span>
        </div>
        <input v-model="key" class="tool-input mono" style="width: 100%" spellcheck="false" />
        <span class="info-sub">IV yang dipakai: <code>{{ key.slice(0, 16) }}</code> (key[:16])</span>
      </div>

      <div class="tool-toolbar dhx-actions">
        <div class="toolbar-group">
          <button type="button" class="tool-btn tool-btn-primary" @click="buildSignature">Generate Signature</button>
          <button type="button" class="tool-btn" :disabled="!sigOutput" @click="verifySignature">Decrypt Balik (Verifikasi)</button>
        </div>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!sigOutput" @click="copyText(sigOutput, 'Signature disalin!')">
          Copy Signature
        </button>
      </div>

      <div v-if="sigPlain || sigOutput" class="info-grid dhx-grid">
        <div class="info-card">
          <div class="dhx-head">
            <span class="info-label">Plaintext Signature</span>
            <button v-if="sigPlain" type="button" class="mini-link-btn" @click="copyText(sigPlain, 'Plaintext disalin!')">Copy</button>
          </div>
          <code class="info-value dhx-break">{{ sigPlain || '—' }}</code>
        </div>
        <div class="info-card">
          <div class="dhx-head">
            <span class="info-label">Signature (Hex Ciphertext)</span>
            <button v-if="sigOutput" type="button" class="mini-link-btn" @click="copyText(sigOutput, 'Signature disalin!')">Copy</button>
          </div>
          <code class="info-value dhx-break">{{ sigOutput || '—' }}</code>
        </div>
      </div>
      <div v-if="sigVerify" class="info-alert-ok" style="margin-top: 0.9rem">
        <strong>Hasil Decrypt Signature:</strong> <code>{{ sigVerify }}</code>
      </div>
    </template>

    <!-- ================= TOKEN STRING ================= -->
    <template v-else>
      <div class="info-card dhx-key-card">
        <div class="dhx-head">
          <span class="info-label">Token (minimal 32 karakter)</span>
          <span class="pane-meta">{{ tokenStr.length }} char</span>
        </div>
        <input v-model="tokenStr" class="tool-input mono" style="width: 100%" spellcheck="false" placeholder="Tempel token / access token di sini..." />
        <span v-if="tokenStr.length >= 32" class="info-sub">
          IV = <code>{{ tokenStr.slice(0, 16) }}</code> · Key = <code>{{ tokenStr.slice(-32) }}</code>
        </span>
      </div>

      <div class="toolbar-group dhx-row">
        <div class="segmented-control">
          <button type="button" class="seg-btn" :class="{ active: tokMode === 'encrypt' }" @click="tokMode = 'encrypt'">EncryptString</button>
          <button type="button" class="seg-btn" :class="{ active: tokMode === 'decrypt' }" @click="tokMode = 'decrypt'">DecryptString</button>
        </div>
      </div>

      <div class="tool-toolbar dhx-actions">
        <div class="toolbar-group">
          <button type="button" class="tool-btn tool-btn-primary" :disabled="busy" @click="runToken">
            {{ busy ? 'Memproses...' : tokMode === 'encrypt' ? 'Encrypt →' : '← Decrypt' }}
          </button>
        </div>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!tokOut" @click="copyText(tokOut, 'Hasil disalin!')">
          Copy Output
        </button>
      </div>

      <div class="split-editor">
        <div class="editor-pane">
          <div class="pane-header"><span>{{ tokMode === 'encrypt' ? 'Plaintext (src)' : 'Ciphertext Base64' }}</span></div>
          <textarea v-model="tokInput" class="code-textarea compact" spellcheck="false" :placeholder="tokMode === 'encrypt' ? 'Tulis teks...' : 'Tempel Base64...'"></textarea>
        </div>
        <div class="editor-pane">
          <div class="pane-header">
            <span>{{ tokMode === 'encrypt' ? 'Output Base64' : 'Plaintext' }}</span>
            <span class="pane-meta">{{ tokOut.length }} chars</span>
          </div>
          <textarea :value="tokOut" class="code-textarea compact" spellcheck="false" readonly></textarea>
        </div>
      </div>
    </template>
  </section>
</template>

<script setup>
import { ref, watch } from 'vue';
import { useToolCopy } from './useToolCopy';
import {
  bytesToHex,
  hexToBytes,
  bytesToB64,
  b64ToBytes,
  utf8Bytes,
  bytesToUtf8,
  aesCbcEncrypt,
  aesCbcDecrypt,
} from './cryptoHelpers';

const { copyText, toastStore } = useToolCopy();

const DEFAULT_KEY = 'X4uBQg5ZNyJwWEdTM3LHGxatezcmRApk';

const tab = ref('hex');
const busy = ref(false);
const err = ref('');

/* Hex AES */
const key = ref(DEFAULT_KEY);
const iv = ref(DEFAULT_KEY.slice(0, 16));
const hexMode = ref('decrypt');
const hexInput = ref('');
const hexOut = ref('');

watch(key, (newKey, oldKey) => {
  if (iv.value === String(oldKey || '').slice(0, 16)) {
    iv.value = String(newKey).slice(0, 16);
  }
});

watch(tab, () => {
  err.value = '';
});

function getKeyIv() {
  const kb = utf8Bytes(key.value.trim());
  if (![16, 32].includes(kb.length)) {
    throw new Error(`Key harus 16 atau 32 byte (saat ini ${kb.length} byte).`);
  }
  const ivb = utf8Bytes(iv.value.trim());
  if (ivb.length !== 16) {
    throw new Error(`IV harus 16 byte (saat ini ${ivb.length} byte).`);
  }
  return { kb, ivb };
}

async function runHex() {
  err.value = '';
  busy.value = true;
  try {
    const { kb, ivb } = getKeyIv();
    if (hexMode.value === 'encrypt') {
      if (!hexInput.value) throw new Error('Plaintext masih kosong.');
      const ct = await aesCbcEncrypt(kb, ivb, utf8Bytes(hexInput.value));
      hexOut.value = bytesToHex(ct);
      toastStore.showToast('Plaintext berhasil dienkripsi ke Hex!');
    } else {
      const raw = hexInput.value.trim();
      if (!raw) throw new Error('Ciphertext masih kosong.');
      const bytes = hexToBytes(raw.replace(/_/g, '/'));
      hexOut.value = bytesToUtf8(await aesCbcDecrypt(kb, ivb, bytes));
      toastStore.showToast('Ciphertext Hex berhasil didekripsi!');
    }
  } catch (e) {
    err.value = `Gagal: ${e.message}`;
    hexOut.value = '';
  } finally {
    busy.value = false;
  }
}

/* Signature builder */
const sigType = ref('token');
const sigExpiryMin = ref(120);
const sigToken = ref('');
const sigEmail = ref('');
const sigName = ref('');
const sigGroups = ref('');
const sigPlain = ref('');
const sigOutput = ref('');
const sigVerify = ref('');

async function buildSignature() {
  err.value = '';
  sigVerify.value = '';
  try {
    const { kb, ivb } = getKeyIv();
    const expMicros = (BigInt(Date.now()) + BigInt(Math.max(1, Number(sigExpiryMin.value) || 120)) * 60000n) * 1000n;
    let plain;
    if (sigType.value === 'token') {
      if (!sigToken.value) throw new Error('Token masih kosong.');
      plain = `${sigToken.value}|${expMicros}`;
    } else {
      if (!sigEmail.value.trim()) throw new Error('Email wajib diisi.');
      const groups = sigGroups.value
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .join(',');
      plain = `${sigEmail.value.trim()}|${sigName.value.trim()}|${groups}|${expMicros}`;
    }
    const ct = await aesCbcEncrypt(kb, ivb, utf8Bytes(plain));
    sigPlain.value = plain;
    sigOutput.value = bytesToHex(ct);
    toastStore.showToast('Signature berhasil dibuat!');
  } catch (e) {
    err.value = `Generate signature gagal: ${e.message}`;
    sigOutput.value = '';
  }
}

async function verifySignature() {
  err.value = '';
  sigVerify.value = '';
  try {
    const { kb, ivb } = getKeyIv();
    const ct = hexToBytes(sigOutput.value.trim());
    sigVerify.value = bytesToUtf8(await aesCbcDecrypt(kb, ivb, ct));
  } catch (e) {
    err.value = `Verifikasi gagal: ${e.message}`;
  }
}

/* Token string */
const tokenStr = ref('');
const tokMode = ref('encrypt');
const tokInput = ref('');
const tokOut = ref('');

function tokenKeyIv() {
  if (tokenStr.value.length < 32) {
    throw new Error('Token minimal 32 karakter.');
  }
  const kb = utf8Bytes(tokenStr.value.slice(-32));
  const ivb = utf8Bytes(tokenStr.value.slice(0, 16));
  return { kb, ivb };
}

async function runToken() {
  err.value = '';
  busy.value = true;
  try {
    const { kb, ivb } = tokenKeyIv();
    if (tokMode.value === 'encrypt') {
      if (!tokInput.value) throw new Error('Plaintext masih kosong.');
      const ct = await aesCbcEncrypt(kb, ivb, utf8Bytes(tokInput.value));
      tokOut.value = bytesToB64(ct);
      toastStore.showToast('EncryptString berhasil!');
    } else {
      const raw = tokInput.value.trim();
      if (!raw) throw new Error('Ciphertext masih kosong.');
      tokOut.value = bytesToUtf8(await aesCbcDecrypt(kb, ivb, b64ToBytes(raw)));
      toastStore.showToast('DecryptString berhasil!');
    }
  } catch (e) {
    err.value = `Gagal: ${e.message}`;
    tokOut.value = '';
  } finally {
    busy.value = false;
  }
}

function clearAll() {
  err.value = '';
  hexInput.value = '';
  hexOut.value = '';
  sigToken.value = '';
  sigEmail.value = '';
  sigName.value = '';
  sigGroups.value = '';
  sigPlain.value = '';
  sigOutput.value = '';
  sigVerify.value = '';
  tokenStr.value = '';
  tokInput.value = '';
  tokOut.value = '';
}
</script>

<style scoped>
.dhx-note {
  font-size: 0.82rem;
  line-height: 1.6;
}
.dhx-note code {
  font-family: var(--font-mono);
  font-size: 0.78rem;
  word-break: break-all;
}
.dhx-key-card {
  margin-bottom: 1rem;
}
.dhx-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  flex-wrap: wrap;
}
.dhx-row {
  margin-bottom: 0.85rem;
}
.dhx-actions {
  border-bottom: none;
  padding-bottom: 0;
  margin-bottom: 0.75rem;
}
.dhx-grid {
  margin-bottom: 0.5rem;
}
.dhx-break {
  font-size: 0.8rem;
  line-height: 1.55;
  word-break: break-all;
  max-height: 150px;
  overflow: auto;
}
.info-alert-ok {
  border: 1px solid rgba(16, 185, 129, 0.35);
  background: rgba(16, 185, 129, 0.08);
  border-radius: var(--radius-md);
  padding: 0.8rem 0.95rem;
  font-size: 0.85rem;
  color: var(--text-main);
  word-break: break-all;
}
.info-alert-ok code {
  font-family: var(--font-mono);
  color: var(--accent-emerald);
}
</style>
