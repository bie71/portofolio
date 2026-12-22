<template>
  <section class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <div class="segmented-control">
          <button type="button" class="seg-btn" :class="{ active: mode === 'decrypt' }" @click="mode = 'decrypt'">Decrypt</button>
          <button type="button" class="seg-btn" :class="{ active: mode === 'encrypt' }" @click="mode = 'encrypt'">Encrypt</button>
        </div>
        <label class="toolbar-label">
          Format:
          <select v-model="format" class="tool-select">
            <option value="hex">Hex (IVHEX-CIPHERHEX)</option>
            <option value="base64">Base64 (slash → underscore)</option>
          </select>
        </label>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" @click="clearAll">Clear</button>
      </div>
    </div>

    <div v-if="err" class="tool-alert tool-alert-error">{{ err }}</div>

    <div class="tool-alert tool-alert-warn csp-note">
      <strong>Referensi <code>decrypt_cusparam</code>:</strong> AES-CBC + PKCS#7.
      Mode <strong>Hex</strong> memakai key 32 byte dan format <code>hex(IV16)-hex(ciphertext)</code> (default key
      <code>d1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6</code>). Payload custparam dapat terdiri dari 2 lapis:
      lapis luar berisi <code>enc(msisdn)|uuid|timestamp|operator</code>, lapis pertama didekripsi ulang untuk
      mendapatkan MSISDN. Mode <strong>Base64</strong> memakai IV 16 karakter (default <code>key[:16]</code>)
      dan output Base64 dengan <code>/</code> diganti <code>_</code>.
    </div>

    <div class="info-card csp-key-card">
      <div class="csp-card-head">
        <span class="info-label">
          Key / Secret ({{ format === 'hex' ? 'wajib 32 byte' : '16 / 24 / 32 byte' }})
        </span>
        <span class="pane-meta">{{ keyByteLength }} byte</span>
      </div>
      <input
        v-model="key"
        class="tool-input mono"
        style="width: 100%"
        spellcheck="false"
        placeholder="Masukkan key..."
      />
      <template v-if="format === 'base64'">
        <div class="csp-card-head" style="margin-top: 0.65rem">
          <span class="info-label">IV (wajib 16 karakter)</span>
          <div class="toolbar-group">
            <span class="pane-meta">{{ ivByteLength }} byte</span>
            <button type="button" class="mini-link-btn" @click="iv = key.slice(0, 16)">Pakai key[:16]</button>
          </div>
        </div>
        <input
          v-model="iv"
          class="tool-input mono"
          style="width: 100%"
          spellcheck="false"
          placeholder="16 karakter IV..."
        />
      </template>
    </div>

    <!-- ================= ENCRYPT ================= -->
    <template v-if="mode === 'encrypt'">
      <template v-if="format === 'hex' && layer === '2'">
        <div class="toolbar-group csp-layer-row">
          <label class="toolbar-label">
            Jumlah Lapis:
            <select v-model="layer" class="tool-select">
              <option value="1">1 Lapis (plaintext langsung)</option>
              <option value="2">2 Lapis (CustParam: MSISDN + metadata)</option>
            </select>
          </label>
        </div>

        <div class="info-grid">
          <div class="info-card">
            <span class="info-label">MSISDN / Plaintext Lapis 1</span>
            <input v-model="encMsisdn" class="tool-input mono" style="width: 100%" placeholder="6281234567890" />
          </div>
          <div class="info-card">
            <div class="csp-card-head">
              <span class="info-label">UUID (Field ke-2)</span>
              <button type="button" class="mini-link-btn" @click="newUuid">Generate</button>
            </div>
            <input v-model="encUuid" class="tool-input mono" style="width: 100%" placeholder="uuid..." />
          </div>
          <div class="info-card">
            <div class="csp-card-head">
              <span class="info-label">Timestamp / Tanggal (Field ke-3)</span>
              <button type="button" class="mini-link-btn" @click="encTimestamp = String(Math.floor(Date.now() / 1000))">Sekarang</button>
            </div>
            <input v-model="encTimestamp" class="tool-input mono" style="width: 100%" placeholder="Unix seconds..." />
          </div>
          <div class="info-card">
            <span class="info-label">Operator (Field ke-4, opsional)</span>
            <input v-model="encOperator" class="tool-input mono" style="width: 100%" placeholder="myTelkomsel" />
          </div>
        </div>
      </template>

      <template v-else>
        <div v-if="format === 'hex'" class="toolbar-group csp-layer-row">
          <label class="toolbar-label">
            Jumlah Lapis:
            <select v-model="layer" class="tool-select">
              <option value="1">1 Lapis (plaintext langsung)</option>
              <option value="2">2 Lapis (CustParam: MSISDN + metadata)</option>
            </select>
          </label>
        </div>
      </template>

      <div class="tool-toolbar csp-actions">
        <div class="toolbar-group">
          <button type="button" class="tool-btn tool-btn-primary" :disabled="busy" @click="runEncrypt">
            {{ busy ? 'Memproses...' : 'Encrypt →' }}
          </button>
        </div>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!output" @click="copyText(output, 'Ciphertext disalin!')">
          Copy Output
        </button>
      </div>

      <div v-if="format === 'hex' && layer === '2'" class="split-editor single-pane">
        <div class="editor-pane">
          <div class="pane-header">
            <span>Output Ciphertext Lapis Luar (hex IV-ciphertext)</span>
            <span class="pane-meta">{{ output.length }} chars</span>
          </div>
          <textarea :value="output" class="code-textarea compact" spellcheck="false" readonly></textarea>
        </div>
      </div>
      <div v-else class="split-editor">
        <div class="editor-pane">
          <div class="pane-header"><span>Plaintext</span></div>
          <textarea
            v-model="plainInput"
            class="code-textarea compact"
            spellcheck="false"
            placeholder="Tulis plaintext yang akan dienkripsi..."
          ></textarea>
        </div>
        <div class="editor-pane">
          <div class="pane-header">
            <span>Output Ciphertext ({{ format === 'hex' ? 'Hex IV-ciphertext' : 'Base64 slash→underscore' }})</span>
            <span class="pane-meta">{{ output.length }} chars</span>
          </div>
          <textarea :value="output" class="code-textarea compact" spellcheck="false" readonly></textarea>
        </div>
      </div>

      <div v-if="format === 'hex' && layer === '2' && (encPreviewOuter || encPreviewInner)" class="info-grid" style="margin-top: 0.9rem">
        <div class="info-card">
          <div class="csp-card-head">
            <span class="info-label">Ciphertext Lapis 1 (MSISDN)</span>
            <button type="button" class="mini-link-btn" @click="copyText(encPreviewInner, 'Lapis 1 disalin!')">Copy</button>
          </div>
          <code class="info-value csp-break">{{ encPreviewInner }}</code>
        </div>
        <div class="info-card">
          <div class="csp-card-head">
            <span class="info-label">Plaintext Lapis Luar (sebelum encrypt akhir)</span>
            <button type="button" class="mini-link-btn" @click="copyText(encPreviewOuter, 'Plaintext lapis luar disalin!')">Copy</button>
          </div>
          <code class="info-value csp-break">{{ encPreviewOuter }}</code>
        </div>
      </div>
    </template>

    <!-- ================= DECRYPT ================= -->
    <template v-else>
      <div class="tool-toolbar csp-actions">
        <div class="toolbar-group">
          <button type="button" class="tool-btn tool-btn-primary" :disabled="busy" @click="runDecrypt">
            {{ busy ? 'Memproses...' : '← Decrypt' }}
          </button>
          <label v-if="format === 'hex'" class="checkbox-label">
            <input v-model="autoTwoLayer" type="checkbox" />
            Auto decrypt lapis ke-2 (jika terdeteksi)
          </label>
        </div>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!output" @click="copyText(output, 'Plaintext disalin!')">
          Copy Plaintext
        </button>
      </div>

      <div class="split-editor">
        <div class="editor-pane">
          <div class="pane-header">
            <span>Input Ciphertext ({{ format === 'hex' ? 'IVHEX-CIPHERHEX' : 'Base64 _ → /' }})</span>
          </div>
          <textarea
            v-model="cipherInput"
            class="code-textarea compact"
            spellcheck="false"
            placeholder="Tempel ciphertext di sini..."
          ></textarea>
        </div>
        <div class="editor-pane">
          <div class="pane-header">
            <span>Plaintext Lapis Luar</span>
            <span class="pane-meta">{{ output.length }} chars</span>
          </div>
          <textarea :value="output" class="code-textarea compact" spellcheck="false" readonly></textarea>
        </div>
      </div>

      <div v-if="innerError" class="tool-alert tool-alert-warn" style="margin-top: 0.9rem">{{ innerError }}</div>

      <div v-if="innerResult" class="info-card" style="margin-top: 0.9rem; border-color: rgba(16, 185, 129, 0.35)">
        <div class="csp-card-head">
          <span class="info-label">Hasil Decrypt Lapis ke-2 (MSISDN / Plaintext)</span>
          <button type="button" class="mini-link-btn" @click="copyText(innerResult, 'Hasil lapis 2 disalin!')">Copy</button>
        </div>
        <code class="info-value" style="color: var(--accent-emerald)">{{ innerResult }}</code>
      </div>

      <template v-if="parsedParts.length">
        <div class="info-label" style="display: block; margin: 1rem 0 0.5rem">Komponen Payload (split oleh |)</div>
        <div class="info-grid">
          <div v-for="(part, idx) in parsedParts" :key="idx" class="info-card">
            <span class="info-label">{{ part.label }}</span>
            <code class="info-value csp-break">{{ part.value || '—' }}</code>
          </div>
        </div>
      </template>
    </template>
  </section>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { useToolCopy } from './useToolCopy';
import {
  bytesToHex,
  hexToBytes,
  bytesToB64,
  b64ToBytes,
  utf8Bytes,
  bytesToUtf8,
  randomBytes,
  aesCbcEncrypt,
  aesCbcDecrypt,
} from './cryptoHelpers';

const { copyText, toastStore } = useToolCopy();

const DEFAULT_KEY = 'd1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6';

const mode = ref('decrypt');
const format = ref('hex');
const key = ref(DEFAULT_KEY);
const iv = ref(DEFAULT_KEY.slice(0, 16));
const layer = ref('1');
const autoTwoLayer = ref(true);

const plainInput = ref('');
const cipherInput = ref('');
const output = ref('');
const innerResult = ref('');
const innerError = ref('');
const parsedParts = ref([]);
const err = ref('');
const busy = ref(false);

const encMsisdn = ref('');
const encUuid = ref(makeUuid());
const encTimestamp = ref(String(Math.floor(Date.now() / 1000)));
const encOperator = ref('myTelkomsel');
const encPreviewInner = ref('');
const encPreviewOuter = ref('');

const keyByteLength = computed(() => utf8Bytes(key.value.trim()).length);
const ivByteLength = computed(() => utf8Bytes(iv.value.trim()).length);

watch(key, (newKey, oldKey) => {
  if (iv.value === String(oldKey || '').slice(0, 16)) {
    iv.value = String(newKey).slice(0, 16);
  }
});

watch(format, (next) => {
  if (next === 'base64') layer.value = '1';
  err.value = '';
});

watch(mode, () => {
  err.value = '';
});

function makeUuid() {
  try {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  } catch {
    // fallback di bawah
  }
  const b = randomBytes(16);
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = bytesToHex(b);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

function newUuid() {
  encUuid.value = makeUuid();
}

function getKeyBytes() {
  const kb = utf8Bytes(key.value.trim());
  if (format.value === 'hex') {
    if (kb.length !== 32) {
      throw new Error(`Key mode Hex harus 32 byte (saat ini ${kb.length} byte).`);
    }
  } else if (![16, 24, 32].includes(kb.length)) {
    throw new Error(`Key mode Base64 harus 16, 24, atau 32 byte (saat ini ${kb.length} byte).`);
  }
  return kb;
}

function getIvBytes() {
  const ivBytes = utf8Bytes(iv.value.trim());
  if (ivBytes.length !== 16) {
    throw new Error(`IV harus 16 byte (saat ini ${ivBytes.length} byte).`);
  }
  return ivBytes;
}

async function hexEncrypt(keyBytes, plaintext) {
  const ivBytes = randomBytes(16);
  const ct = await aesCbcEncrypt(keyBytes, ivBytes, utf8Bytes(plaintext));
  return `${bytesToHex(ivBytes)}-${bytesToHex(ct)}`;
}

async function hexDecrypt(keyBytes, encrypted) {
  const parts = String(encrypted).trim().split('-');
  if (parts.length !== 2) throw new Error('Format harus IVHEX-CIPHERHEX.');
  const ivBytes = hexToBytes(parts[0]);
  if (ivBytes.length !== 16) throw new Error('IV hex harus 16 byte (32 hex chars).');
  const ct = hexToBytes(parts[1]);
  if (!ct.length || ct.length % 16 !== 0) throw new Error('Panjang ciphertext harus kelipatan 16 byte.');
  return bytesToUtf8(await aesCbcDecrypt(keyBytes, ivBytes, ct));
}

async function base64Encrypt(keyBytes, plaintext) {
  const ivBytes = getIvBytes();
  const ct = await aesCbcEncrypt(keyBytes, ivBytes, utf8Bytes(plaintext));
  return bytesToB64(ct).replace(/\//g, '_');
}

async function base64Decrypt(keyBytes, encrypted) {
  const ivBytes = getIvBytes();
  const ct = b64ToBytes(String(encrypted).trim());
  if (!ct.length || ct.length % 16 !== 0) throw new Error('Panjang ciphertext Base64 tidak valid (harus kelipatan 16 byte).');
  return bytesToUtf8(await aesCbcDecrypt(keyBytes, ivBytes, ct));
}

function parsePayloadParts(text) {
  if (!text || !text.includes('|')) return [];
  const labels = ['Lapis 1 (Ciphertext MSISDN)', 'UUID', 'Timestamp / Tanggal', 'Operator', 'Field 5', 'Field 6'];
  return text.split('|').map((value, idx) => ({ label: labels[idx] || `Field ${idx + 1}`, value }));
}

async function runEncrypt() {
  err.value = '';
  busy.value = true;
  innerResult.value = '';
  innerError.value = '';
  parsedParts.value = [];
  encPreviewInner.value = '';
  encPreviewOuter.value = '';
  try {
    const keyBytes = getKeyBytes();
    if (format.value === 'base64') {
      if (!plainInput.value) throw new Error('Plaintext masih kosong.');
      output.value = await base64Encrypt(keyBytes, plainInput.value);
    } else if (layer.value === '2') {
      if (!encMsisdn.value.trim()) throw new Error('MSISDN / plaintext lapis 1 wajib diisi.');
      const innerCipher = await hexEncrypt(keyBytes, encMsisdn.value.trim());
      const fields = [innerCipher, encUuid.value.trim(), encTimestamp.value.trim()];
      if (encOperator.value.trim()) fields.push(encOperator.value.trim());
      const outerPlain = fields.join('|');
      const outerCipher = await hexEncrypt(keyBytes, outerPlain);
      encPreviewInner.value = innerCipher;
      encPreviewOuter.value = outerPlain;
      output.value = outerCipher;
    } else {
      if (!plainInput.value) throw new Error('Plaintext masih kosong.');
      output.value = await hexEncrypt(keyBytes, plainInput.value);
    }
    toastStore.showToast('Ciphertext berhasil dibuat!');
  } catch (e) {
    err.value = `Encrypt gagal: ${e.message}`;
    output.value = '';
  } finally {
    busy.value = false;
  }
}

async function runDecrypt() {
  err.value = '';
  busy.value = true;
  innerResult.value = '';
  innerError.value = '';
  parsedParts.value = [];
  try {
    const keyBytes = getKeyBytes();
    if (!cipherInput.value.trim()) throw new Error('Ciphertext masih kosong.');
    let plain;
    if (format.value === 'base64') {
      plain = await base64Decrypt(keyBytes, cipherInput.value);
    } else {
      plain = await hexDecrypt(keyBytes, cipherInput.value);
    }
    output.value = plain;
    parsedParts.value = parsePayloadParts(plain);

    if (format.value === 'hex' && autoTwoLayer.value && parsedParts.value.length > 1) {
      const first = parsedParts.value[0].value;
      if (/^[0-9a-fA-F]+-[0-9a-fA-F]+$/.test(first.trim())) {
        try {
          innerResult.value = await hexDecrypt(keyBytes, first);
        } catch (e) {
          innerError.value = `Lapis ke-2 terdeteksi tetapi gagal didekripsi: ${e.message}`;
        }
      }
    }
    toastStore.showToast('Ciphertext berhasil didekripsi!');
  } catch (e) {
    err.value = `Decrypt gagal (pastikan key, IV, dan format cocok): ${e.message}`;
    output.value = '';
  } finally {
    busy.value = false;
  }
}

function clearAll() {
  err.value = '';
  plainInput.value = '';
  cipherInput.value = '';
  output.value = '';
  innerResult.value = '';
  innerError.value = '';
  parsedParts.value = [];
  encMsisdn.value = '';
  encPreviewInner.value = '';
  encPreviewOuter.value = '';
}
</script>

<style scoped>
.csp-note {
  font-size: 0.82rem;
  line-height: 1.6;
}
.csp-note code {
  font-family: var(--font-mono);
  font-size: 0.78rem;
  word-break: break-all;
}
.csp-key-card {
  margin-bottom: 1rem;
}
.csp-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  flex-wrap: wrap;
}
.csp-layer-row {
  margin-bottom: 0.85rem;
}
.csp-actions {
  margin-top: 0.9rem;
  border-bottom: none;
  padding-bottom: 0;
  margin-bottom: 0.75rem;
}
.csp-break {
  font-size: 0.8rem;
  line-height: 1.55;
  word-break: break-all;
  max-height: 110px;
  overflow: auto;
}
</style>
