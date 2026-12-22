<template>
  <section class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <div class="segmented-control">
          <button type="button" class="seg-btn" :class="{ active: mode === 'encrypt' }" @click="mode = 'encrypt'">Encrypt</button>
          <button type="button" class="seg-btn" :class="{ active: mode === 'decrypt' }" @click="mode = 'decrypt'">Decrypt</button>
        </div>
        <div class="segmented-control">
          <button type="button" class="seg-btn" :class="{ active: scope === 'standard' }" @click="scope = 'standard'">AES-256-CBC</button>
          <button type="button" class="seg-btn" :class="{ active: scope === 'idtoken' }" @click="scope = 'idtoken'">Id Token (Superapp)</button>
        </div>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" @click="clearAll">Clear</button>
      </div>
    </div>

    <div v-if="err" class="tool-alert tool-alert-error">{{ err }}</div>

    <div class="tool-alert tool-alert-warn dsig-note">
      <strong>Referensi <code>decrypt_signature</code>:</strong> AES-256-CBC + PKCS#7, encoding Base64 dengan
      <code>/</code> diganti <code>_</code> (dan saat decrypt <code>_</code> dikembalikan menjadi <code>/</code>).
      Default key <code>xJiMHTQyzrPaXmgvxspPS4TuEFtyVKvg</code>, IV default <code>key[:16]</code>.
      Mode <strong>Id Token</strong> membutuhkan Superapp Access Token ≥ 48 karakter: IV = 16 karakter pertama,
      key = 32 karakter terakhir.
    </div>

    <!-- ================= STANDARD ================= -->
    <template v-if="scope === 'standard'">
      <div class="info-card dsig-card">
        <div class="dsig-head">
          <span class="info-label">Secret Key (32 char)</span>
          <span class="pane-meta">{{ key.length }} char</span>
        </div>
        <input v-model="key" class="tool-input mono" style="width: 100%" spellcheck="false" placeholder="32 karakter key..." />
        <div class="dsig-head" style="margin-top: 0.65rem">
          <span class="info-label">IV (16 char, opsional)</span>
          <div class="toolbar-group">
            <span class="pane-meta">{{ (iv || key.slice(0, 16)).length }} char</span>
            <button type="button" class="mini-link-btn" @click="iv = key.slice(0, 16)">Pakai key[:16]</button>
          </div>
        </div>
        <input v-model="iv" class="tool-input mono" style="width: 100%" spellcheck="false" placeholder="Kosongkan untuk memakai key[:16]" />
      </div>
    </template>

    <!-- ================= ID TOKEN ================= -->
    <template v-else>
      <div class="info-card dsig-card">
        <div class="dsig-head">
          <span class="info-label">Superapp Access Token (minimal 48 char)</span>
          <span class="pane-meta">{{ accessToken.length }} char</span>
        </div>
        <input
          v-model="accessToken"
          class="tool-input mono"
          style="width: 100%"
          spellcheck="false"
          placeholder="Tempel superappAccessToken..."
        />
        <span v-if="accessToken.length >= 48" class="info-sub">
          IV = <code>{{ accessToken.slice(0, 16) }}</code> · Key = <code>{{ accessToken.slice(-32) }}</code>
        </span>
        <span v-else class="info-sub">Panjang token saat ini {{ accessToken.length }} karakter (minimal 48).</span>
      </div>
    </template>

    <div class="tool-toolbar dsig-actions">
      <div class="toolbar-group">
        <button type="button" class="tool-btn tool-btn-primary" :disabled="busy" @click="run">
          {{ busy ? 'Memproses...' : mode === 'encrypt' ? 'Encrypt →' : '← Decrypt' }}
        </button>
        <button v-if="scope === 'standard' && mode === 'encrypt'" type="button" class="tool-btn" @click="fillNowTimestamp">
          Isi Timestamp Sekarang (+24 jam)
        </button>
      </div>
      <button type="button" class="tool-btn tool-btn-emerald" :disabled="!output" @click="copyText(output, 'Hasil disalin!')">
        Copy Output
      </button>
    </div>

    <div class="split-editor">
      <div class="editor-pane">
        <div class="pane-header">
          <span>{{ mode === 'encrypt' ? 'Plaintext' : 'Ciphertext (Base64 dengan / → _)' }}</span>
        </div>
        <textarea
          v-model="input"
          class="code-textarea compact"
          spellcheck="false"
          :placeholder="mode === 'encrypt' ? 'Tulis plaintext (misal timestamp ISO)...' : 'Tempel ciphertext di sini...'"
        ></textarea>
      </div>
      <div class="editor-pane">
        <div class="pane-header">
          <span>{{ mode === 'encrypt' ? 'Output Ciphertext (Base64 / → _)' : 'Plaintext' }}</span>
          <span class="pane-meta">{{ output.length }} chars</span>
        </div>
        <textarea :value="output" class="code-textarea compact" spellcheck="false" readonly></textarea>
      </div>
    </div>

    <div v-if="scope === 'standard' && mode === 'decrypt' && output" class="info-grid dsig-result">
      <div class="info-card">
        <span class="info-label">Panjang Plaintext</span>
        <span class="info-value">{{ output.length }} karakter</span>
      </div>
      <div class="info-card">
        <span class="info-label">Terdeteksi Format Waktu</span>
        <span class="info-value">{{ parsedDateText }}</span>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { useToolCopy } from './useToolCopy';
import {
  bytesToB64,
  b64ToBytes,
  utf8Bytes,
  bytesToUtf8,
  aesCbcEncrypt,
  aesCbcDecrypt,
} from './cryptoHelpers';

const { copyText, toastStore } = useToolCopy();

const DEFAULT_KEY = 'xJiMHTQyzrPaXmgvxspPS4TuEFtyVKvg';

const mode = ref('decrypt');
const scope = ref('standard');
const busy = ref(false);
const err = ref('');

const key = ref(DEFAULT_KEY);
const iv = ref(DEFAULT_KEY.slice(0, 16));
const accessToken = ref('');
const input = ref('');
const output = ref('');

watch(key, (newKey, oldKey) => {
  if (!iv.value || iv.value === String(oldKey || '').slice(0, 16)) {
    iv.value = String(newKey).slice(0, 16);
  }
});

watch(scope, () => {
  err.value = '';
  output.value = '';
});

watch(mode, () => {
  err.value = '';
  output.value = '';
});

const parsedDateText = computed(() => {
  const raw = output.value?.trim();
  if (!raw) return '—';
  if (/^\d{10}$/.test(raw)) return new Date(Number(raw) * 1000).toUTCString();
  if (/^\d{13}$/.test(raw)) return new Date(Number(raw)).toUTCString();
  if (/^\d{4}-\d{2}-\d{2}T/.test(raw)) {
    const d = new Date(raw);
    return Number.isNaN(d.getTime()) ? 'ISO string (tidak valid di Date)' : d.toUTCString();
  }
  return 'Bukan timestamp tunggal';
});

function resolveParams() {
  if (scope.value === 'standard') {
    const kb = utf8Bytes(key.value.trim());
    if (kb.length !== 32) throw new Error(`Key AES-256 harus 32 byte (saat ini ${kb.length} byte).`);
    const ivStr = (iv.value.trim() || key.value.trim().slice(0, 16));
    const ivb = utf8Bytes(ivStr);
    if (ivb.length !== 16) throw new Error(`IV harus 16 byte (saat ini ${ivb.length} byte).`);
    return { kb, ivb };
  }
  if (accessToken.value.length < 48) {
    throw new Error('Superapp Access Token minimal 48 karakter.');
  }
  const kb = utf8Bytes(accessToken.value.slice(-32));
  const ivb = utf8Bytes(accessToken.value.slice(0, 16));
  return { kb, ivb };
}

async function run() {
  err.value = '';
  busy.value = true;
  try {
    const { kb, ivb } = resolveParams();
    if (!input.value) throw new Error(mode.value === 'encrypt' ? 'Plaintext masih kosong.' : 'Ciphertext masih kosong.');
    if (mode.value === 'encrypt') {
      const ct = await aesCbcEncrypt(kb, ivb, utf8Bytes(input.value));
      output.value = bytesToB64(ct).replace(/\//g, '_');
      toastStore.showToast('Ciphertext berhasil dibuat!');
    } else {
      const decoded = input.value.trim().replace(/_/g, '/');
      const ct = b64ToBytes(decoded);
      output.value = bytesToUtf8(await aesCbcDecrypt(kb, ivb, ct));
      toastStore.showToast('Ciphertext berhasil didekripsi!');
    }
  } catch (e) {
    err.value = `Gagal: ${e.message}`;
    output.value = '';
  } finally {
    busy.value = false;
  }
}

function fillNowTimestamp() {
  input.value = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  mode.value = 'encrypt';
  scope.value = 'standard';
}

function clearAll() {
  err.value = '';
  input.value = '';
  output.value = '';
  accessToken.value = '';
}
</script>

<style scoped>
.dsig-note {
  font-size: 0.82rem;
  line-height: 1.6;
}
.dsig-note code {
  font-family: var(--font-mono);
  font-size: 0.78rem;
  word-break: break-all;
}
.dsig-card {
  margin-bottom: 1rem;
}
.dsig-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  flex-wrap: wrap;
}
.dsig-actions {
  border-bottom: none;
  padding-bottom: 0;
  margin-bottom: 0.75rem;
}
.dsig-result {
  margin-top: 0.9rem;
}
</style>
