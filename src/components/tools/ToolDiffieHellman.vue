<template>
  <section class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <div class="segmented-control">
          <button
            type="button"
            class="seg-btn"
            :class="{ active: mode === 'encrypt' }"
            @click="mode = 'encrypt'"
          >
            Encrypt (Plaintext + Key)
          </button>
          <button
            type="button"
            class="seg-btn"
            :class="{ active: mode === 'decrypt' }"
            @click="mode = 'decrypt'"
          >
            Decrypt (Key + Payload)
          </button>
        </div>
      </div>
      <div class="toolbar-group">
        <label v-if="mode === 'encrypt'" class="toolbar-label">
          Format Output:
          <select v-model="outFormat" class="tool-select">
            <option value="base64">Base64 Standard</option>
            <option value="base64url">Base64URL</option>
            <option value="go-query">Query-safe (_s_ _p_ _e_)</option>
          </select>
        </label>
        <button type="button" class="tool-btn" @click="clearAll">Clear</button>
      </div>
    </div>

    <div v-if="err" class="tool-alert tool-alert-error">{{ err }}</div>

    <div class="tool-alert tool-alert-warn dh-note">
      <strong>Skema referensi <code>decrypt-tools-dh</code>:</strong> ECDH P-256 (<code>prime256v1</code>) +
      AES-256-CBC (PKCS#7). Shared key = <code>base64(rawECDH(private, peerPublic))[:32]</code> (32 karakter).
      Ciphertext = <code>Base64(IV 16 byte || ciphertext)</code>. Untuk GET/query, dukung decode
      <code>_s_</code>→<code>/</code>, <code>_p_</code>→<code>+</code>, <code>_e_</code>→<code>=</code>,
      spasi→<code>+</code>, maupun Base64URL.
    </div>

    <!-- ================= ENCRYPT ================= -->
    <template v-if="mode === 'encrypt'">
      <div class="info-card dh-full-card">
        <div class="dh-card-head">
          <span class="info-label">Shared / Secret Key (32 karakter — key AES-256-CBC)</span>
          <span class="pane-meta">{{ byteLength(keyEnc) }} byte</span>
        </div>
        <input
          v-model="keyEnc"
          class="tool-input mono"
          style="width: 100%"
          spellcheck="false"
          placeholder="Tempel 32-char shared key hasil ECDH (misal: W0aIkhvqPdus6inbXfBb/ORfdgLfec8...)"
        />
        <span class="info-sub">
          Butuh shared key? Buka <strong>Alat Bantu ECDH P-256</strong> di bagian bawah.
        </span>
      </div>

      <div class="tool-toolbar dh-actions">
        <div class="toolbar-group">
          <button type="button" class="tool-btn tool-btn-primary" :disabled="busy" @click="runEncrypt">
            {{ busy ? 'Memproses...' : 'Encrypt →' }}
          </button>
        </div>
        <button
          type="button"
          class="tool-btn tool-btn-emerald"
          :disabled="!encOut"
          @click="copyText(encOut, 'Ciphertext disalin!')"
        >
          Copy Output
        </button>
      </div>

      <div class="split-editor">
        <div class="editor-pane">
          <div class="pane-header"><span>Plaintext (Request / Response)</span></div>
          <textarea
            v-model="encInput"
            class="code-textarea compact"
            spellcheck="false"
            placeholder='Tulis plaintext di sini, misal: {"msisdn":"6281122334455"}'
          ></textarea>
        </div>
        <div class="editor-pane">
          <div class="pane-header">
            <span>Output Ciphertext ({{ outLabel }})</span>
            <span class="pane-meta">{{ encOut.length }} chars</span>
          </div>
          <textarea :value="encOut" class="code-textarea compact" spellcheck="false" readonly></textarea>
        </div>
      </div>
    </template>

    <!-- ================= DECRYPT ================= -->
    <template v-else>
      <div class="dh-keymode-row">
        <span class="info-label">Sumber Kunci</span>
        <div class="segmented-control">
          <button
            type="button"
            class="seg-btn"
            :class="{ active: decKeyMode === 'ecdh' }"
            @click="setDecKeyMode('ecdh')"
          >
            ECDH (Private + Peer Public)
          </button>
          <button
            type="button"
            class="seg-btn"
            :class="{ active: decKeyMode === 'shared' }"
            @click="setDecKeyMode('shared')"
          >
            Shared Key Langsung (32 char)
          </button>
        </div>
      </div>

      <div v-if="decKeyMode === 'ecdh'" class="split-editor dh-key-editor">
        <div class="editor-pane">
          <div class="pane-header">
            <span>Secret / Private Key (Base64 raw P-256, 32 byte)</span>
            <button type="button" class="mini-link-btn" :disabled="!privKey" @click="copyText(privKey, 'Private key disalin!')">Copy</button>
          </div>
          <textarea
            v-model="privKey"
            class="code-textarea compact dh-key-area"
            spellcheck="false"
            placeholder="Tempel private key Base64 milikmu (44 karakter, 32 byte)..."
          ></textarea>
        </div>
        <div class="editor-pane">
          <div class="pane-header">
            <span>Peer Public Key (Base64 uncompressed P-256, 65 byte)</span>
            <button type="button" class="mini-link-btn" :disabled="!pubKey" @click="copyText(pubKey, 'Public key disalin!')">Copy</button>
          </div>
          <textarea
            v-model="pubKey"
            class="code-textarea compact dh-key-area"
            spellcheck="false"
            placeholder="Tempel public key Base64 dari peer (88 karakter, diawali B...)..."
          ></textarea>
        </div>
      </div>

      <div v-else class="info-card dh-full-card">
        <div class="dh-card-head">
          <span class="info-label">Shared Key (32 karakter)</span>
          <span class="pane-meta">{{ byteLength(sharedKeyInput) }} byte</span>
        </div>
        <input
          v-model="sharedKeyInput"
          class="tool-input mono"
          style="width: 100%"
          spellcheck="false"
          placeholder="Tempel 32-char shared key..."
        />
      </div>

      <div v-if="derivedKey" class="info-card dh-full-card dh-derived-card">
        <div class="dh-card-head">
          <span class="info-label">Shared Key Hasil Derivasi (32 char)</span>
          <button type="button" class="mini-link-btn" @click="copyText(derivedKey, 'Shared key disalin!')">Copy</button>
        </div>
        <code class="info-value dh-key-value">{{ derivedKey }}</code>
        <span class="info-sub">base64(rawECDH(private, public))[:32] — dipakai sebagai key AES-256-CBC.</span>
      </div>

      <div class="tool-toolbar dh-actions">
        <div class="toolbar-group">
          <button type="button" class="tool-btn tool-btn-primary" :disabled="busy" @click="runDecrypt">
            {{ busy ? 'Memproses...' : '← Decrypt' }}
          </button>
          <button v-if="decKeyMode === 'ecdh'" type="button" class="tool-btn" :disabled="busy" @click="deriveSharedManual">
            Hitung Shared Key
          </button>
        </div>
        <button
          type="button"
          class="tool-btn tool-btn-emerald"
          :disabled="!decOut"
          @click="copyText(decOut, 'Plaintext disalin!')"
        >
          Copy Plaintext
        </button>
      </div>

      <div class="split-editor">
        <div class="editor-pane">
          <div class="pane-header">
            <span>Payload Terenkripsi (Base64 / Base64URL / Query-safe _s_ _p_ _e_)</span>
          </div>
          <textarea
            v-model="decInput"
            class="code-textarea compact"
            spellcheck="false"
            placeholder="Tempel payload req/res terenkripsi..."
          ></textarea>
        </div>
        <div class="editor-pane">
          <div class="pane-header">
            <span>Plaintext Hasil Decrypt</span>
            <span class="pane-meta">{{ decOut.length }} chars</span>
          </div>
          <textarea :value="decOut" class="code-textarea compact" spellcheck="false" readonly></textarea>
        </div>
      </div>
    </template>

    <!-- ================= ECDH HELPER ================= -->
    <details class="dh-helper">
      <summary>Alat Bantu ECDH P-256 — Generate Keypair &amp; Derive Shared Key</summary>
      <p class="info-sub dh-helper-desc">
        Alur client → server: client membuat keypair sementara, derive shared key dari
        <strong>client private + server public</strong>, lalu mengenkripsi payload. Server membuka payload dengan
        <strong>server private + client public</strong> (hasil shared key harus sama).
      </p>

      <div class="tool-toolbar dh-actions">
        <div class="toolbar-group">
          <button type="button" class="tool-btn" @click="generateHelperPair('server')">Generate Server Keypair</button>
          <button type="button" class="tool-btn" @click="generateHelperPair('client')">Generate Client Keypair</button>
          <button type="button" class="tool-btn tool-btn-emerald" @click="helperDerive">Derive Shared Key</button>
        </div>
      </div>

      <div class="split-editor">
        <div class="editor-pane">
          <div class="pane-header">
            <span>Server — Private Key (Base64 raw)</span>
            <button type="button" class="mini-link-btn" :disabled="!helper.serverPriv" @click="copyText(helper.serverPriv, 'Server private key disalin!')">Copy</button>
          </div>
          <textarea v-model="helper.serverPriv" class="code-textarea compact dh-helper-area" spellcheck="false" placeholder="Klik Generate Server Keypair..."></textarea>
          <div class="pane-header dh-subheader">
            <span>Server — Public Key (Base64 uncompressed)</span>
            <button type="button" class="mini-link-btn" :disabled="!helper.serverPub" @click="copyText(helper.serverPub, 'Server public key disalin!')">Copy</button>
          </div>
          <textarea v-model="helper.serverPub" class="code-textarea compact dh-helper-area" spellcheck="false"></textarea>
        </div>

        <div class="editor-pane">
          <div class="pane-header">
            <span>Client — Private Key (Base64 raw)</span>
            <button type="button" class="mini-link-btn" :disabled="!helper.clientPriv" @click="copyText(helper.clientPriv, 'Client private key disalin!')">Copy</button>
          </div>
          <textarea v-model="helper.clientPriv" class="code-textarea compact dh-helper-area" spellcheck="false" placeholder="Klik Generate Client Keypair..."></textarea>
          <div class="pane-header dh-subheader">
            <span>Client — Public Key (Base64 uncompressed)</span>
            <button type="button" class="mini-link-btn" :disabled="!helper.clientPub" @click="copyText(helper.clientPub, 'Client public key disalin!')">Copy</button>
          </div>
          <textarea v-model="helper.clientPub" class="code-textarea compact dh-helper-area" spellcheck="false"></textarea>
        </div>
      </div>

      <div class="info-grid dh-helper-result">
        <div class="info-card">
          <div class="dh-card-head">
            <span class="info-label">Shared Key Hasil Helper</span>
            <button type="button" class="mini-link-btn" :disabled="!helper.sharedKey" @click="copyText(helper.sharedKey, 'Shared key disalin!')">Copy</button>
          </div>
          <code class="info-value dh-key-value">{{ helper.sharedKey || '—' }}</code>
          <span v-if="helper.sharedKey" class="info-sub" :class="helper.verified ? 'dh-verify-ok' : ''">
            {{ helper.verified ? '✓ Terverifikasi: sisi client == sisi server' : 'Dihitung dari Client Private + Server Public' }}
          </span>
        </div>
        <div class="info-card dh-helper-actions-card">
          <span class="info-label">Aksi Cepat</span>
          <div class="toolbar-group">
            <button type="button" class="tool-btn tool-btn-primary" :disabled="!helper.sharedKey" @click="useHelperForEncrypt">
              Pakai di Encrypt →
            </button>
            <button type="button" class="tool-btn" :disabled="!helper.sharedKey" @click="useHelperForDecrypt">
              Isi Field Decrypt (Server Priv + Client Pub)
            </button>
          </div>
        </div>
      </div>
    </details>
  </section>
</template>

<script setup>
import { ref, reactive, computed } from 'vue';
import { useToolCopy } from './useToolCopy';
import {
  bytesToB64,
  b64ToBytes,
  utf8Bytes,
  bytesToUtf8,
  randomBytes,
  concatBytes,
  ecdhP256GenerateRaw,
  ecdhP256SharedKey,
  aesCbcEncrypt,
  aesCbcDecrypt,
} from './cryptoHelpers';

const { copyText, toastStore } = useToolCopy();

const mode = ref('encrypt');
const outFormat = ref('base64');
const err = ref('');
const busy = ref(false);

/* Encrypt state */
const keyEnc = ref('');
const encInput = ref('');
const encOut = ref('');

/* Decrypt state */
const decKeyMode = ref('ecdh');
const privKey = ref('');
const pubKey = ref('');
const sharedKeyInput = ref('');
const decInput = ref('');
const decOut = ref('');
const derivedKey = ref('');

/* Helper state */
const helper = reactive({
  serverPriv: '',
  serverPub: '',
  clientPriv: '',
  clientPub: '',
  sharedKey: '',
  verified: false,
});

const outLabel = computed(() => {
  if (outFormat.value === 'base64url') return 'Base64URL';
  if (outFormat.value === 'go-query') return 'Query-safe (_s_/_p_/_e_)';
  return 'Base64 Standard';
});

function byteLength(str) {
  return str ? utf8Bytes(str.trim()).length : 0;
}

function encodePacked(bytes) {
  const b64 = bytesToB64(bytes);
  if (outFormat.value === 'base64url') {
    return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  }
  if (outFormat.value === 'go-query') {
    return b64.replace(/\//g, '_s_').replace(/\+/g, '_p_').replace(/=/g, '_e_');
  }
  return b64;
}

function decodePacked(raw) {
  let s = String(raw || '').trim();
  if (!s) throw new Error('Payload masih kosong.');
  try {
    if (/%[0-9a-fA-F]{2}/.test(s)) s = decodeURIComponent(s);
  } catch {
    // biarkan string asli jika bukan URL-encoded valid
  }
  if (s.includes('_s_') || s.includes('_p_') || s.includes('_e_')) {
    s = s.replace(/_s_/g, '/').replace(/_p_/g, '+').replace(/_e_/g, '=');
  }
  s = s.replace(/ /g, '+');
  return b64ToBytes(s);
}

async function deriveSharedKeyFromInputs() {
  const priv = privKey.value.trim();
  const pub = pubKey.value.trim();
  if (!priv) throw new Error('Secret / Private Key wajib diisi.');
  if (!pub) throw new Error('Peer Public Key wajib diisi.');
  const { sharedKey } = await ecdhP256SharedKey(priv, pub);
  return sharedKey;
}

async function runEncrypt() {
  err.value = '';
  busy.value = true;
  try {
    const key = keyEnc.value.trim();
    if (!key) throw new Error('Shared / Secret Key wajib diisi (32 karakter).');
    const keyBytes = utf8Bytes(key);
    if (keyBytes.length !== 32) {
      throw new Error(`Key AES-256-CBC harus 32 byte (saat ini ${keyBytes.length} byte).`);
    }
    if (!encInput.value) throw new Error('Plaintext masih kosong.');
    const iv = randomBytes(16);
    const cipher = await aesCbcEncrypt(keyBytes, iv, utf8Bytes(encInput.value));
    encOut.value = encodePacked(concatBytes(iv, cipher));
    toastStore.showToast('Plaintext berhasil dienkripsi (ECDH P-256 + AES-256-CBC)!');
  } catch (e) {
    err.value = `Encrypt gagal: ${e.message}`;
  } finally {
    busy.value = false;
  }
}

async function deriveSharedManual() {
  err.value = '';
  busy.value = true;
  try {
    derivedKey.value = await deriveSharedKeyFromInputs();
    toastStore.showToast('Shared key berhasil dihitung!');
  } catch (e) {
    derivedKey.value = '';
    err.value = `Derive shared key gagal: ${e.message}`;
  } finally {
    busy.value = false;
  }
}

async function runDecrypt() {
  err.value = '';
  busy.value = true;
  try {
    let key;
    if (decKeyMode.value === 'ecdh') {
      derivedKey.value = await deriveSharedKeyFromInputs();
      key = derivedKey.value;
    } else {
      key = sharedKeyInput.value.trim();
      derivedKey.value = '';
    }
    if (!key) throw new Error('Shared key / private key wajib diisi.');
    const keyBytes = utf8Bytes(key);
    if (keyBytes.length !== 32) {
      throw new Error(`Key AES-256-CBC harus 32 byte (saat ini ${keyBytes.length} byte).`);
    }
    const packed = decodePacked(decInput.value);
    if (packed.length < 32) {
      throw new Error('Payload terlalu pendek (minimal IV 16 byte + 1 blok ciphertext).');
    }
    const iv = packed.slice(0, 16);
    const cipher = packed.slice(16);
    const plain = await aesCbcDecrypt(keyBytes, iv, cipher);
    decOut.value = bytesToUtf8(plain);
    toastStore.showToast('Payload berhasil didekripsi!');
  } catch (e) {
    err.value = `Decrypt gagal (pastikan key, public key, dan format payload cocok): ${e.message}`;
  } finally {
    busy.value = false;
  }
}

function setDecKeyMode(next) {
  decKeyMode.value = next;
  derivedKey.value = '';
  err.value = '';
}

async function generateHelperPair(party) {
  err.value = '';
  busy.value = true;
  try {
    const kp = await ecdhP256GenerateRaw();
    if (party === 'server') {
      helper.serverPriv = kp.privateKey;
      helper.serverPub = kp.publicKey;
    } else {
      helper.clientPriv = kp.privateKey;
      helper.clientPub = kp.publicKey;
    }
    helper.sharedKey = '';
    helper.verified = false;
    toastStore.showToast(`Keypair ${party === 'server' ? 'Server' : 'Client'} (ECDH P-256) dibuat!`);
  } catch (e) {
    err.value = `Generate keypair gagal: ${e.message}`;
  } finally {
    busy.value = false;
  }
}

async function helperDerive() {
  err.value = '';
  busy.value = true;
  try {
    const clientPriv = helper.clientPriv.trim();
    const serverPub = helper.serverPub.trim();
    const serverPriv = helper.serverPriv.trim();
    const clientPub = helper.clientPub.trim();
    if (!clientPriv || !serverPub) {
      throw new Error('Butuh Client Private Key + Server Public Key.');
    }
    const { sharedKey } = await ecdhP256SharedKey(clientPriv, serverPub);
    let verified = false;
    if (serverPriv && clientPub) {
      try {
        const reverse = await ecdhP256SharedKey(serverPriv, clientPub);
        verified = reverse.sharedKey === sharedKey;
      } catch {
        verified = false;
      }
    }
    helper.sharedKey = sharedKey;
    helper.verified = verified;
    toastStore.showToast('Shared key berhasil dihitung!');
  } catch (e) {
    helper.sharedKey = '';
    helper.verified = false;
    err.value = `Derive shared key gagal: ${e.message}`;
  } finally {
    busy.value = false;
  }
}

function useHelperForEncrypt() {
  if (!helper.sharedKey) return;
  keyEnc.value = helper.sharedKey;
  mode.value = 'encrypt';
  err.value = '';
  toastStore.showToast('Shared key dimasukkan ke mode Encrypt!');
}

function useHelperForDecrypt() {
  if (!helper.sharedKey) return;
  if (helper.serverPriv.trim() && helper.clientPub.trim()) {
    decKeyMode.value = 'ecdh';
    privKey.value = helper.serverPriv.trim();
    pubKey.value = helper.clientPub.trim();
    derivedKey.value = helper.sharedKey;
  } else {
    decKeyMode.value = 'shared';
    sharedKeyInput.value = helper.sharedKey;
    derivedKey.value = '';
  }
  mode.value = 'decrypt';
  err.value = '';
  toastStore.showToast('Field Decrypt sudah diisi dari helper!');
}

function clearAll() {
  err.value = '';
  keyEnc.value = '';
  encInput.value = '';
  encOut.value = '';
  privKey.value = '';
  pubKey.value = '';
  sharedKeyInput.value = '';
  decInput.value = '';
  decOut.value = '';
  derivedKey.value = '';
  helper.serverPriv = '';
  helper.serverPub = '';
  helper.clientPriv = '';
  helper.clientPub = '';
  helper.sharedKey = '';
  helper.verified = false;
}
</script>

<style scoped>
.dh-note {
  font-size: 0.82rem;
  line-height: 1.6;
}
.dh-note code {
  font-family: var(--font-mono);
  font-size: 0.78rem;
}
.dh-full-card {
  margin-bottom: 1rem;
}
.dh-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}
.dh-keymode-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.65rem;
  margin-bottom: 0.85rem;
}
.dh-key-editor {
  margin-bottom: 0.9rem;
}
.dh-key-area {
  min-height: 96px;
}
.dh-key-value {
  font-size: 0.82rem;
  line-height: 1.55;
  color: var(--accent-emerald);
  word-break: break-all;
  max-height: 100px;
  overflow: auto;
}
.dh-derived-card {
  border-color: rgba(16, 185, 129, 0.35);
}
.dh-actions {
  border-bottom: none;
  padding-bottom: 0;
  margin-bottom: 0.75rem;
}
.dh-subheader {
  border-top: 1px solid var(--border-subtle);
}
.dh-helper {
  margin-top: 1.25rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  background: var(--bg-input);
  padding: 0.85rem 1rem;
}
.dh-helper summary {
  cursor: pointer;
  font-weight: 700;
  font-size: 0.9rem;
  color: var(--text-main);
}
.dh-helper-desc {
  margin: 0.65rem 0 0.85rem;
  line-height: 1.55;
}
.dh-helper-area {
  min-height: 78px;
}
.dh-helper-result {
  margin-top: 0.9rem;
}
.dh-helper-actions-card {
  justify-content: center;
}
.dh-verify-ok {
  color: var(--accent-emerald);
}
@media (max-width: 640px) {
  .dh-helper-actions-card .toolbar-group {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
