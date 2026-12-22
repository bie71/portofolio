<template>
  <section class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <label class="toolbar-label">
          Skema:
          <select v-model="scheme" class="tool-select" @change="onSchemeChange">
            <option value="classic">DH Klasik (RFC 3526 2048-bit)</option>
            <option value="P-256">ECDH P-256 (secp256r1)</option>
            <option value="P-384">ECDH P-384 (secp384r1)</option>
          </select>
        </label>
        <label class="toolbar-label">
          Output Encoding:
          <select v-model="outFmt" class="tool-select">
            <option value="base64">Base64</option>
            <option value="hex">Hex</option>
          </select>
        </label>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" @click="clearAll">Clear</button>
      </div>
    </div>

    <div v-if="err" class="tool-alert tool-alert-error">{{ err }}</div>

    <div class="tool-alert tool-alert-warn dh-note">
      <strong>Cara pakai:</strong> 1) Klik <strong>Generate Keypair A</strong> &amp; <strong>Generate Keypair B</strong>
      (atau paste private/public key milikmu &amp; peer) lalu <strong>Hitung Shared Secret</strong>.
      2) Tulis plaintext lalu <strong>Encrypt</strong>; untuk membuka, tempel ciphertext lalu <strong>Decrypt</strong>.
      Kunci AES-256-GCM = <code>SHA-256(Shared Secret)</code>; format ciphertext = <code>IV(12 byte) || ciphertext+tag</code>.
    </div>

    <details v-if="scheme === 'classic'" class="dh-params">
      <summary>Parameter DH Klasik — RFC 3526 Group 14 (2048-bit), g = 2, private exponent 256-bit</summary>
      <code class="dh-prime">{{ DH_PRIME_HEX }}</code>
    </details>

    <h3 class="dh-step-title">1. Pertukaran Kunci — {{ schemeLabel }}</h3>

    <div class="tool-toolbar dh-actions">
      <div class="toolbar-group">
        <button type="button" class="tool-btn tool-btn-primary" :disabled="busy" @click="generatePair('a')">
          Generate Keypair A
        </button>
        <button type="button" class="tool-btn" :disabled="busy" @click="generatePair('b')">
          Generate Keypair B (Simulasi Peer)
        </button>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="busy" @click="deriveShared">
          Hitung Shared Secret
        </button>
      </div>
    </div>

    <div class="split-editor">
      <div class="editor-pane">
        <div class="pane-header">
          <span>Party A — Private Key ({{ scheme === 'classic' ? 'x' : 'PKCS8' }} · {{ outFmt.toUpperCase() }})</span>
          <button type="button" class="mini-link-btn" :disabled="!privA" @click="copyText(privA, 'Private key A disalin!')">Copy</button>
        </div>
        <textarea
          v-model="privA"
          class="code-textarea compact"
          style="min-height:96px"
          spellcheck="false"
          placeholder="Klik Generate Keypair A atau paste private key..."
        ></textarea>
        <div class="pane-header dh-subheader">
          <span>Party A — Public Key ({{ scheme === 'classic' ? 'g^a mod p' : 'SPKI' }} · {{ outFmt.toUpperCase() }})</span>
          <button type="button" class="mini-link-btn" :disabled="!pubA" @click="copyText(pubA, 'Public key A disalin!')">Copy</button>
        </div>
        <textarea
          v-model="pubA"
          class="code-textarea compact"
          style="min-height:110px"
          spellcheck="false"
          placeholder="Public key A untuk dibagikan ke peer..."
        ></textarea>
      </div>

      <div class="editor-pane">
        <div class="pane-header">
          <span>Party B — Private Key ({{ scheme === 'classic' ? 'y' : 'PKCS8' }} · {{ outFmt.toUpperCase() }})</span>
          <button type="button" class="mini-link-btn" :disabled="!privB" @click="copyText(privB, 'Private key B disalin!')">Copy</button>
        </div>
        <textarea
          v-model="privB"
          class="code-textarea compact"
          style="min-height:96px"
          spellcheck="false"
          placeholder="Klik Generate Keypair B (simulasi peer) atau paste private key B..."
        ></textarea>
        <div class="pane-header dh-subheader">
          <span>Party B — Public Key ({{ scheme === 'classic' ? 'g^b mod p' : 'SPKI' }} · {{ outFmt.toUpperCase() }})</span>
          <button type="button" class="mini-link-btn" :disabled="!pubB" @click="copyText(pubB, 'Public key B disalin!')">Copy</button>
        </div>
        <textarea
          v-model="pubB"
          class="code-textarea compact"
          style="min-height:110px"
          spellcheck="false"
          placeholder="Paste public key dari peer (Party B)..."
        ></textarea>
      </div>
    </div>

    <div class="dh-shared-grid">
      <div class="info-card">
        <div class="dh-card-head">
          <span class="info-label">Shared Secret ({{ outFmt.toUpperCase() }})</span>
          <button type="button" class="mini-link-btn" :disabled="!sharedDisplay" @click="copyText(sharedDisplay, 'Shared secret disalin!')">Copy</button>
        </div>
        <code class="info-value dh-shared-value">{{ sharedDisplay || '—' }}</code>
        <span class="info-sub">Raw shared secret{{ scheme === 'classic' ? ' (256 byte)' : '' }}</span>
      </div>

      <div class="info-card">
        <div class="dh-card-head">
          <span class="info-label">AES-256 Key = SHA-256(Shared Secret) ({{ outFmt.toUpperCase() }})</span>
          <button type="button" class="mini-link-btn" :disabled="!derivedDisplay" @click="copyText(derivedDisplay, 'Kunci AES-256 disalin!')">Copy</button>
        </div>
        <code class="info-value dh-key-value">{{ derivedDisplay || '—' }}</code>
        <span v-if="derivedDisplay && verifyOk" class="info-sub dh-verify-ok">✓ Terverifikasi: shared secret Party A == Party B</span>
        <span v-else class="info-sub">Dipakai untuk AES-256-GCM di bagian bawah.</span>
      </div>
    </div>

    <h3 class="dh-step-title">2. Encrypt &amp; Decrypt — AES-256-GCM dengan Kunci DH</h3>

    <div class="tool-toolbar dh-actions">
      <div class="toolbar-group">
        <button type="button" class="tool-btn tool-btn-primary" :disabled="busy" @click="runEncrypt">
          {{ busy ? 'Memproses...' : 'Encrypt →' }}
        </button>
        <button type="button" class="tool-btn tool-btn-primary" :disabled="busy" @click="runDecrypt">
          ← Decrypt
        </button>
        <button type="button" class="tool-btn" @click="swapIo">⇄ Swap</button>
      </div>
      <button type="button" class="tool-btn tool-btn-emerald" :disabled="!encOutput" @click="copyText(encOutput, 'Output disalin!')">
        Copy Output
      </button>
    </div>

    <div class="split-editor">
      <div class="editor-pane">
        <div class="pane-header">
          <span>Input (Plaintext untuk Encrypt / Ciphertext {{ outFmt.toUpperCase() }} untuk Decrypt)</span>
        </div>
        <textarea
          v-model="encInput"
          class="code-textarea compact"
          spellcheck="false"
          placeholder="Tulis pesan untuk dienkripsi, atau tempel ciphertext untuk didekripsi..."
        ></textarea>
      </div>
      <div class="editor-pane">
        <div class="pane-header">
          <span>Output ({{ outFmt.toUpperCase() }} / Plaintext)</span>
          <span class="pane-meta">{{ encOutput.length }} chars</span>
        </div>
        <textarea v-model="encOutput" class="code-textarea compact" spellcheck="false" readonly></textarea>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { useToolCopy } from './useToolCopy';

const { copyText, toastStore } = useToolCopy();

/* RFC 3526 Group 14 (2048-bit MODP Group) prime, generator g = 2 */
const DH_PRIME_HEX =
  'FFFFFFFFFFFFFFFFC90FDAA22168C234C4C6628B80DC1CD129024E088A67CC74020BBEA63B139B22514A08798E3404DDEF9519B3CD3A431B302B0A6DF25F14374FE1356D6D51C245E485B576625E7EC6F44C42E9A637ED6B0BFF5CB6F406B7EDEE386BFB5A899FA5AE9F24117C4B1FE649286651ECE45B3DC2007CB8A163BF0598DA48361C55D39A69163FA8FD24CF5F83655D23DCA3AD961C62F356208552BB9ED529077096966D670C354E4ABC9804F1746C08CA18217C32905E462E36CE3BE39E772C180E86039B2783A2EC07A28FB5C55DF06F4C52C9DE2BCBF6955817183995497CEA956AE515D2261898FA051015728E5A8AACAA68FFFFFFFFFFFFFFFF';
const DH_PRIME = BigInt('0x' + DH_PRIME_HEX);
const DH_GENERATOR = 2n;
const DH_SHARED_BYTES = DH_PRIME_HEX.length / 2;
const DH_PRIVATE_BYTES = 32;

const scheme = ref('classic');
const outFmt = ref('base64');
const err = ref('');
const busy = ref(false);

const privA = ref('');
const pubA = ref('');
const privB = ref('');
const pubB = ref('');

const sharedHex = ref('');
const derivedHex = ref('');
const verifyOk = ref(false);

const encInput = ref('');
const encOutput = ref('');

const schemeLabel = computed(() =>
  scheme.value === 'classic' ? 'DH Klasik 2048-bit' : `ECDH ${scheme.value}`
);
const sharedDisplay = computed(() =>
  sharedHex.value ? encodeBytes(hexToBytes(sharedHex.value)) : ''
);
const derivedDisplay = computed(() =>
  derivedHex.value ? encodeBytes(hexToBytes(derivedHex.value)) : ''
);

/* ---- Encoding helpers ---- */
function bytesToHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex) {
  const c = String(hex).replace(/^0x/i, '').replace(/\s+/g, '');
  if (c.length % 2 !== 0 || !/^[0-9a-fA-F]*$/.test(c)) throw new Error('Format Hex tidak valid.');
  const out = new Uint8Array(c.length / 2);
  for (let i = 0; i < c.length; i += 2) out[i / 2] = parseInt(c.slice(i, i + 2), 16);
  return out;
}

function bytesToB64(bytes) {
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin);
}

function b64ToBytes(b64) {
  const bin = atob(String(b64).replace(/\s+/g, ''));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

function encodeBytes(bytes, fmt = outFmt.value) {
  return fmt === 'hex' ? bytesToHex(bytes) : bytesToB64(bytes);
}

function decodeBytes(str, fmt = outFmt.value) {
  return fmt === 'hex' ? hexToBytes(str) : b64ToBytes(str);
}

function bigIntToBytes(n, fixedLen = 0) {
  let hex = n.toString(16);
  if (hex.length % 2) hex = '0' + hex;
  if (fixedLen) hex = hex.padStart(fixedLen * 2, '0');
  return hexToBytes(hex);
}

function bytesToBigInt(bytes) {
  const hex = bytesToHex(bytes);
  return hex ? BigInt('0x' + hex) : 0n;
}

function modPow(base, exp, mod) {
  let result = 1n;
  let b = base % mod;
  let e = exp;
  while (e > 0n) {
    if (e & 1n) result = (result * b) % mod;
    b = (b * b) % mod;
    e >>= 1n;
  }
  return result;
}

/* ---- Shared state helpers ---- */
function resetShared() {
  sharedHex.value = '';
  derivedHex.value = '';
  verifyOk.value = false;
}

async function setSharedBytes(bytes, verified) {
  sharedHex.value = bytesToHex(bytes);
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  derivedHex.value = bytesToHex(digest);
  verifyOk.value = verified;
}

/* ---- Scheme / format changes ---- */
function onSchemeChange() {
  err.value = '';
  privA.value = '';
  pubA.value = '';
  privB.value = '';
  pubB.value = '';
  encOutput.value = '';
  resetShared();
}

// Konversi key yang sudah ada saat encoding output diganti, agar tidak perlu generate ulang.
watch(outFmt, (newFmt, oldFmt) => {
  const convert = (value) => {
    const s = value.trim();
    if (!s) return value;
    try {
      return encodeBytes(decodeBytes(s, oldFmt), newFmt);
    } catch {
      return value;
    }
  };
  privA.value = convert(privA.value);
  pubA.value = convert(pubA.value);
  privB.value = convert(privB.value);
  pubB.value = convert(pubB.value);
});

/* ---- Key generation ---- */
async function generatePair(party) {
  err.value = '';
  busy.value = true;
  try {
    let privStr;
    let pubStr;

    if (scheme.value === 'classic') {
      let priv;
      do {
        priv = bytesToBigInt(crypto.getRandomValues(new Uint8Array(DH_PRIVATE_BYTES)));
      } while (priv < 2n || priv >= DH_PRIME - 1n);
      const pub = modPow(DH_GENERATOR, priv, DH_PRIME);
      privStr = encodeBytes(bigIntToBytes(priv, DH_PRIVATE_BYTES));
      pubStr = encodeBytes(bigIntToBytes(pub, DH_SHARED_BYTES));
    } else {
      const kp = await crypto.subtle.generateKey(
        { name: 'ECDH', namedCurve: scheme.value },
        true,
        ['deriveBits']
      );
      const privBytes = new Uint8Array(await crypto.subtle.exportKey('pkcs8', kp.privateKey));
      const pubBytes = new Uint8Array(await crypto.subtle.exportKey('spki', kp.publicKey));
      privStr = encodeBytes(privBytes);
      pubStr = encodeBytes(pubBytes);
    }

    if (party === 'a') {
      privA.value = privStr;
      pubA.value = pubStr;
    } else {
      privB.value = privStr;
      pubB.value = pubStr;
    }
    resetShared();
    toastStore.showToast(`Keypair ${party.toUpperCase()} (${schemeLabel.value}) dibuat!`);
  } catch (e) {
    err.value = `Generate keypair gagal: ${e.message}`;
  } finally {
    busy.value = false;
  }
}

/* ---- Shared secret derivation ---- */
async function deriveClassicShared() {
  const dirs = [];
  if (privA.value.trim() && pubB.value.trim()) dirs.push(['A', privA.value.trim(), pubB.value.trim()]);
  if (privB.value.trim() && pubA.value.trim()) dirs.push(['B', privB.value.trim(), pubA.value.trim()]);
  if (!dirs.length) {
    throw new Error('Butuh minimal satu pasangan: Private A + Public B, atau Private B + Public A.');
  }

  const results = dirs.map(([who, privStr, pubStr]) => {
    const priv = bytesToBigInt(decodeBytes(privStr));
    const pub = bytesToBigInt(decodeBytes(pubStr));
    if (priv <= 1n || priv >= DH_PRIME - 1n) {
      throw new Error(`Private key ${who} di luar rentang valid DH (2 .. p-2).`);
    }
    if (pub <= 1n || pub >= DH_PRIME - 1n) {
      throw new Error(`Public key ${who} tidak valid untuk DH.`);
    }
    const shared = modPow(pub, priv, DH_PRIME);
    return bigIntToBytes(shared, DH_SHARED_BYTES);
  });

  if (results.length === 2 && bytesToHex(results[0]) !== bytesToHex(results[1])) {
    throw new Error('Shared secret Party A dan Party B tidak sama — periksa pasangan key.');
  }
  return { bytes: results[0], verified: results.length === 2 };
}

async function importEcdhPrivate(keyStr) {
  const raw = decodeBytes(keyStr);
  return crypto.subtle.importKey(
    'pkcs8',
    raw,
    { name: 'ECDH', namedCurve: scheme.value },
    false,
    ['deriveBits']
  );
}

async function importEcdhPublic(keyStr) {
  const raw = decodeBytes(keyStr);
  return crypto.subtle.importKey(
    'spki',
    raw,
    { name: 'ECDH', namedCurve: scheme.value },
    false,
    []
  );
}

async function deriveEcdhShared() {
  const dirs = [];
  if (privA.value.trim() && pubB.value.trim()) dirs.push(['A', privA.value.trim(), pubB.value.trim()]);
  if (privB.value.trim() && pubA.value.trim()) dirs.push(['B', privB.value.trim(), pubA.value.trim()]);
  if (!dirs.length) {
    throw new Error('Butuh minimal satu pasangan: Private A + Public B, atau Private B + Public A.');
  }

  const bits = scheme.value === 'P-384' ? 384 : 256;
  const results = [];
  for (const [, privStr, pubStr] of dirs) {
    const privKey = await importEcdhPrivate(privStr);
    const pubKey = await importEcdhPublic(pubStr);
    const raw = await crypto.subtle.deriveBits({ name: 'ECDH', public: pubKey }, privKey, bits);
    results.push(new Uint8Array(raw));
  }

  if (results.length === 2 && bytesToHex(results[0]) !== bytesToHex(results[1])) {
    throw new Error('Shared secret Party A dan Party B tidak sama — periksa pasangan key.');
  }
  return { bytes: results[0], verified: results.length === 2 };
}

async function deriveShared() {
  err.value = '';
  busy.value = true;
  try {
    const { bytes, verified } =
      scheme.value === 'classic' ? await deriveClassicShared() : await deriveEcdhShared();
    await setSharedBytes(bytes, verified);
    toastStore.showToast('Shared Secret berhasil dihitung!');
  } catch (e) {
    err.value = `Derive Shared Secret gagal: ${e.message}`;
  } finally {
    busy.value = false;
  }
}

/* ---- AES-256-GCM encrypt / decrypt using derived DH key ---- */
function getDerivedKeyBytes() {
  if (!derivedHex.value) {
    throw new Error('Shared Secret belum dihitung. Generate keypair A & B lalu klik "Hitung Shared Secret".');
  }
  return hexToBytes(derivedHex.value);
}

async function runEncrypt() {
  err.value = '';
  busy.value = true;
  try {
    if (!encInput.value) throw new Error('Input plaintext masih kosong.');
    const keyBytes = getDerivedKeyBytes();
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await crypto.subtle.importKey('raw', keyBytes, { name: 'AES-GCM' }, false, ['encrypt']);
    const cipher = new Uint8Array(
      await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(encInput.value))
    );
    const packed = new Uint8Array(iv.length + cipher.length);
    packed.set(iv, 0);
    packed.set(cipher, iv.length);
    encOutput.value = encodeBytes(packed);
    toastStore.showToast('Teks dienkripsi dengan kunci DH (AES-256-GCM)!');
  } catch (e) {
    err.value = `Encrypt gagal: ${e.message}`;
  } finally {
    busy.value = false;
  }
}

async function runDecrypt() {
  err.value = '';
  busy.value = true;
  try {
    if (!encInput.value.trim()) throw new Error('Input ciphertext masih kosong.');
    const keyBytes = getDerivedKeyBytes();
    const packed = decodeBytes(encInput.value.trim());
    if (packed.length < 12 + 16) {
      throw new Error('Ciphertext terlalu pendek / format encoding tidak cocok.');
    }
    const iv = packed.slice(0, 12);
    const cipher = packed.slice(12);
    const key = await crypto.subtle.importKey('raw', keyBytes, { name: 'AES-GCM' }, false, ['decrypt']);
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, cipher);
    encOutput.value = new TextDecoder().decode(plain);
    toastStore.showToast('Ciphertext berhasil didekripsi!');
  } catch (e) {
    err.value = `Decrypt gagal (pastikan Shared Secret sama dan encoding ${outFmt.value.toUpperCase()} cocok): ${e.message}`;
  } finally {
    busy.value = false;
  }
}

function swapIo() {
  const prevInput = encInput.value;
  encInput.value = encOutput.value;
  encOutput.value = prevInput;
}

function clearAll() {
  err.value = '';
  privA.value = '';
  pubA.value = '';
  privB.value = '';
  pubB.value = '';
  encInput.value = '';
  encOutput.value = '';
  resetShared();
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
.dh-params {
  margin-bottom: 1rem;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  background: var(--bg-surface-elevated);
  padding: 0.65rem 0.9rem;
  font-size: 0.82rem;
  color: var(--text-muted);
}
.dh-params summary {
  cursor: pointer;
  font-weight: 600;
}
.dh-prime {
  display: block;
  margin-top: 0.65rem;
  font-family: var(--font-mono);
  font-size: 0.74rem;
  line-height: 1.55;
  word-break: break-all;
  color: var(--text-main);
  max-height: 150px;
  overflow: auto;
}
.dh-step-title {
  margin: 0 0 0.75rem;
  font-size: 0.95rem;
  font-weight: 800;
  color: var(--text-main);
}
.dh-actions {
  border-bottom: none;
  padding-bottom: 0;
  margin-bottom: 0.75rem;
}
.dh-subheader {
  border-top: 1px solid var(--border-subtle);
}
.dh-shared-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
  margin: 0.9rem 0 1.25rem;
}
.dh-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}
.dh-shared-value,
.dh-key-value {
  font-size: 0.78rem;
  line-height: 1.55;
  word-break: break-all;
  max-height: 110px;
  overflow: auto;
}
.dh-key-value {
  color: var(--accent-emerald);
}
.dh-verify-ok {
  color: var(--accent-emerald);
}
@media (max-width: 900px) {
  .dh-shared-grid {
    grid-template-columns: 1fr;
  }
}
</style>
