<template>
  <section class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <span class="pane-meta">RSA PKCS#1 v1.5 Encrypt → Base64 · 100% lokal di browser</span>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" @click="clearOutput">Clear Output</button>
      </div>
    </div>

    <div v-if="err" class="tool-alert tool-alert-error">{{ err }}</div>

    <div class="tool-alert tool-alert-warn nik-note">
      <strong>Referensi <code>ENCRYPT-NIK</code>:</strong> mengenkripsi NIK/plaintext dengan
      <code>rsa.EncryptPKCS1v15</code> memakai public key PEM <code>faceRecognition.pem</code>, lalu encode
      Base64. Public key default sudah terisi di bawah dan bisa diganti dengan PEM milikmu.
    </div>

    <div class="info-grid nik-key-info">
      <div class="info-card">
        <span class="info-label">Status Public Key</span>
        <span class="info-value" :style="{ color: keyMeta.error ? '#f87171' : 'var(--accent-emerald)' }">
          {{ keyMeta.error ? keyMeta.error : `RSA ${keyMeta.bits}-bit valid` }}
        </span>
      </div>
      <div class="info-card">
        <span class="info-label">Maksimal Plaintext per Blok</span>
        <span class="info-value">{{ keyMeta.maxBytes ? `${keyMeta.maxBytes} byte` : '—' }}</span>
      </div>
    </div>

    <div class="nik-grid">
      <div class="info-card nik-card">
        <div class="nik-head">
          <span class="info-label">NIK / Plaintext (satu per baris)</span>
          <span class="pane-meta">{{ inputLines.length }} baris</span>
        </div>
        <textarea
          v-model="plainInput"
          class="code-textarea compact"
          spellcheck="false"
          placeholder="3201234567890001"
        ></textarea>
      </div>

      <div class="info-card nik-card">
        <div class="nik-head">
          <span class="info-label">RSA Public Key (PEM)</span>
          <div class="toolbar-group">
            <button type="button" class="mini-link-btn" @click="resetPem">Reset Default</button>
            <label class="mini-link-btn nik-file-btn">
              Load .pem
              <input type="file" accept=".pem,.pub,.key,.txt" style="display: none" @change="onPemFile" />
            </label>
          </div>
        </div>
        <textarea
          v-model="pemInput"
          class="code-textarea compact nik-pem"
          spellcheck="false"
          placeholder="-----BEGIN PUBLIC KEY-----&#10;...&#10;-----END PUBLIC KEY-----"
        ></textarea>
      </div>
    </div>

    <div class="tool-toolbar nik-actions">
      <div class="toolbar-group">
        <button type="button" class="tool-btn tool-btn-primary" :disabled="busy" @click="runEncrypt">
          {{ busy ? 'Mengenkripsi...' : 'Encrypt → Base64' }}
        </button>
        <button type="button" class="tool-btn" @click="fillSampleNik">Contoh NIK</button>
      </div>
      <button type="button" class="tool-btn tool-btn-emerald" :disabled="!output" @click="copyText(output, 'Hasil enkripsi disalin!')">
        Copy Output
      </button>
    </div>

    <div class="editor-pane">
      <div class="pane-header">
        <span>Output Base64 (satu baris per plaintext)</span>
        <span class="pane-meta">{{ outputLines.length }} hasil</span>
      </div>
      <textarea
        :value="output"
        class="code-textarea compact nik-out"
        spellcheck="false"
        readonly
        placeholder="Klik Encrypt untuk melihat hasil Base64..."
      ></textarea>
    </div>
  </section>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useToolCopy } from './useToolCopy';
import {
  utf8Bytes,
  bytesToB64,
  parseRsaPublicKeyPem,
  rsaEncryptPkcs1v15,
} from './cryptoHelpers';

const { copyText, toastStore } = useToolCopy();

const DEFAULT_PEM = `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAyss2Y32w8oRlXBnhkpYp
CtnypMqm/TSJll1zBBsJeMN9/1od+Ds9Z+giZHtyo6jWjQ9tMKuKi48EZij9/wFZ
HFEy0kcxldGkV07NDeHklTvFV+svH0PALUoekqdqmgNaripMxXHnNjy1MpaE7twS
vX3RaJalu3BX6tFDEgTkuNdMfVxk3TnodiQAo8M1l1ga9qR4TKJVkI7Zoc2xObOI
5hdgZUq37cj3yXFnqtJ2nUru5lxLNU/30oxiWW2Wbbg8pPIz95aRofICbdL2lPkZ
zOnAHddOrUTWQ6NCvSj9H0KbEahASYBx4syi09G4cCgBpmf2dtmo4lvW7ou1qjPN
sQIDAQAB
-----END PUBLIC KEY-----`;

const pemInput = ref(DEFAULT_PEM);
const plainInput = ref('');
const output = ref('');
const err = ref('');
const busy = ref(false);

const inputLines = computed(() => plainInput.value.split(/\r?\n/).filter((l) => l.length > 0));
const outputLines = computed(() => (output.value ? output.value.split('\n') : []));

const keyMeta = computed(() => {
  try {
    const { n, keyBytesLen } = parseRsaPublicKeyPem(pemInput.value);
    const bits = n.toString(2).length;
    return { bits, maxBytes: keyBytesLen - 11, error: '' };
  } catch (e) {
    return { bits: 0, maxBytes: 0, error: `PEM tidak valid: ${e.message}` };
  }
});

function resetPem() {
  pemInput.value = DEFAULT_PEM;
  err.value = '';
  toastStore.showToast('Public key dikembalikan ke default faceRecognition.pem!');
}

function fillSampleNik() {
  plainInput.value = '3201234567890001';
}

function onPemFile(ev) {
  const file = ev.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    pemInput.value = String(reader.result || '');
    err.value = '';
    toastStore.showToast(`Public key dimuat dari ${file.name}`);
  };
  reader.onerror = () => {
    err.value = 'Gagal membaca file PEM.';
  };
  reader.readAsText(file);
  ev.target.value = '';
}

async function runEncrypt() {
  err.value = '';
  busy.value = true;
  try {
    const { n, e, keyBytesLen } = parseRsaPublicKeyPem(pemInput.value);
    const lines = inputLines.value;
    if (!lines.length) throw new Error('NIK / plaintext masih kosong.');
    const results = [];
    for (const line of lines) {
      const bytes = utf8Bytes(line);
      if (bytes.length > keyBytesLen - 11) {
        throw new Error(
          `Plaintext "${line.slice(0, 24)}..." (${bytes.length} byte) melebihi batas RSA ${keyBytesLen - 11} byte.`
        );
      }
      const ct = rsaEncryptPkcs1v15(bytes, n, e);
      results.push(bytesToB64(ct));
    }
    output.value = results.join('\n');
    toastStore.showToast(`${results.length} data berhasil dienkripsi!`);
  } catch (er) {
    err.value = `Encrypt gagal: ${er.message}`;
    output.value = '';
  } finally {
    busy.value = false;
  }
}

function clearOutput() {
  err.value = '';
  output.value = '';
  plainInput.value = '';
}
</script>

<style scoped>
.nik-note {
  font-size: 0.82rem;
  line-height: 1.6;
}
.nik-note code {
  font-family: var(--font-mono);
  font-size: 0.78rem;
}
.nik-key-info {
  margin-bottom: 1rem;
}
.nik-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 0.9rem;
  margin-bottom: 0.5rem;
}
.nik-card {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  min-width: 0;
}
.nik-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  flex-wrap: wrap;
}
.nik-pem {
  font-size: 0.72rem;
  min-height: 170px;
}
.nik-file-btn {
  cursor: pointer;
}
.nik-actions {
  margin-top: 0.9rem;
  border-bottom: none;
  padding-bottom: 0;
  margin-bottom: 0.75rem;
}
.nik-out {
  min-height: 110px;
  word-break: break-all;
}
@media (max-width: 640px) {
  .nik-grid {
    grid-template-columns: 1fr;
  }
}
</style>
