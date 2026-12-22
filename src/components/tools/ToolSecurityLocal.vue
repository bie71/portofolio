<template>
  <!-- 0. Crypto Suite: AES-GCM, HMAC-SHA256, Diffie-Hellman (ECDH) -->
  <section v-if="activeTool === 'crypto-suite'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <div class="segmented-control">
          <button type="button" class="seg-btn" :class="{ active: cryptoTab === 'gcm' }" @click="cryptoTab = 'gcm'">AES-GCM (Enc/Dec)</button>
          <button type="button" class="seg-btn" :class="{ active: cryptoTab === 'sha256' }" @click="cryptoTab = 'sha256'">SHA-256 / HMAC</button>
          <button type="button" class="seg-btn" :class="{ active: cryptoTab === 'dh' }" @click="cryptoTab = 'dh'">Diffie-Hellman (ECDH)</button>
        </div>
        <label class="toolbar-label">
          Output Encoding:
          <select v-model="cryptoOutFmt" class="tool-select">
            <option value="base64">Base64</option>
            <option value="hex">Hex</option>
          </select>
        </label>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" @click="clearCrypto">Clear</button>
      </div>
    </div>

    <div v-if="cryptoErr" class="tool-alert tool-alert-error">{{ cryptoErr }}</div>

    <!-- === AES-GCM === -->
    <template v-if="cryptoTab === 'gcm'">
      <div class="info-grid" style="margin-bottom:1rem">
        <div class="info-card" style="grid-column: 1 / -1">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap">
            <span class="info-label">Secret Key</span>
            <div class="toolbar-group">
              <select v-model="gcmKeyFmt" class="tool-select" style="padding:0.25rem 0.5rem;font-size:0.78rem">
                <option value="utf8-sha256">Passphrase (auto SHA-256 → 256-bit)</option>
                <option value="hex">Hex (32/48/64 chars)</option>
                <option value="base64">Base64 (16/24/32 bytes)</option>
              </select>
              <button type="button" class="mini-link-btn" @click="genRandomGcmKey">Generate Key</button>
            </div>
          </div>
          <input v-model="gcmKey" class="tool-input mono" style="width:100%" placeholder="Masukkan Secret Key..." />
        </div>

        <div class="info-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem">
            <span class="info-label">IV / Nonce (12 bytes)</span>
            <div class="toolbar-group">
              <select v-model="gcmIvFmt" class="tool-select" style="padding:0.25rem 0.5rem;font-size:0.78rem">
                <option value="hex">Hex</option>
                <option value="base64">Base64</option>
                <option value="utf8">UTF-8</option>
              </select>
              <button type="button" class="mini-link-btn" @click="genRandomGcmIv">Random IV</button>
            </div>
          </div>
          <input v-model="gcmIv" class="tool-input mono" style="width:100%" placeholder="24 hex chars / 16 b64 chars" />
        </div>

        <div class="info-card">
          <span class="info-label">AAD (Opsional)</span>
          <input v-model="gcmAad" class="tool-input mono" style="width:100%" placeholder="Additional Authenticated Data..." />
        </div>
      </div>

      <div class="tool-toolbar" style="padding-top:0">
        <div class="toolbar-group">
          <button type="button" class="tool-btn tool-btn-primary" @click="runGcmEncrypt">Encrypt AES-GCM →</button>
          <button type="button" class="tool-btn tool-btn-primary" @click="runGcmDecrypt">← Decrypt AES-GCM</button>
          <button type="button" class="tool-btn" @click="[gcmInput, gcmOutput] = [gcmOutput, gcmInput]">⇄ Swap</button>
        </div>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!gcmOutput" @click="copyText(gcmOutput, 'Output AES-GCM disalin!')">Copy Output</button>
      </div>

      <div class="split-editor">
        <div class="editor-pane">
          <div class="pane-header"><span>Input (Plaintext untuk Encrypt / Ciphertext {{ cryptoOutFmt.toUpperCase() }} untuk Decrypt)</span></div>
          <textarea v-model="gcmInput" class="code-textarea compact" spellcheck="false" placeholder="Masukkan plaintext atau ciphertext..."></textarea>
        </div>
        <div class="editor-pane">
          <div class="pane-header"><span>Output ({{ cryptoOutFmt.toUpperCase() }} / Plaintext)</span><span class="pane-meta">{{ gcmOutput.length }} chars</span></div>
          <textarea v-model="gcmOutput" class="code-textarea compact" spellcheck="false" readonly></textarea>
        </div>
      </div>
    </template>

    <!-- === SHA-256 / HMAC-SHA256 === -->
    <template v-else-if="cryptoTab === 'sha256'">
      <div class="info-grid" style="margin-bottom:1rem">
        <div class="info-card" style="grid-column: 1 / -1">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.5rem">
            <span class="info-label">Secret Key (Opsional — isi untuk HMAC-SHA256, kosongkan untuk SHA-256 biasa)</span>
            <select v-model="hmacKeyFmt" class="tool-select" style="padding:0.25rem 0.5rem;font-size:0.78rem">
              <option value="utf8">UTF-8</option>
              <option value="hex">Hex</option>
              <option value="base64">Base64</option>
            </select>
          </div>
          <input v-model="hmacKey" class="tool-input mono" style="width:100%" placeholder="Kosongkan untuk SHA-256, atau isi secret key untuk HMAC-SHA256..." />
        </div>
        <div class="info-card">
          <span class="info-label">Verifikasi Digest (Opsional)</span>
          <input v-model="hmacVerifyExpected" class="tool-input mono" style="width:100%" placeholder="Paste digest pembanding..." />
        </div>
      </div>

      <div class="tool-toolbar" style="padding-top:0">
        <button type="button" class="tool-btn tool-btn-primary" @click="runSha256OrHmac">
          {{ hmacKey ? 'Hitung HMAC-SHA256' : 'Hitung SHA-256' }}
        </button>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!shaOut" @click="copyText(shaOut, 'Digest disalin!')">Copy Digest</button>
      </div>

      <div v-if="hmacVerifyStatus !== null" class="tool-alert" :class="hmacVerifyStatus ? 'tool-alert-success' : 'tool-alert-error'">
        {{ hmacVerifyStatus ? 'VALID! Digest cocok.' : 'TIDAK COCOK! Digest berbeda.' }}
      </div>

      <div class="split-editor">
        <div class="editor-pane">
          <div class="pane-header"><span>Input Message</span></div>
          <textarea v-model="shaInput" class="code-textarea compact" spellcheck="false" placeholder="Masukkan pesan / payload..."></textarea>
        </div>
        <div class="editor-pane">
          <div class="pane-header"><span>{{ hmacKey ? 'HMAC-SHA256' : 'SHA-256' }} ({{ cryptoOutFmt.toUpperCase() }})</span></div>
          <textarea :value="shaOut" class="code-textarea compact" readonly></textarea>
        </div>
      </div>
    </template>

    <!-- === Diffie-Hellman (ECDH P-256 / P-384) === -->
    <template v-else>
      <div class="tool-toolbar" style="padding-top:0">
        <div class="toolbar-group">
          <label class="toolbar-label">Curve:
            <select v-model="dhCurve" class="tool-select">
              <option value="P-256">ECDH P-256 (secp256r1)</option>
              <option value="P-384">ECDH P-384 (secp384r1)</option>
            </select>
          </label>
          <button type="button" class="tool-btn tool-btn-primary" @click="genDhPair('a')">Generate Keypair A</button>
          <button type="button" class="tool-btn" @click="genDhPair('b')">Generate Keypair B (Simulasi Peer)</button>
          <button type="button" class="tool-btn tool-btn-emerald" @click="deriveDhShared">Derive Shared Secret</button>
        </div>
      </div>

      <div class="split-editor" style="margin-bottom:1rem">
        <div class="editor-pane">
          <div class="pane-header">
            <span>Party A — Private Key (PKCS8 {{ cryptoOutFmt.toUpperCase() }})</span>
            <button type="button" class="mini-link-btn" :disabled="!dh.privA" @click="copyText(dh.privA)">Copy</button>
          </div>
          <textarea v-model="dh.privA" class="code-textarea compact" style="min-height:110px" spellcheck="false" placeholder="Klik Generate Keypair A atau paste PKCS8 Private Key..."></textarea>
          <div class="pane-header" style="border-top:1px solid var(--border-subtle)">
            <span>Party A — Public Key (SPKI {{ cryptoOutFmt.toUpperCase() }})</span>
            <button type="button" class="mini-link-btn" :disabled="!dh.pubA" @click="copyText(dh.pubA)">Copy</button>
          </div>
          <textarea v-model="dh.pubA" class="code-textarea compact" style="min-height:100px" spellcheck="false" placeholder="Public key untuk dibagikan ke peer..."></textarea>
        </div>

        <div class="editor-pane">
          <div class="pane-header">
            <span>Peer (Party B) — Public Key (SPKI {{ cryptoOutFmt.toUpperCase() }})</span>
            <button type="button" class="mini-link-btn" :disabled="!dh.pubB" @click="copyText(dh.pubB)">Copy</button>
          </div>
          <textarea v-model="dh.pubB" class="code-textarea compact" style="min-height:110px" spellcheck="false" placeholder="Paste Public Key dari lawan bicara (atau klik Generate Keypair B)..."></textarea>
          <div class="pane-header" style="border-top:1px solid var(--border-subtle)">
            <span>Shared Secret &amp; SHA-256 Derived Key ({{ cryptoOutFmt.toUpperCase() }})</span>
            <button type="button" class="mini-link-btn" :disabled="!dh.sharedSha" @click="useDhKeyInGcm">Pakai ke AES-GCM →</button>
          </div>
          <div style="padding:0.85rem;display:flex;flex-direction:column;gap:0.65rem">
            <div class="info-card">
              <div style="display:flex;justify-content:space-between"><span class="info-label">Raw DH Shared Secret</span><button type="button" class="mini-link-btn" :disabled="!dh.sharedRaw" @click="copyText(dh.sharedRaw)">Copy</button></div>
              <code class="info-value">{{ dh.sharedRaw || '—' }}</code>
            </div>
            <div class="info-card">
              <div style="display:flex;justify-content:space-between"><span class="info-label">SHA-256(Shared Secret) — Siap untuk AES-256-GCM</span><button type="button" class="mini-link-btn" :disabled="!dh.sharedSha" @click="copyText(dh.sharedSha)">Copy</button></div>
              <code class="info-value" style="color:var(--accent-emerald)">{{ dh.sharedSha || '—' }}</code>
            </div>
          </div>
        </div>
      </div>
    </template>
  </section>

  <!-- 0b. DH Encrypt & Decrypt (Diffie-Hellman) -->
  <ToolDiffieHellman v-else-if="activeTool === 'dh-encrypt'" />
  <ToolDecryptCusparam v-else-if="activeTool === 'decrypt-cusparam'" />
  <ToolDecryptHex v-else-if="activeTool === 'decrypt-hex'" />
  <ToolDecryptSignature v-else-if="activeTool === 'decrypt-signature'" />
  <ToolEncDecAuth v-else-if="activeTool === 'enc-dec-auth'" />
  <ToolSignatureTime v-else-if="activeTool === 'signature-time'" />
  <ToolEncryptNik v-else-if="activeTool === 'encrypt-nik'" />
  <ToolGcmEncDec v-else-if="activeTool === 'gcm-enc-dec'" />
  <ToolOrbitCrack v-else-if="activeTool === 'orbit-md5-crack'" />
  <ToolFcmToken v-else-if="activeTool === 'fcm-token'" />
  <ToolSanctumToken v-else-if="activeTool === 'sanctum-token'" />

  <!-- 1. Password Strength Checker (zxcvbn) -->
  <section v-else-if="activeTool === 'pass-strength'" class="tool-panel">
    <div class="tool-toolbar">
      <input v-model="pwInput" :type="pwShow ? 'text' : 'password'" class="tool-input mono" style="flex:1;min-width:240px" placeholder="Ketik password untuk dicek kekuatannya secara 100% lokal (zxcvbn)..." />
      <label class="checkbox-label"><input v-model="pwShow" type="checkbox" /> Tampilkan</label>
      <button type="button" class="tool-btn" @click="pwInput = ''">Clear</button>
    </div>
    <template v-if="pwAnalysis">
      <div class="score-bar-wrap">
        <div class="score-bar-fill" :style="{ width: `${(pwAnalysis.score + 1) * 20}%`, background: scoreColor(pwAnalysis.score) }"></div>
      </div>
      <div class="info-grid" style="margin-top:1rem">
        <div class="info-card"><span class="info-label">Skor (0–4)</span><span class="info-value" :style="{ color: scoreColor(pwAnalysis.score) }">{{ pwAnalysis.score }} / 4 — {{ SCORE_LABELS[pwAnalysis.score] }}</span></div>
        <div class="info-card"><span class="info-label">Estimasi Crack (Offline Slow)</span><span class="info-value">{{ pwAnalysis.crack_times_display.offline_slow_hashing_1e4_per_second }}</span></div>
        <div class="info-card"><span class="info-label">Estimasi Crack (Online 10/s)</span><span class="info-value">{{ pwAnalysis.crack_times_display.online_no_throttling_10_per_second }}</span></div>
        <div class="info-card"><span class="info-label">Guesses Log10</span><span class="info-value">{{ pwAnalysis.guesses_log10.toFixed(2) }}</span></div>
      </div>
      <div v-if="pwAnalysis.feedback.warning || pwAnalysis.feedback.suggestions.length" class="tool-alert tool-alert-warn" style="margin-top:1rem">
        <div v-if="pwAnalysis.feedback.warning"><strong>Peringatan:</strong> {{ pwAnalysis.feedback.warning }}</div>
        <ul v-if="pwAnalysis.feedback.suggestions.length" style="margin-top:0.35rem;padding-left:1.1rem;list-style:disc">
          <li v-for="(s, i) in pwAnalysis.feedback.suggestions" :key="i">{{ s }}</li>
        </ul>
      </div>
    </template>
  </section>

  <!-- 2. Hash Compare -->
  <section v-else-if="activeTool === 'hash-compare'" class="tool-panel">
    <div class="split-editor" style="margin-bottom:1rem">
      <div class="editor-pane">
        <div class="pane-header"><span>Hash / Checksum A</span></div>
        <textarea v-model="hcA" class="code-textarea compact" style="min-height:110px" spellcheck="false" placeholder="Paste hash pertama..."></textarea>
      </div>
      <div class="editor-pane">
        <div class="pane-header"><span>Hash / Checksum B</span></div>
        <textarea v-model="hcB" class="code-textarea compact" style="min-height:110px" spellcheck="false" placeholder="Paste hash pembanding..."></textarea>
      </div>
    </div>
    <div v-if="hcA.trim() && hcB.trim()" class="tool-alert" :class="hcMatch ? 'tool-alert-success' : 'tool-alert-error'">
      <strong>{{ hcMatch ? 'COCOK (IDENTIK)!' : 'TIDAK COCOK!' }}</strong>
      — Panjang A: {{ hcA.trim().length }} karakter, Panjang B: {{ hcB.trim().length }} karakter (case-insensitive trimmed).
    </div>
  </section>

  <!-- 3. Basic Auth Header Generator -->
  <section v-else-if="activeTool === 'basic-auth'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group" style="flex:1">
        <input v-model="baUser" class="tool-input" placeholder="Username" />
        <input v-model="baPass" type="password" class="tool-input" placeholder="Password" />
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!baHeader" @click="copyText(baHeader, 'Header Authorization disalin!')">Copy Header</button>
      </div>
      <button type="button" class="tool-btn" @click="baUser = ''; baPass = ''; baRaw = ''">Clear</button>
    </div>
    <div class="info-card" style="margin-bottom:1rem">
      <span class="info-label">Generated Authorization Header</span>
      <code class="info-value" style="color:var(--accent-cyan)">{{ baHeader || '—' }}</code>
    </div>
    <div class="editor-pane">
      <div class="pane-header"><span>Decode Basic Auth Header</span></div>
      <div style="padding:1rem;display:flex;flex-direction:column;gap:0.75rem">
        <input v-model="baRaw" class="tool-input mono" placeholder="Paste: Authorization: Basic dXNlcjpwYXNz atau base64-nya..." />
        <div v-if="baDecoded" class="info-card">
          <span class="info-label">Hasil Decode</span>
          <code class="info-value">{{ baDecoded }}</code>
        </div>
      </div>
    </div>
  </section>

  <!-- 4. Config Diff & Secret Leak Scanner -->
  <section v-else-if="activeTool === 'secret-scan'" class="tool-panel">
    <div class="tool-toolbar">
      <span class="pane-meta">Mendeteksi AWS Key (AKIA), GitHub Token (ghp_/github_pat_), OpenAI/Stripe (sk-), Google API (AIza), Private Key, JWT, &amp; DB URL dengan password.</span>
      <button type="button" class="tool-btn" @click="secTextA = ''; secTextB = ''">Clear</button>
    </div>
    <div class="split-editor" style="margin-bottom:1rem">
      <div class="editor-pane"><div class="pane-header"><span>File / Config A</span></div><textarea v-model="secTextA" class="code-textarea compact" spellcheck="false" placeholder="Paste isi .env, config, atau diff di sini..."></textarea></div>
      <div class="editor-pane"><div class="pane-header"><span>File / Config B (Opsional)</span></div><textarea v-model="secTextB" class="code-textarea compact" spellcheck="false" placeholder="Paste file kedua untuk sekalian di-scan..."></textarea></div>
    </div>
    <div v-if="secretFindings.length" class="tool-alert tool-alert-error">
      <strong>Ditemukan {{ secretFindings.length }} potensi kebocoran secret!</strong>
    </div>
    <div v-else-if="secTextA || secTextB" class="tool-alert tool-alert-success">
      Tidak ditemukan pola secret umum pada teks di atas.
    </div>
    <div v-if="secretFindings.length" class="tool-table-wrap">
      <table class="tool-table">
        <thead><tr><th>Sumber</th><th>Baris</th><th>Tipe Secret</th><th>Cuplikan (Masked)</th></tr></thead>
        <tbody>
          <tr v-for="(f, i) in secretFindings" :key="i">
            <td>{{ f.file }}</td>
            <td class="mono">{{ f.line }}</td>
            <td><strong style="color:#f87171">{{ f.type }}</strong></td>
            <td class="mono">{{ f.masked }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>

  <!-- 5. URL Sanitizer -->
  <section v-else-if="activeTool === 'url-sanitizer'" class="tool-panel">
    <div class="tool-toolbar">
      <input v-model="sanUrl" class="tool-input mono" style="flex:1;min-width:260px" placeholder="Paste URL kotor dengan utm_source, fbclid, gclid, dll..." />
      <button type="button" class="tool-btn tool-btn-emerald" :disabled="!sanResult.clean" @click="copyText(sanResult.clean, 'URL bersih disalin!')">Copy URL Bersih</button>
    </div>
    <div v-if="sanResult.error" class="tool-alert tool-alert-error">{{ sanResult.error }}</div>
    <div v-if="sanResult.danger" class="tool-alert tool-alert-error"><strong>Peringatan Keamanan:</strong> {{ sanResult.danger }}</div>
    <template v-if="sanResult.clean">
      <div class="info-card" style="margin-bottom:0.85rem">
        <span class="info-label">URL Bersih</span>
        <code class="info-value" style="color:var(--accent-emerald)">{{ sanResult.clean }}</code>
      </div>
      <div class="info-card">
        <span class="info-label">Parameter Tracking yang Dihapus ({{ sanResult.removed.length }})</span>
        <span class="info-sub">{{ sanResult.removed.length ? sanResult.removed.join(', ') : 'Tidak ada parameter tracker terdeteksi.' }}</span>
      </div>
    </template>
  </section>
</template>

<script setup>
import { ref, reactive, computed } from 'vue';
import zxcvbn from 'zxcvbn';
import { useToolCopy } from './useToolCopy';
import ToolDiffieHellman from './ToolDiffieHellman.vue';
import ToolDecryptCusparam from './ToolDecryptCusparam.vue';
import ToolDecryptHex from './ToolDecryptHex.vue';
import ToolDecryptSignature from './ToolDecryptSignature.vue';
import ToolEncDecAuth from './ToolEncDecAuth.vue';
import ToolSignatureTime from './ToolSignatureTime.vue';
import ToolEncryptNik from './ToolEncryptNik.vue';
import ToolGcmEncDec from './ToolGcmEncDec.vue';
import ToolOrbitCrack from './ToolOrbitCrack.vue';
import ToolFcmToken from './ToolFcmToken.vue';
import ToolSanctumToken from './ToolSanctumToken.vue';

defineProps({ activeTool: { type: String, required: true } });
const { copyText, toastStore } = useToolCopy();

/* ---- 0. Crypto Suite (AES-GCM, SHA-256/HMAC, ECDH Diffie-Hellman) ---- */
const cryptoTab = ref('gcm');
const cryptoOutFmt = ref('base64');
const cryptoErr = ref('');

const bytesToHex = (bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
const hexToBytes = (hex) => {
  const c = hex.replace(/^0x/i, '').replace(/\s+/g, '');
  if (c.length % 2 !== 0 || !/^[0-9a-fA-F]*$/.test(c)) throw new Error('Format Hex tidak valid.');
  const out = new Uint8Array(c.length / 2);
  for (let i = 0; i < c.length; i += 2) out[i / 2] = parseInt(c.slice(i, i + 2), 16);
  return out;
};
const bytesToB64 = (bytes) => {
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin);
};
const b64ToBytes = (b64) => {
  const bin = atob(b64.replace(/\s+/g, ''));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
};
const encodeOut = (bytes, fmt = cryptoOutFmt.value) => (fmt === 'hex' ? bytesToHex(bytes) : bytesToB64(bytes));
const decodeIn = (str, fmt) => {
  if (fmt === 'hex') return hexToBytes(str);
  if (fmt === 'base64') return b64ToBytes(str);
  return new TextEncoder().encode(str);
};

/* AES-GCM */
const gcmKey = ref('');
const gcmKeyFmt = ref('utf8-sha256');
const gcmIv = ref('');
const gcmIvFmt = ref('hex');
const gcmAad = ref('');
const gcmInput = ref('');
const gcmOutput = ref('');

const genRandomGcmKey = () => {
  const rnd = crypto.getRandomValues(new Uint8Array(32));
  if (gcmKeyFmt.value === 'hex') gcmKey.value = bytesToHex(rnd);
  else if (gcmKeyFmt.value === 'base64') gcmKey.value = bytesToB64(rnd);
  else { gcmKeyFmt.value = 'hex'; gcmKey.value = bytesToHex(rnd); }
};
const genRandomGcmIv = () => {
  const rnd = crypto.getRandomValues(new Uint8Array(12));
  gcmIv.value = gcmIvFmt.value === 'base64' ? bytesToB64(rnd) : bytesToHex(rnd);
  if (gcmIvFmt.value === 'utf8') gcmIvFmt.value = 'hex';
};

const importGcmKey = async (usage) => {
  if (!gcmKey.value) throw new Error('Secret Key wajib diisi.');
  let rawBytes;
  if (gcmKeyFmt.value === 'utf8-sha256') {
    rawBytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(gcmKey.value)));
  } else {
    rawBytes = decodeIn(gcmKey.value, gcmKeyFmt.value);
    if (![16, 24, 32].includes(rawBytes.length)) {
      throw new Error(`Panjang key AES-GCM harus 16, 24, atau 32 bytes (saat ini ${rawBytes.length} bytes).`);
    }
  }
  return crypto.subtle.importKey('raw', rawBytes, { name: 'AES-GCM' }, false, [usage]);
};

const buildGcmParams = () => {
  if (!gcmIv.value) throw new Error('IV / Nonce wajib diisi (disarankan 12 bytes).');
  const iv = decodeIn(gcmIv.value, gcmIvFmt.value);
  const params = { name: 'AES-GCM', iv };
  if (gcmAad.value) params.additionalData = new TextEncoder().encode(gcmAad.value);
  return params;
};

const runGcmEncrypt = async () => {
  cryptoErr.value = '';
  try {
    const key = await importGcmKey('encrypt');
    const cipherBuf = await crypto.subtle.encrypt(buildGcmParams(), key, new TextEncoder().encode(gcmInput.value));
    gcmOutput.value = encodeOut(new Uint8Array(cipherBuf));
  } catch (e) { cryptoErr.value = `Encrypt gagal: ${e.message}`; }
};

const runGcmDecrypt = async () => {
  cryptoErr.value = '';
  try {
    const key = await importGcmKey('decrypt');
    const cipherBytes = decodeIn(gcmInput.value.trim(), cryptoOutFmt.value);
    const plainBuf = await crypto.subtle.decrypt(buildGcmParams(), key, cipherBytes);
    gcmOutput.value = new TextDecoder().decode(plainBuf);
  } catch (e) { cryptoErr.value = `Decrypt gagal (pastikan Key, IV, AAD, dan format ${cryptoOutFmt.value.toUpperCase()} cocok): ${e.message}`; }
};

/* SHA-256 / HMAC-SHA256 */
const hmacKey = ref('');
const hmacKeyFmt = ref('utf8');
const hmacVerifyExpected = ref('');
const shaInput = ref('');
const shaOut = ref('');
const hmacVerifyStatus = ref(null);

const runSha256OrHmac = async () => {
  cryptoErr.value = '';
  hmacVerifyStatus.value = null;
  try {
    const msgBytes = new TextEncoder().encode(shaInput.value);
    let digestBytes;
    if (hmacKey.value) {
      const keyBytes = decodeIn(hmacKey.value, hmacKeyFmt.value);
      const key = await crypto.subtle.importKey('raw', keyBytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
      digestBytes = new Uint8Array(await crypto.subtle.sign('HMAC', key, msgBytes));
    } else {
      digestBytes = new Uint8Array(await crypto.subtle.digest('SHA-256', msgBytes));
    }
    shaOut.value = encodeOut(digestBytes);
    if (hmacVerifyExpected.value.trim()) {
      hmacVerifyStatus.value = shaOut.value.toLowerCase() === hmacVerifyExpected.value.trim().toLowerCase();
    }
  } catch (e) { cryptoErr.value = `Hash/HMAC error: ${e.message}`; }
};

/* Diffie-Hellman (ECDH) */
const dhCurve = ref('P-256');
const dh = reactive({ privA: '', pubA: '', pubB: '', sharedRaw: '', sharedSha: '' });

const genDhPair = async (party) => {
  cryptoErr.value = '';
  try {
    const kp = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: dhCurve.value }, true, ['deriveBits']);
    const privBytes = new Uint8Array(await crypto.subtle.exportKey('pkcs8', kp.privateKey));
    const pubBytes = new Uint8Array(await crypto.subtle.exportKey('spki', kp.publicKey));
    if (party === 'a') {
      dh.privA = encodeOut(privBytes);
      dh.pubA = encodeOut(pubBytes);
    } else {
      dh.pubB = encodeOut(pubBytes);
    }
    toastStore.showToast(`Keypair ${party.toUpperCase()} (${dhCurve.value}) dibuat!`);
  } catch (e) { cryptoErr.value = `Generate DH key gagal: ${e.message}`; }
};

const deriveDhShared = async () => {
  cryptoErr.value = '';
  try {
    if (!dh.privA.trim() || !dh.pubB.trim()) throw new Error('Butuh Private Key A dan Public Key Peer B.');
    const privKey = await crypto.subtle.importKey('pkcs8', decodeIn(dh.privA.trim(), cryptoOutFmt.value), { name: 'ECDH', namedCurve: dhCurve.value }, false, ['deriveBits']);
    const pubKey = await crypto.subtle.importKey('spki', decodeIn(dh.pubB.trim(), cryptoOutFmt.value), { name: 'ECDH', namedCurve: dhCurve.value }, false, []);
    const bits = dhCurve.value === 'P-384' ? 384 : 256;
    const rawShared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: pubKey }, privKey, bits));
    const shaShared = new Uint8Array(await crypto.subtle.digest('SHA-256', rawShared));
    dh.sharedRaw = encodeOut(rawShared);
    dh.sharedSha = encodeOut(shaShared);
  } catch (e) { cryptoErr.value = `Derive Shared Secret gagal: ${e.message}`; }
};

const useDhKeyInGcm = () => {
  if (!dh.sharedSha) return;
  gcmKeyFmt.value = cryptoOutFmt.value;
  gcmKey.value = dh.sharedSha;
  if (!gcmIv.value) genRandomGcmIv();
  cryptoTab.value = 'gcm';
  toastStore.showToast('Shared Secret DH dimasukkan sebagai Secret Key AES-GCM!');
};

const clearCrypto = () => {
  cryptoErr.value = '';
  gcmKey.value = ''; gcmIv.value = ''; gcmAad.value = ''; gcmInput.value = ''; gcmOutput.value = '';
  hmacKey.value = ''; hmacVerifyExpected.value = ''; shaInput.value = ''; shaOut.value = ''; hmacVerifyStatus.value = null;
  dh.privA = ''; dh.pubA = ''; dh.pubB = ''; dh.sharedRaw = ''; dh.sharedSha = '';
};

/* ---- 1. zxcvbn ---- */
const pwInput = ref('');
const pwShow = ref(false);
const SCORE_LABELS = ['Sangat Lemah', 'Lemah', 'Cukup', 'Kuat', 'Sangat Kuat'];
const scoreColor = (s) => ['#ef4444', '#f97316', '#f59e0b', '#10b981', '#38bdf8'][s] || '#94a3b8';
const pwAnalysis = computed(() => (pwInput.value ? zxcvbn(pwInput.value) : null));

/* ---- 2. Hash Compare ---- */
const hcA = ref('');
const hcB = ref('');
const hcMatch = computed(() => {
  const a = hcA.value.trim().toLowerCase();
  const b = hcB.value.trim().toLowerCase();
  if (!a || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
});

/* ---- 3. Basic Auth ---- */
const baUser = ref('');
const baPass = ref('');
const baRaw = ref('');
const baHeader = computed(() => {
  if (!baUser.value && !baPass.value) return '';
  const bytes = new TextEncoder().encode(`${baUser.value}:${baPass.value}`);
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return `Authorization: Basic ${btoa(bin)}`;
});
const baDecoded = computed(() => {
  const v = baRaw.value.trim().replace(/^Authorization:\s*/i, '').replace(/^Basic\s+/i, '');
  if (!v) return '';
  try {
    const bin = atob(v);
    return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  } catch { return 'Base64 tidak valid.'; }
});

/* ---- 4. Secret Leak Scanner ---- */
const secTextA = ref('');
const secTextB = ref('');
const SECRET_RULES = [
  { type: 'AWS Access Key ID', re: /\b(AKIA|ASIA)[0-9A-Z]{16}\b/g },
  { type: 'GitHub Personal Token', re: /\b(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{36}\b/g },
  { type: 'GitHub Fine-Grained PAT', re: /\bgithub_pat_[A-Za-z0-9_]{22,}\b/g },
  { type: 'OpenAI / Stripe Secret Key', re: /\b(sk|rk)_(live|test|proj)?-?[A-Za-z0-9_-]{20,}\b/g },
  { type: 'Google API Key', re: /\bAIza[0-9A-Za-z_-]{35}\b/g },
  { type: 'Slack Token', re: /\bxox[baprs]-[0-9A-Za-z-]{10,}\b/g },
  { type: 'Private Key Header', re: /-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/g },
  { type: 'JWT Token', re: /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g },
  { type: 'Database URL with Password', re: /\b(postgres|mysql|mongodb(\+srv)?|redis):\/\/[^:\s]+:[^@\s]+@[^\s]+/gi },
];

const scanText = (txt, fileLabel) => {
  const findings = [];
  txt.split(/\r?\n/).forEach((line, idx) => {
    SECRET_RULES.forEach((rule) => {
      rule.re.lastIndex = 0;
      let m;
      while ((m = rule.re.exec(line)) !== null) {
        const raw = m[0];
        const masked = raw.length > 10 ? `${raw.slice(0, 6)}••••••${raw.slice(-4)}` : '••••••';
        findings.push({ file: fileLabel, line: idx + 1, type: rule.type, masked });
      }
    });
  });
  return findings;
};
const secretFindings = computed(() => [...scanText(secTextA.value, 'Config A'), ...scanText(secTextB.value, 'Config B')]);

/* ---- 5. URL Sanitizer ---- */
const sanUrl = ref('');
const TRACKERS = new Set(['fbclid', 'gclid', 'dclid', 'msclkid', 'mc_cid', 'mc_eid', 'igshid', 'si', 'ref', 'ref_src']);
const sanResult = computed(() => {
  const raw = sanUrl.value.trim();
  if (!raw) return {};
  try {
    const u = new URL(raw);
    const danger = !['http:', 'https:'].includes(u.protocol) ? `Protokol berbahaya terdeteksi: ${u.protocol}` : '';
    const removed = [];
    for (const k of [...u.searchParams.keys()]) {
      if (k.toLowerCase().startsWith('utm_') || TRACKERS.has(k.toLowerCase())) {
        removed.push(k);
        u.searchParams.delete(k);
      }
    }
    return { clean: u.toString(), removed, danger };
  } catch { return { error: 'URL tidak valid.' }; }
});
</script>

<style scoped>
.score-bar-wrap {
  height: 10px;
  border-radius: 999px;
  background: var(--bg-surface-elevated);
  overflow: hidden;
}
.score-bar-fill {
  height: 100%;
  transition: width 0.25s ease, background 0.25s ease;
}
</style>
