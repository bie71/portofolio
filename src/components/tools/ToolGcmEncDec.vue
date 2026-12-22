<template>
  <section class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <div class="segmented-control">
          <button type="button" class="seg-btn" :class="{ active: tab === 'standard' }" @click="tab = 'standard'">AES-GCM Standard</button>
          <button type="button" class="seg-btn" :class="{ active: tab === 'custparam' }" @click="tab = 'custparam'">GCM Custparam (Nonce 16)</button>
        </div>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" @click="clearAll">Clear</button>
      </div>
    </div>

    <div v-if="err" class="tool-alert tool-alert-error">{{ err }}</div>

    <!-- ================= STANDARD ================= -->
    <template v-if="tab === 'standard'">
      <div class="tool-alert tool-alert-warn gcm-note">
        <strong>Referensi <code>GCM-ENC-DEC/helper.go</code>:</strong> AES-GCM nonce 12 byte (standar),
        output <code>nonce || ciphertext || tag</code> dalam Base64 atau Hex. Key wajib 16, 24, atau 32 byte.
        Contoh key di bawah berasal dari unit test helper (ganti dengan <code>GCM_SECRET_KEY</code> milikmu).
      </div>

      <div class="info-card gcm-card">
        <div class="gcm-head">
          <span class="info-label">Secret Key (16 / 24 / 32 byte)</span>
          <span class="pane-meta">{{ utf8Bytes(stdKey).length }} byte</span>
        </div>
        <input v-model="stdKey" class="tool-input mono" style="width: 100%" spellcheck="false" placeholder="GCM_SECRET_KEY..." />
      </div>

      <div class="toolbar-group gcm-row">
        <div class="segmented-control">
          <button type="button" class="seg-btn" :class="{ active: stdMode === 'encrypt' }" @click="stdMode = 'encrypt'">Encrypt</button>
          <button type="button" class="seg-btn" :class="{ active: stdMode === 'decrypt' }" @click="stdMode = 'decrypt'">Decrypt</button>
        </div>
        <label class="toolbar-label">
          Format:
          <select v-model="stdFormat" class="tool-select">
            <option value="base64">Base64</option>
            <option value="hex">Hex</option>
          </select>
        </label>
        <label v-if="stdMode === 'decrypt'" class="toolbar-label">
          Max Age (detik):
          <input v-model.number="maxAgeSec" type="number" min="1" class="tool-input mono" style="width: 92px" />
        </label>
      </div>

      <div class="tool-toolbar gcm-actions">
        <div class="toolbar-group">
          <button type="button" class="tool-btn tool-btn-primary" :disabled="busy" @click="runStd">
            {{ busy ? 'Memproses...' : stdMode === 'encrypt' ? 'Encrypt →' : '← Decrypt' }}
          </button>
        </div>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!stdOut" @click="copyText(stdOut, 'Hasil disalin!')">
          Copy Output
        </button>
      </div>

      <div class="split-editor">
        <div class="editor-pane">
          <div class="pane-header"><span>{{ stdMode === 'encrypt' ? 'Plaintext' : 'Ciphertext (nonce+ciphertext+tag)' }}</span></div>
          <textarea
            v-model="stdInput"
            class="code-textarea compact"
            spellcheck="false"
            :placeholder="stdMode === 'encrypt' ? 'Tulis plaintext...' : 'Tempel ciphertext Base64/Hex...'"
          ></textarea>
        </div>
        <div class="editor-pane">
          <div class="pane-header">
            <span>{{ stdMode === 'encrypt' ? `Output ${stdFormat === 'hex' ? 'Hex' : 'Base64'}` : 'Plaintext' }}</span>
            <span class="pane-meta">{{ stdOut.length }} chars</span>
          </div>
          <textarea :value="stdOut" class="code-textarea compact" spellcheck="false" readonly></textarea>
        </div>
      </div>

      <div v-if="stdValidation" class="info-card gcm-validation" :style="{ borderColor: stdValidation.ok ? 'rgba(16,185,129,0.4)' : 'rgba(248,113,113,0.4)' }">
        <span class="info-label">Validasi Payload EznetRedirectResponse ({{ stdValidation.mode }})</span>
        <div class="info-value" :style="{ color: stdValidation.ok ? 'var(--accent-emerald)' : '#f87171' }">
          {{ stdValidation.ok ? 'VALID' : stdValidation.status }}
        </div>
        <div v-if="stdValidation.payload" class="gcm-validate-grid">
          <div><span class="info-label">orderID</span><code class="gcm-code">{{ stdValidation.payload.orderID || '—' }}</code></div>
          <div><span class="info-label">redirectUrl</span><code class="gcm-code">{{ stdValidation.payload.redirectUrl || '—' }}</code></div>
          <div><span class="info-label">timestamp</span><code class="gcm-code">{{ stdValidation.timestampText }}</code></div>
        </div>
      </div>
    </template>

    <!-- ================= CUSTPARAM ================= -->
    <template v-else>
      <div class="tool-alert tool-alert-warn gcm-note">
        <strong>Referensi <code>enc_custparam.go</code>:</strong> AES-GCM dengan nonce 16 byte
        (<code>NewGCMWithNonceSize</code>), format <code>hex(IV)-hex(ciphertext+tag)</code>. Enkripsi dua lapis:
        <code>enc(MSISDN)</code> → <code>enc(msisdn)|timestamp</code> → <code>enc(custParam)</code>.
        Default key contoh dari test: <code>n1x7teq7zPeDX4KkzjuW2fbpH11PA3yI</code>.
      </div>

      <div class="info-grid gcm-grid">
        <div class="info-card">
          <div class="gcm-head">
            <span class="info-label">Key / Password (16/24/32 byte)</span>
            <span class="pane-meta">{{ utf8Bytes(cpKey).length }} byte</span>
          </div>
          <input v-model="cpKey" class="tool-input mono" style="width: 100%" spellcheck="false" placeholder="Key..." />
        </div>
        <div class="info-card">
          <div class="gcm-head">
            <span class="info-label">IV Hex (16 byte = 32 hex)</span>
            <div class="toolbar-group">
              <button type="button" class="mini-link-btn" @click="cpIv = bytesToHex(randomBytes(16))">Random</button>
              <button type="button" class="mini-link-btn" @click="cpIv = 'b1d838593724504510c88a6914ea46dc'">IV Test</button>
            </div>
          </div>
          <input v-model="cpIv" class="tool-input mono" style="width: 100%" spellcheck="false" placeholder="32 hex chars..." />
        </div>
      </div>

      <div class="toolbar-group gcm-row">
        <div class="segmented-control">
          <button type="button" class="seg-btn" :class="{ active: cpMode === 'decrypt' }" @click="cpMode = 'decrypt'">Decrypt 2 Lapis</button>
          <button type="button" class="seg-btn" :class="{ active: cpMode === 'encrypt' }" @click="cpMode = 'encrypt'">Encrypt 2 Lapis</button>
        </div>
      </div>

      <!-- ENCRYPT CUSTPARAM -->
      <template v-if="cpMode === 'encrypt'">
        <div class="info-grid gcm-grid">
          <div class="info-card">
            <span class="info-label">MSISDN / Plaintext Lapis 1</span>
            <input v-model="cpMsisdn" class="tool-input mono" style="width: 100%" placeholder="123456" />
          </div>
          <div class="info-card">
            <div class="gcm-head">
              <span class="info-label">Timestamp (Unix seconds)</span>
              <button type="button" class="mini-link-btn" @click="cpTimestamp = String(Math.floor(Date.now() / 1000))">Sekarang</button>
            </div>
            <input v-model="cpTimestamp" class="tool-input mono" style="width: 100%" placeholder="Unix seconds..." />
          </div>
        </div>

        <div class="tool-toolbar gcm-actions">
          <div class="toolbar-group">
            <button type="button" class="tool-btn tool-btn-primary" :disabled="busy" @click="runCpEncrypt">
              {{ busy ? 'Memproses...' : 'Encrypt Custparam →' }}
            </button>
          </div>
          <button type="button" class="tool-btn tool-btn-emerald" :disabled="!cpOut" @click="copyText(cpOut, 'Ciphertext custparam disalin!')">
            Copy Output
          </button>
        </div>

        <div v-if="cpOut" class="info-grid gcm-grid">
          <div class="info-card">
            <div class="gcm-head">
              <span class="info-label">Ciphertext Lapis 1 (enc(MSISDN))</span>
              <button type="button" class="mini-link-btn" @click="copyText(cpInner, 'Lapis 1 disalin!')">Copy</button>
            </div>
            <code class="info-value gcm-break">{{ cpInner }}</code>
          </div>
          <div class="info-card">
            <div class="gcm-head">
              <span class="info-label">Plaintext Lapis 2 (sebelum encrypt akhir)</span>
              <button type="button" class="mini-link-btn" @click="copyText(cpMid, 'Plaintext lapis 2 disalin!')">Copy</button>
            </div>
            <code class="info-value gcm-break">{{ cpMid }}</code>
          </div>
        </div>

        <div class="editor-pane" style="margin-top: 0.9rem">
          <div class="pane-header">
            <span>Output Final (hex(IV)-hex(ciphertext+tag))</span>
            <span class="pane-meta">{{ cpOut.length }} chars</span>
          </div>
          <textarea :value="cpOut" class="code-textarea compact" spellcheck="false" readonly placeholder="Klik Encrypt Custparam..."></textarea>
        </div>
      </template>

      <!-- DECRYPT CUSTPARAM -->
      <template v-else>
        <div class="toolbar-group gcm-row">
          <label class="checkbox-label">
            <input v-model="cpValidateTs" type="checkbox" />
            Validasi timestamp payload / lapis luar (&lt;= 1 menit, sesuai enc_custparam.go)
          </label>
        </div>

        <div class="tool-toolbar gcm-actions">
          <div class="toolbar-group">
            <button type="button" class="tool-btn tool-btn-primary" :disabled="busy" @click="runCpDecrypt">
              {{ busy ? 'Memproses...' : '← Decrypt Custparam' }}
            </button>
          </div>
          <button type="button" class="tool-btn tool-btn-emerald" :disabled="!cpOut" @click="copyText(cpOut, 'Plaintext MSISDN disalin!')">
            Copy MSISDN
          </button>
        </div>

        <div class="editor-pane">
          <div class="pane-header"><span>Input Ciphertext (IVHEX-CIPHERHEX)</span></div>
          <textarea
            v-model="cpInput"
            class="code-textarea compact"
            spellcheck="false"
            placeholder="Tempel ciphertext custparam di sini..."
          ></textarea>
        </div>

        <div v-if="cpLayer1 || cpOut || cpDecryptInfo" class="info-grid gcm-grid" style="margin-top: 0.9rem">
          <div class="info-card">
            <div class="gcm-head">
              <span class="info-label">Hasil Decrypt Lapis Luar</span>
              <button v-if="cpLayer1" type="button" class="mini-link-btn" @click="copyText(cpLayer1, 'Lapis luar disalin!')">Copy</button>
            </div>
            <code class="info-value gcm-break">{{ cpLayer1 || '—' }}</code>
          </div>
          <div class="info-card">
            <div class="gcm-head">
              <span class="info-label">Hasil Decrypt Lapis Dalam (MSISDN / JSON)</span>
              <button v-if="cpOut" type="button" class="mini-link-btn" @click="copyText(cpOut, 'MSISDN disalin!')">Copy</button>
            </div>
            <code class="info-value gcm-break" style="color: var(--accent-emerald)">{{ cpOut || '—' }}</code>
          </div>
          <div class="info-card">
            <span class="info-label">
              Timestamp &amp; Validasi {{ cpTsSource === 'payload' ? '(dari JSON dalam)' : '(lapis luar)' }}
            </span>
            <span class="info-value" :style="{ color: cpTsStatus.ok ? 'var(--accent-emerald)' : '#f87171' }">
              {{ cpTsStatus.text }}
            </span>
          </div>
        </div>
        <div v-if="cpPayload" class="info-card" style="margin-top: 0.9rem; border-color: rgba(16, 185, 129, 0.35)">
          <span class="info-label">Payload JSON Terdeteksi</span>
          <div class="gcm-validate-grid">
            <div><span class="info-label">orderID</span><code class="gcm-code">{{ cpPayload.orderID || '—' }}</code></div>
            <div><span class="info-label">redirectUrl</span><code class="gcm-code">{{ cpPayload.redirectUrl || '—' }}</code></div>
            <div><span class="info-label">timestamp</span><code class="gcm-code">{{ cpPayload.timestamp || '—' }}</code></div>
          </div>
        </div>
        <div v-if="cpDecryptInfo" class="tool-alert tool-alert-warn" style="margin-top: 0.85rem">{{ cpDecryptInfo }}</div>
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
  concatBytes,
  aesGcmEncrypt,
  aesGcmDecrypt,
} from './cryptoHelpers';

const { copyText, toastStore } = useToolCopy();

const tab = ref('standard');
const busy = ref(false);
const err = ref('');

/* ============ STANDARD GCM ============ */
const stdKey = ref('apDXHNZSBwhOo9knYsaYboR1ZIQn2Kuv');
const stdMode = ref('decrypt');
const stdFormat = ref('base64');
const stdInput = ref('');
const stdOut = ref('');
const maxAgeSec = ref(300);

watch([stdMode, stdFormat, tab], () => {
  err.value = '';
});

function stdKeyBytes() {
  const kb = utf8Bytes(stdKey.value.trim());
  if (![16, 24, 32].includes(kb.length)) {
    throw new Error(`Key AES-GCM harus 16, 24, atau 32 byte (saat ini ${kb.length} byte).`);
  }
  return kb;
}

function encodeStd(bytes) {
  return stdFormat.value === 'hex' ? bytesToHex(bytes) : bytesToB64(bytes);
}

function decodeStd(str) {
  return stdFormat.value === 'hex' ? hexToBytes(str) : b64ToBytes(str);
}

async function runStd() {
  err.value = '';
  busy.value = true;
  try {
    const kb = stdKeyBytes();
    if (!stdInput.value) throw new Error(stdMode.value === 'encrypt' ? 'Plaintext masih kosong.' : 'Ciphertext masih kosong.');
    if (stdMode.value === 'encrypt') {
      const nonce = randomBytes(12);
      const ct = await aesGcmEncrypt(kb, nonce, utf8Bytes(stdInput.value));
      stdOut.value = encodeStd(concatBytes(nonce, ct));
      toastStore.showToast('Plaintext berhasil dienkripsi (AES-GCM)!');
    } else {
      const raw = decodeStd(stdInput.value.trim());
      if (raw.length < 12 + 16) throw new Error('Ciphertext terlalu pendek (minimal nonce 12 byte + tag 16 byte).');
      const nonce = raw.slice(0, 12);
      const ct = raw.slice(12);
      stdOut.value = bytesToUtf8(await aesGcmDecrypt(kb, nonce, ct));
      toastStore.showToast('Ciphertext berhasil didekripsi (AES-GCM)!');
    }
  } catch (e) {
    err.value = `Gagal: ${e.message}`;
    stdOut.value = '';
  } finally {
    busy.value = false;
  }
}

function parseRespTimestamp(value) {
  if (/^\d+$/.test(value)) return Number(value) * 1000;
  if (/^\d+(\.\d+)?s$/.test(value)) return Number(value.slice(0, -1)) * 1000;
  const t = Date.parse(value);
  return Number.isNaN(t) ? null : t;
}

const stdValidation = computed(() => {
  if (tab.value !== 'standard' || stdMode.value !== 'decrypt' || !stdOut.value) return null;
  let obj;
  try {
    obj = JSON.parse(stdOut.value);
  } catch {
    return null;
  }
  if (!obj || typeof obj !== 'object' || !('orderID' in obj) || !('timestamp' in obj) || !('redirectUrl' in obj)) {
    return null;
  }
  if (!obj.orderID || !obj.timestamp || !obj.redirectUrl) {
    return { ok: false, status: 'invalid payload: missing required fields', mode: 'DecryptAndValidate', payload: obj };
  }
  const tsMs = parseRespTimestamp(String(obj.timestamp));
  if (tsMs === null) {
    return { ok: false, status: 'invalid timestamp', mode: 'DecryptAndValidate', payload: obj };
  }
  const now = Date.now();
  const maxAgeMs = Math.max(1, Number(maxAgeSec.value) || 300) * 1000;
  const timestampText = new Date(tsMs).toLocaleString();
  if (tsMs > now + 5000) {
    return { ok: false, status: 'timestamp is in the future', mode: 'DecryptAndValidate', payload: obj, timestampText };
  }
  if (now - tsMs > maxAgeMs) {
    return { ok: false, status: `timestamp expired (> ${Math.round(maxAgeMs / 1000)}s)`, mode: 'DecryptAndValidate', payload: obj, timestampText };
  }
  return { ok: true, status: 'VALID', mode: 'DecryptAndValidate', payload: obj, timestampText };
});

/* ============ CUSTPARAM GCM ============ */
const cpKey = ref('n1x7teq7zPeDX4KkzjuW2fbpH11PA3yI');
const cpIv = ref('b1d838593724504510c88a6914ea46dc');
const cpMode = ref('decrypt');
const cpInput = ref('');
const cpOut = ref('');
const cpLayer1 = ref('');
const cpInner = ref('');
const cpMid = ref('');
const cpMsisdn = ref('');
const cpTimestamp = ref(String(Math.floor(Date.now() / 1000)));
const cpValidateTs = ref(true);
const cpDecryptInfo = ref('');
const cpTsRaw = ref('');

watch([cpMode, tab], () => {
  err.value = '';
});

const cpPayload = computed(() => {
  const raw = cpOut.value?.trim();
  if (!raw || !raw.startsWith('{')) return null;
  try {
    const obj = JSON.parse(raw);
    if (obj && typeof obj === 'object' && ('orderID' in obj || 'timestamp' in obj || 'redirectUrl' in obj)) {
      return obj;
    }
    return null;
  } catch {
    return null;
  }
});

const cpTsSource = computed(() => (cpPayload.value && cpPayload.value.timestamp != null ? 'payload' : 'outer'));

const cpTsValue = computed(() => {
  if (cpTsSource.value === 'payload') return String(cpPayload.value.timestamp).trim();
  return cpTsRaw.value.trim();
});

const cpTsStatus = computed(() => {
  const raw = cpTsValue.value;
  if (!raw) return { ok: false, text: '—' };
  let tsNum = null;
  if (/^-?\d+$/.test(raw)) {
    tsNum = Number(raw);
  } else if (/^-?\d+(\.\d+)?s$/.test(raw)) {
    tsNum = Math.floor(Number(raw.slice(0, -1)));
  }
  if (tsNum === null) return { ok: false, text: `Timestamp tidak valid: ${raw}` };
  const diffSec = Math.floor(Date.now() / 1000) - tsNum;
  const readable = new Date(tsNum * 1000).toLocaleString();
  if (diffSec > 60) return { ok: false, text: `EXPIRED (${diffSec}s lalu) · ${readable}` };
  if (diffSec < -60) return { ok: false, text: `FROM FUTURE (${Math.abs(diffSec)}s) · ${readable}` };
  return { ok: true, text: `VALID (selisih ${diffSec}s) · ${readable}` };
});

function cpKeyIv() {
  const kb = utf8Bytes(cpKey.value.trim());
  if (![16, 24, 32].includes(kb.length)) {
    throw new Error(`Key harus 16, 24, atau 32 byte (saat ini ${kb.length} byte).`);
  }
  const ivHex = cpIv.value.trim().replace(/^0x/i, '');
  let ivb;
  try {
    ivb = hexToBytes(ivHex);
  } catch {
    throw new Error('IV Hex tidak valid.');
  }
  if (ivb.length !== 16) throw new Error(`IV harus 16 byte / 32 hex char (saat ini ${ivb.length} byte).`);
  return { kb, ivb };
}

async function cpEncryptLayer(kb, ivb, plain) {
  const ct = await aesGcmEncrypt(kb, ivb, utf8Bytes(plain));
  return `${bytesToHex(ivb)}-${bytesToHex(ct)}`;
}

async function cpDecryptLayer(kb, encrypted) {
  const parts = String(encrypted).trim().split('-');
  if (parts.length !== 2) throw new Error('Format harus IVHEX-CIPHERHEX.');
  const ivb = hexToBytes(parts[0]);
  const ct = hexToBytes(parts[1]);
  const nonceSize = ivb.length;
  if (nonceSize !== 16) throw new Error(`IV pada ciphertext harus 16 byte (saat ini ${nonceSize} byte).`);
  if (ct.length < 16) throw new Error('Ciphertext GCM terlalu pendek (minimal tag 16 byte).');
  return bytesToUtf8(await aesGcmDecrypt(kb, ivb, ct));
}

async function runCpEncrypt() {
  err.value = '';
  busy.value = true;
  cpInner.value = '';
  cpMid.value = '';
  try {
    const { kb, ivb } = cpKeyIv();
    if (!cpMsisdn.value) throw new Error('MSISDN / plaintext lapis 1 masih kosong.');
    const ts = (cpTimestamp.value || '').trim() || String(Math.floor(Date.now() / 1000));
    cpInner.value = await cpEncryptLayer(kb, ivb, cpMsisdn.value);
    cpMid.value = `${cpInner.value}|${ts}`;
    cpOut.value = await cpEncryptLayer(kb, ivb, cpMid.value);
    toastStore.showToast('Custparam berhasil dienkripsi (2 lapis)!');
  } catch (e) {
    err.value = `Encrypt custparam gagal: ${e.message}`;
    cpOut.value = '';
  } finally {
    busy.value = false;
  }
}

async function runCpDecrypt() {
  err.value = '';
  busy.value = true;
  cpLayer1.value = '';
  cpOut.value = '';
  cpTsRaw.value = '';
  cpDecryptInfo.value = '';
  try {
    if (!cpInput.value.trim()) throw new Error('Ciphertext masih kosong.');
    const { kb } = cpKeyIv();
    const layer1 = await cpDecryptLayer(kb, cpInput.value);
    cpLayer1.value = layer1;
    const parts = layer1.split('|');
    if (parts.length < 2) {
      cpDecryptInfo.value = 'Lapis luar tidak mengandung pemisah "|" (mungkin hanya 1 lapis).';
      cpOut.value = layer1;
      return;
    }
    const inner = parts[0];
    cpTsRaw.value = parts[1];
    try {
      cpOut.value = await cpDecryptLayer(kb, inner);
      const innerText = cpOut.value.trim();
      if (innerText.startsWith('{')) {
        try {
          const obj = JSON.parse(innerText);
          if (obj && typeof obj === 'object' && ('orderID' in obj || 'timestamp' in obj || 'redirectUrl' in obj)) {
            const missing = ['orderID', 'timestamp', 'redirectUrl'].filter((k) => !obj[k]);
            if (missing.length) {
              cpDecryptInfo.value = `Payload JSON kurang field wajib: ${missing.join(', ')}.`;
            }
          }
        } catch {
          // biarkan sebagai teks biasa
        }
      }
      if (cpValidateTs.value) {
        const status = cpTsStatus.value;
        if (!status.ok) {
          cpDecryptInfo.value = `${cpDecryptInfo.value ? cpDecryptInfo.value + ' ' : ''}Validasi timestamp gagal: ${status.text}`;
        }
      }
      toastStore.showToast('Custparam berhasil didekripsi (2 lapis)!');
    } catch (innerErr) {
      cpDecryptInfo.value = `Lapis dalam gagal didekripsi: ${innerErr.message}`;
      cpOut.value = '';
    }
  } catch (e) {
    err.value = `Decrypt custparam gagal: ${e.message}`;
  } finally {
    busy.value = false;
  }
}

function clearAll() {
  err.value = '';
  stdInput.value = '';
  stdOut.value = '';
  cpInput.value = '';
  cpOut.value = '';
  cpLayer1.value = '';
  cpInner.value = '';
  cpMid.value = '';
  cpMsisdn.value = '';
  cpTsRaw.value = '';
  cpDecryptInfo.value = '';
}
</script>

<style scoped>
.gcm-note {
  font-size: 0.82rem;
  line-height: 1.6;
}
.gcm-note code {
  font-family: var(--font-mono);
  font-size: 0.78rem;
  word-break: break-all;
}
.gcm-card {
  margin-bottom: 1rem;
}
.gcm-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin-bottom: 0.35rem;
}
.gcm-row {
  margin-bottom: 0.85rem;
}
.gcm-actions {
  border-bottom: none;
  padding-bottom: 0;
  margin-bottom: 0.75rem;
}
.gcm-grid {
  margin-bottom: 0.5rem;
}
.gcm-break {
  font-size: 0.76rem;
  line-height: 1.5;
  word-break: break-all;
  max-height: 130px;
  overflow: auto;
}
.gcm-code {
  font-family: var(--font-mono);
  font-size: 0.78rem;
  color: var(--text-main);
  word-break: break-all;
}
.gcm-validation {
  margin-top: 0.9rem;
}
.gcm-validate-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 0.65rem;
  margin-top: 0.65rem;
}
</style>
