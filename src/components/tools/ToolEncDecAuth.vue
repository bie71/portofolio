<template>
  <section class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <div class="segmented-control">
          <button type="button" class="seg-btn" :class="{ active: mode === 'decrypt' }" @click="mode = 'decrypt'">Decrypt MSISDN</button>
          <button type="button" class="seg-btn" :class="{ active: mode === 'encrypt' }" @click="mode = 'encrypt'">Encrypt</button>
          <button type="button" class="seg-btn" :class="{ active: mode === 'response' }" @click="mode = 'response'">GenerateResponseToken</button>
        </div>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" @click="clearAll">Clear</button>
      </div>
    </div>

    <div v-if="err" class="tool-alert tool-alert-error">{{ err }}</div>

    <div class="tool-alert tool-alert-warn eda-note">
      <strong>Referensi <code>enc-dec-auth</code>:</strong> AES-CBC + PKCS#5, output Base64.
      Jika token ≥ 32 karakter: <code>IV = token[0:16]</code>, <code>key = token[len-32:]</code>.
      Jika token &lt; 32 karakter: pakai Fallback IV (16 char) dan Fallback Key (16/24/32 byte) yang kamu isi
      di bawah — tidak ada secret yang di-hardcode. Header Authorization berformat <code>Bearer &lt;token&gt;</code>.
    </div>

    <div class="info-card eda-card">
      <div class="eda-head">
        <span class="info-label">Authorization Header / Token</span>
        <span class="pane-meta">{{ tokenRaw.length }} char</span>
      </div>
      <input
        v-model="tokenRaw"
        class="tool-input mono"
        style="width: 100%"
        spellcheck="false"
        placeholder="Bearer xxxxx... atau tempel token langsung (kosong = pakai fallback IV/key)"
      />
      <div v-if="needsFallback" class="eda-fallback">
        <div>
          <span class="info-label">Fallback IV (16 char, dipakai saat token &lt; 32 char)</span>
          <input v-model="fallbackIv" class="tool-input mono" style="width: 100%; margin-top: 0.35rem" spellcheck="false" placeholder="dummy-iv-16-char" />
        </div>
        <div>
          <span class="info-label">Fallback Key (16/24/32 byte, dipakai saat token &lt; 32 char)</span>
          <input v-model="fallbackKey" class="tool-input mono" style="width: 100%; margin-top: 0.35rem" spellcheck="false" placeholder="dummy-secret-key-32-char..." />
        </div>
      </div>
      <div class="eda-derived">
        <div>
          <span class="info-label">IV Terpakai</span>
          <code class="info-value eda-code">{{ derived.iv || '—' }}</code>
        </div>
        <div>
          <span class="info-label">Key Terpakai</span>
          <code class="info-value eda-code">{{ derived.key || '—' }}</code>
        </div>
        <div>
          <span class="info-label">Mode Token</span>
          <span class="info-value">{{ derived.usingDefault ? 'Fallback (token < 32 char)' : 'Dari Token (>= 32 char)' }}</span>
        </div>
      </div>
    </div>

    <!-- ================= DECRYPT ================= -->
    <template v-if="mode === 'decrypt'">
      <div class="tool-toolbar eda-actions">
        <div class="toolbar-group">
          <button type="button" class="tool-btn tool-btn-primary" :disabled="busy" @click="runDecrypt">
            {{ busy ? 'Memproses...' : '← Decrypt' }}
          </button>
        </div>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!output" @click="copyText(output, 'Plaintext disalin!')">
          Copy Plaintext
        </button>
      </div>

      <div class="split-editor">
        <div class="editor-pane">
          <div class="pane-header"><span>Ciphertext Base64 (boleh tempel msisdn=... atau URL-encoded)</span></div>
          <textarea
            v-model="input"
            class="code-textarea compact"
            spellcheck="false"
            placeholder="Tempel ciphertext Base64 di sini..."
          ></textarea>
        </div>
        <div class="editor-pane">
          <div class="pane-header">
            <span>Plaintext (MSISDN)</span>
            <span class="pane-meta">{{ output.length }} chars</span>
          </div>
          <textarea :value="output" class="code-textarea compact" spellcheck="false" readonly></textarea>
        </div>
      </div>
    </template>

    <!-- ================= ENCRYPT ================= -->
    <template v-else-if="mode === 'encrypt'">
      <div class="tool-toolbar eda-actions">
        <div class="toolbar-group">
          <button type="button" class="tool-btn tool-btn-primary" :disabled="busy" @click="runEncrypt">
            {{ busy ? 'Memproses...' : 'Encrypt →' }}
          </button>
        </div>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!output" @click="copyText(output, 'Ciphertext disalin!')">
          Copy Ciphertext
        </button>
      </div>

      <div class="split-editor">
        <div class="editor-pane">
          <div class="pane-header"><span>Plaintext (MSISDN)</span></div>
          <textarea
            v-model="input"
            class="code-textarea compact"
            spellcheck="false"
            placeholder="6281234567890"
          ></textarea>
        </div>
        <div class="editor-pane">
          <div class="pane-header">
            <span>Output Ciphertext Base64</span>
            <span class="pane-meta">{{ output.length }} chars</span>
          </div>
          <textarea :value="output" class="code-textarea compact" spellcheck="false" readonly></textarea>
        </div>
      </div>
    </template>

    <!-- ================= RESPONSE TOKEN ================= -->
    <template v-else>
      <div class="tool-toolbar eda-actions">
        <div class="toolbar-group">
          <button type="button" class="tool-btn tool-btn-primary" :disabled="busy" @click="generateResponse">
            {{ busy ? 'Memproses...' : 'Generate Response Token' }}
          </button>
        </div>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!output" @click="copyText(output, 'Response token disalin!')">
          Copy Token
        </button>
      </div>

      <div v-if="responseParts" class="info-grid eda-grid">
        <div class="info-card">
          <span class="info-label">IV (16 char)</span>
          <code class="info-value eda-code">{{ responseParts.iv }}</code>
        </div>
        <div class="info-card">
          <span class="info-label">Passphrase (32 char)</span>
          <code class="info-value eda-code">{{ responseParts.passphrase }}</code>
        </div>
        <div class="info-card">
          <div class="eda-head">
            <span class="info-label">salt1 = base64(md5(salt)+padding)</span>
            <button type="button" class="mini-link-btn" @click="copyText(responseParts.salt1, 'salt1 disalin!')">Copy</button>
          </div>
          <code class="info-value eda-code">{{ responseParts.salt1 }}</code>
        </div>
        <div class="info-card">
          <div class="eda-head">
            <span class="info-label">salt2 = base64(AES-CBC(md5+salt))</span>
            <button type="button" class="mini-link-btn" @click="copyText(responseParts.salt2, 'salt2 disalin!')">Copy</button>
          </div>
          <code class="info-value eda-code">{{ responseParts.salt2 }}</code>
        </div>
        <div class="info-card">
          <div class="eda-head">
            <span class="info-label">salt3 = base64(salt1 + salt2)</span>
            <button type="button" class="mini-link-btn" @click="copyText(responseParts.salt3, 'salt3 disalin!')">Copy</button>
          </div>
          <code class="info-value eda-code">{{ responseParts.salt3 }}</code>
        </div>
        <div class="info-card">
          <span class="info-label">Unix Seconds (MD5 Input)</span>
          <code class="info-value">{{ responseParts.unix }}</code>
        </div>
      </div>

      <div class="info-card" style="margin-top: 0.9rem">
        <div class="eda-head">
          <span class="info-label">Response Token (iv + salt1 + salt2 + salt3 + passphrase)</span>
          <button type="button" class="mini-link-btn" :disabled="!output" @click="copyText(output, 'Response token disalin!')">Copy</button>
        </div>
        <textarea :value="output" class="code-textarea compact" style="margin-top: 0.5rem" spellcheck="false" readonly placeholder="Klik Generate Response Token..."></textarea>
      </div>
    </template>
  </section>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import SparkMD5 from 'spark-md5';
import { useToolCopy } from './useToolCopy';
import {
  bytesToB64,
  b64ToBytes,
  utf8Bytes,
  bytesToUtf8,
  hexToBytes,
  aesCbcEncrypt,
  aesCbcDecrypt,
} from './cryptoHelpers';

const { copyText, toastStore } = useToolCopy();

const mode = ref('decrypt');
const busy = ref(false);
const err = ref('');
const tokenRaw = ref('');
const fallbackIv = ref('');
const fallbackKey = ref('');
const input = ref('');
const output = ref('');
const responseParts = ref(null);

function cleanToken() {
  let t = tokenRaw.value.trim();
  t = t.replace(/^Authorization:\s*/i, '');
  if (/^Bearer\s+/i.test(t)) t = t.replace(/^Bearer\s+/i, '').trim();
  return t;
}

const needsFallback = computed(() => cleanToken().length < 32);

const derived = computed(() => {
  const t = cleanToken();
  if (t.length >= 32) {
    return { iv: t.slice(0, 16), key: t.slice(-32), usingDefault: false };
  }
  return { iv: fallbackIv.value.trim(), key: fallbackKey.value.trim(), usingDefault: true };
});

watch(mode, () => {
  err.value = '';
  output.value = '';
});

function keyIvBytes() {
  const ivStr = derived.value.iv;
  const keyStr = derived.value.key;
  if (!ivStr || !keyStr) {
    throw new Error('Token < 32 karakter: isi Fallback IV (16 char) dan Fallback Key (16/24/32 byte).');
  }
  const ivb = utf8Bytes(ivStr);
  if (ivb.length !== 16) {
    throw new Error(`IV harus 16 byte (saat ini ${ivb.length} byte).`);
  }
  const kb = utf8Bytes(keyStr);
  if (![16, 24, 32].includes(kb.length)) {
    throw new Error(`Key harus 16, 24, atau 32 byte (saat ini ${kb.length} byte).`);
  }
  return { kb, ivb, ivStr, keyStr };
}

function normalizeCipherInput(raw) {
  let s = String(raw || '').trim();
  if (!s) return '';
  const m = s.match(/[?&]msisdn=([^&#\s]*)/);
  if (m) {
    s = m[1];
  } else if (/^msisdn=/.test(s)) {
    s = s.slice('msisdn='.length).split('&')[0];
  }
  try {
    if (/%[0-9a-fA-F]{2}/.test(s)) s = decodeURIComponent(s);
  } catch {
    // biarkan jika bukan URL-encoded valid
  }
  // Query string mengubah '+' menjadi spasi; kembalikan agar Base64 valid.
  return s.replace(/ /g, '+').trim();
}

async function runDecrypt() {
  err.value = '';
  busy.value = true;
  try {
    const cipherStr = normalizeCipherInput(input.value);
    if (!cipherStr) throw new Error('Ciphertext masih kosong.');
    const { kb, ivb } = keyIvBytes();
    const ct = b64ToBytes(cipherStr);
    if (!ct.length || ct.length % 16 !== 0) {
      throw new Error('Ciphertext Base64 tidak valid (panjang harus kelipatan 16 byte).');
    }
    output.value = bytesToUtf8(await aesCbcDecrypt(kb, ivb, ct));
    toastStore.showToast('Ciphertext berhasil didekripsi!');
  } catch (e) {
    err.value = `Decrypt gagal: ${e.message}`;
    output.value = '';
  } finally {
    busy.value = false;
  }
}

async function runEncrypt() {
  err.value = '';
  busy.value = true;
  try {
    if (!input.value) throw new Error('Plaintext masih kosong.');
    const { kb, ivb } = keyIvBytes();
    const ct = await aesCbcEncrypt(kb, ivb, utf8Bytes(input.value));
    output.value = bytesToB64(ct);
    toastStore.showToast('Plaintext berhasil dienkripsi!');
  } catch (e) {
    err.value = `Encrypt gagal: ${e.message}`;
    output.value = '';
  } finally {
    busy.value = false;
  }
}

async function generateResponse() {
  err.value = '';
  busy.value = true;
  try {
    const { kb, ivb, ivStr, keyStr } = keyIvBytes();
    const unix = String(Math.floor(Date.now() / 1000));
    const md5Hex = SparkMD5.hash(unix);
    const md5Bytes = hexToBytes(md5Hex);
    // PKCS5Padding pada salt 16 byte -> menambah 16 byte berisi 0x10
    const padded = new Uint8Array(32);
    padded.set(md5Bytes, 0);
    padded.fill(16, 16);
    const crypted = await aesCbcEncrypt(kb, ivb, padded);
    const salt1 = bytesToB64(padded);
    const salt2 = bytesToB64(crypted);
    const salt3 = bytesToB64(utf8Bytes(salt1 + salt2));
    responseParts.value = { iv: ivStr, passphrase: keyStr, salt1, salt2, salt3, unix };
    output.value = ivStr + salt1 + salt2 + salt3 + keyStr;
    toastStore.showToast('Response token berhasil dibuat!');
  } catch (e) {
    err.value = `Generate response token gagal: ${e.message}`;
    responseParts.value = null;
    output.value = '';
  } finally {
    busy.value = false;
  }
}

function clearAll() {
  err.value = '';
  tokenRaw.value = '';
  fallbackIv.value = '';
  fallbackKey.value = '';
  input.value = '';
  output.value = '';
  responseParts.value = null;
}
</script>

<style scoped>
.eda-note {
  font-size: 0.82rem;
  line-height: 1.6;
}
.eda-note code {
  font-family: var(--font-mono);
  font-size: 0.78rem;
  word-break: break-all;
}
.eda-card {
  margin-bottom: 1rem;
}
.eda-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  flex-wrap: wrap;
}
.eda-derived {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 0.75rem;
  margin-top: 0.85rem;
  padding-top: 0.85rem;
  border-top: 1px solid var(--border-subtle);
}
.eda-fallback {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 0.75rem;
  margin-top: 0.85rem;
}
.eda-code {
  font-size: 0.78rem;
  line-height: 1.5;
  word-break: break-all;
}
.eda-actions {
  border-bottom: none;
  padding-bottom: 0;
  margin-bottom: 0.75rem;
}
.eda-grid {
  margin-bottom: 0.5rem;
}
</style>
