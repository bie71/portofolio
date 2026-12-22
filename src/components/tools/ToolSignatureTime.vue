<template>
  <section class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <div class="segmented-control">
          <button type="button" class="seg-btn" :class="{ active: mode === 'encrypt' }" @click="mode = 'encrypt'">Encrypt (Generate)</button>
          <button type="button" class="seg-btn" :class="{ active: mode === 'decrypt' }" @click="mode = 'decrypt'">Decrypt (Validate)</button>
        </div>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" @click="clearAll">Clear</button>
      </div>
    </div>

    <div v-if="err" class="tool-alert tool-alert-error">{{ err }}</div>

    <div class="tool-alert tool-alert-warn sig-note">
      <strong>Referensi <code>enc-dec signature time</code>:</strong> Plaintext adalah waktu ISO UTC dengan
      milliseconds (<code>YYYY-MM-DDTHH:mm:ss.SSSZ</code>, format Go <code>2006-01-02T15:04:05.999Z</code>).
      AES-CBC + PKCS#7, IV = <code>key[:16]</code>, output Base64. Default key
      <code>Eqe64vgGIPOcSWF5hQNgp8cnAslVuFp9</code>.
    </div>

    <div class="info-card sig-card">
      <div class="sig-head">
        <span class="info-label">Key (minimal 16 byte, dipotong sesuai AES: 16/24/32)</span>
        <span class="pane-meta">{{ utf8Bytes(key).length }} byte</span>
      </div>
      <input v-model="key" class="tool-input mono" style="width: 100%" spellcheck="false" placeholder="Key..." />
      <span class="info-sub">IV terpakai: <code>{{ key.slice(0, 16) }}</code></span>
    </div>

    <!-- ================= ENCRYPT ================= -->
    <template v-if="mode === 'encrypt'">
      <div class="info-card sig-card">
        <div class="sig-head">
          <span class="info-label">Offset Waktu (jam dari sekarang)</span>
          <div class="toolbar-group">
            <button type="button" class="mini-link-btn" @click="setOffset(1)">+1 jam</button>
            <button type="button" class="mini-link-btn" @click="setOffset(24)">+24 jam</button>
            <button type="button" class="mini-link-btn" @click="setOffset(0)">Sekarang</button>
          </div>
        </div>
        <div class="toolbar-group" style="margin-top: 0.5rem">
          <input v-model.number="offsetHours" type="number" step="0.5" class="tool-input mono" style="width: 110px" />
          <span class="pane-meta">jam</span>
          <button type="button" class="tool-btn" @click="refreshTimestamp">Hitung Timestamp</button>
        </div>
        <input
          v-model="timestampInput"
          class="tool-input mono"
          style="width: 100%; margin-top: 0.65rem"
          spellcheck="false"
          placeholder="2026-01-01T00:00:00.000Z"
        />
      </div>

      <div class="tool-toolbar sig-actions">
        <div class="toolbar-group">
          <button type="button" class="tool-btn tool-btn-primary" :disabled="busy" @click="runEncrypt">
            {{ busy ? 'Memproses...' : 'Encrypt Timestamp →' }}
          </button>
        </div>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!output" @click="copyText(output, 'Signature time disalin!')">
          Copy Output
        </button>
      </div>

      <div class="split-editor single-pane">
        <div class="editor-pane">
          <div class="pane-header">
            <span>Header x-signature-key (Base64)</span>
            <span class="pane-meta">{{ output.length }} chars</span>
          </div>
          <textarea :value="output" class="code-textarea compact" spellcheck="false" readonly placeholder="Klik Encrypt Timestamp..."></textarea>
        </div>
      </div>
    </template>

    <!-- ================= DECRYPT ================= -->
    <template v-else>
      <div class="tool-toolbar sig-actions">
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
          <div class="pane-header"><span>Ciphertext Base64 (x-signature-key)</span></div>
          <textarea v-model="cipherInput" class="code-textarea compact" spellcheck="false" placeholder="Tempel signature Base64..."></textarea>
        </div>
        <div class="editor-pane">
          <div class="pane-header">
            <span>Plaintext Timestamp</span>
            <span class="pane-meta">{{ output.length }} chars</span>
          </div>
          <textarea :value="output" class="code-textarea compact" spellcheck="false" readonly></textarea>
        </div>
      </div>

      <div v-if="output" class="info-grid sig-result">
        <div class="info-card">
          <span class="info-label">Waktu UTC</span>
          <span class="info-value">{{ parsed.utc }}</span>
        </div>
        <div class="info-card">
          <span class="info-label">Waktu Lokal</span>
          <span class="info-value">{{ parsed.local }}</span>
        </div>
        <div class="info-card">
          <span class="info-label">Status Kedaluwarsa</span>
          <span class="info-value" :style="{ color: parsed.expired ? '#f87171' : 'var(--accent-emerald)' }">{{ parsed.status }}</span>
        </div>
      </div>
    </template>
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
  formatUtcGoMillis,
  normalizeAesKeyBytes,
} from './cryptoHelpers';

const { copyText, toastStore } = useToolCopy();

const DEFAULT_KEY = 'Eqe64vgGIPOcSWF5hQNgp8cnAslVuFp9';

const mode = ref('encrypt');
const key = ref(DEFAULT_KEY);
const offsetHours = ref(24);
const timestampInput = ref(formatUtcGoMillis(new Date(Date.now() + 24 * 3600 * 1000)));
const cipherInput = ref('');
const output = ref('');
const err = ref('');
const busy = ref(false);

watch(mode, () => {
  err.value = '';
  output.value = '';
});

function keyNormAndIv() {
  const keyStr = key.value.trim();
  const keyAll = utf8Bytes(keyStr);
  if (keyAll.length < 16) throw new Error(`Key minimal 16 byte (saat ini ${keyAll.length} byte).`);
  const kb = normalizeAesKeyBytes(keyAll);
  const ivb = keyAll.slice(0, 16);
  return { kb, ivb };
}

function setOffset(hours) {
  offsetHours.value = hours;
  refreshTimestamp();
}

function refreshTimestamp() {
  const hours = Number(offsetHours.value) || 0;
  timestampInput.value = formatUtcGoMillis(new Date(Date.now() + hours * 3600 * 1000));
}

async function runEncrypt() {
  err.value = '';
  busy.value = true;
  try {
    const { kb, ivb } = keyNormAndIv();
    if (!timestampInput.value.trim()) throw new Error('Timestamp masih kosong.');
    const ct = await aesCbcEncrypt(kb, ivb, utf8Bytes(timestampInput.value.trim()));
    output.value = bytesToB64(ct);
    toastStore.showToast('Signature time berhasil dibuat!');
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
  try {
    const { kb, ivb } = keyNormAndIv();
    if (!cipherInput.value.trim()) throw new Error('Ciphertext masih kosong.');
    output.value = bytesToUtf8(await aesCbcDecrypt(kb, ivb, b64ToBytes(cipherInput.value.trim())));
    toastStore.showToast('Ciphertext berhasil didekripsi!');
  } catch (e) {
    err.value = `Decrypt gagal: ${e.message}`;
    output.value = '';
  } finally {
    busy.value = false;
  }
}

const parsed = computed(() => {
  const raw = output.value?.trim();
  if (!raw) return { utc: '—', local: '—', status: '—', expired: false };
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) {
    return { utc: raw, local: raw, status: 'Bukan format tanggal yang dikenali', expired: false };
  }
  const diff = d.getTime() - Date.now();
  const expired = diff < 0;
  const abs = Math.abs(diff);
  const h = Math.floor(abs / 3600000);
  const m = Math.floor((abs % 3600000) / 60000);
  const status = expired ? `EXPIRED (± ${h}j ${m}m lalu)` : `VALID (sisa ± ${h}j ${m}m)`;
  return {
    utc: d.toUTCString(),
    local: d.toLocaleString(),
    status,
    expired,
  };
});

function clearAll() {
  err.value = '';
  output.value = '';
  cipherInput.value = '';
  timestampInput.value = formatUtcGoMillis(new Date(Date.now() + 24 * 3600 * 1000));
}
</script>

<style scoped>
.sig-note {
  font-size: 0.82rem;
  line-height: 1.6;
}
.sig-note code {
  font-family: var(--font-mono);
  font-size: 0.78rem;
  word-break: break-all;
}
.sig-card {
  margin-bottom: 1rem;
}
.sig-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  flex-wrap: wrap;
}
.sig-actions {
  border-bottom: none;
  padding-bottom: 0;
  margin-bottom: 0.75rem;
}
.sig-result {
  margin-top: 0.9rem;
}
</style>
