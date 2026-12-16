<template>
  <!-- 1. JWT Inspector, Verifier & Signer -->
  <section v-if="activeTool === 'jwt-tools'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <div class="segmented-control">
          <button type="button" class="seg-btn" :class="{ active: jwtMode === 'inspect' }" @click="jwtMode = 'inspect'">Inspect &amp; Verify</button>
          <button type="button" class="seg-btn" :class="{ active: jwtMode === 'sign' }" @click="jwtMode = 'sign'">Sign / Create JWT</button>
        </div>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" @click="jwtToken = ''; jwtSecret = ''; jwtVerifyMsg = null">Clear</button>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!jwtToken" @click="copyText(jwtToken, 'JWT disalin!')">Copy Token</button>
      </div>
    </div>

    <template v-if="jwtMode === 'inspect'">
      <div class="editor-pane" style="margin-bottom:1rem">
        <div class="pane-header"><span>Paste JWT Token</span><span class="pane-meta">100% lokal, tidak dikirim ke server</span></div>
        <textarea v-model="jwtToken" class="code-textarea compact" style="min-height:110px" spellcheck="false" placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."></textarea>
      </div>

      <div v-if="jwtDecoded.error" class="tool-alert tool-alert-error">{{ jwtDecoded.error }}</div>

      <template v-if="jwtDecoded.header">
        <div class="info-grid" style="margin-bottom:1rem">
          <div class="info-card"><span class="info-label">Algoritma</span><span class="info-value">{{ jwtDecoded.header.alg || '—' }}</span></div>
          <div class="info-card"><span class="info-label">Issued At (iat)</span><span class="info-value">{{ jwtDecoded.iatText || '—' }}</span></div>
          <div class="info-card"><span class="info-label">Expires At (exp)</span><span class="info-value">{{ jwtDecoded.expText || 'Tidak ada exp' }}</span></div>
          <div class="info-card">
            <span class="info-label">Status Expiry</span>
            <span class="info-value" :style="{ color: jwtDecoded.expired ? '#f87171' : '#10b981' }">{{ jwtDecoded.countdown }}</span>
          </div>
        </div>

        <div class="split-editor" style="margin-bottom:1rem">
          <div class="editor-pane">
            <div class="pane-header"><span>Header (JSON)</span><button type="button" class="mini-link-btn" @click="copyText(jwtDecoded.headerJson)">Copy</button></div>
            <JsonCodeView :value="jwtDecoded.headerJson" compact highlight="always" />
          </div>
          <div class="editor-pane">
            <div class="pane-header"><span>Payload (JSON)</span><button type="button" class="mini-link-btn" @click="copyText(jwtDecoded.payloadJson)">Copy</button></div>
            <JsonCodeView :value="jwtDecoded.payloadJson" compact highlight="always" />
          </div>
        </div>

        <div class="tool-toolbar" style="border-top:1px solid var(--border-subtle);padding-top:1rem;border-bottom:none;margin-bottom:0">
          <div class="toolbar-group" style="flex:1">
            <input v-model="jwtSecret" type="password" class="tool-input mono" style="flex:1;min-width:240px" placeholder="Tempel HMAC Secret untuk verifikasi signature lokal (HS256/384/512)..." />
            <button type="button" class="tool-btn tool-btn-primary" @click="verifyJwt">Verifikasi Signature</button>
          </div>
        </div>
        <div v-if="jwtVerifyMsg" class="tool-alert" :class="jwtVerifyMsg.ok ? 'tool-alert-success' : 'tool-alert-error'">{{ jwtVerifyMsg.text }}</div>
      </template>
    </template>

    <template v-else>
      <div class="tool-toolbar">
        <div class="toolbar-group" style="flex:1">
          <select v-model="jwtSignAlg" class="tool-select">
            <option value="HS256">HS256</option>
            <option value="HS384">HS384</option>
            <option value="HS512">HS512</option>
          </select>
          <input v-model="jwtSignSecret" type="password" class="tool-input mono" style="flex:1;min-width:220px" placeholder="Secret key untuk signing lokal..." />
          <button type="button" class="tool-btn tool-btn-primary" @click="signJwt">Sign JWT</button>
        </div>
      </div>
      <div class="split-editor">
        <div class="editor-pane">
          <div class="pane-header"><span>Payload JSON</span></div>
          <JsonCodeEditor v-model="jwtSignPayload" compact highlight="always" placeholder='{"sub":"12345","role":"admin"}' />
        </div>
        <div class="editor-pane">
          <div class="pane-header"><span>Signed JWT Output</span><button type="button" class="mini-link-btn" :disabled="!jwtSignedOut" @click="copyText(jwtSignedOut, 'JWT disalin!')">Copy</button></div>
          <textarea :value="jwtSignedOut" class="code-textarea compact" readonly></textarea>
        </div>
      </div>
    </template>
  </section>

  <!-- 2. HTTP Header Parser -->
  <section v-else-if="activeTool === 'http-header'" class="tool-panel">
    <div class="tool-toolbar">
      <span class="pane-meta">Paste raw HTTP response / request headers untuk analisis instan</span>
      <button type="button" class="tool-btn" @click="rawHeaders = ''">Clear</button>
    </div>
    <div class="split-editor">
      <div class="editor-pane">
        <div class="pane-header"><span>Raw HTTP Headers</span></div>
        <textarea v-model="rawHeaders" class="code-textarea" spellcheck="false" placeholder="HTTP/1.1 200 OK&#10;Content-Type: application/json; charset=utf-8&#10;Cache-Control: no-store"></textarea>
      </div>
      <div class="editor-pane">
        <div class="pane-header"><span>Parsed Headers ({{ parsedHeaders.length }})</span><button type="button" class="mini-link-btn" :disabled="!parsedHeaders.length" @click="copyText(JSON.stringify(Object.fromEntries(parsedHeaders.map(h => [h.name, h.value])), null, 2))">Copy JSON</button></div>
        <div class="tool-table-wrap" style="border:none;max-height:520px;overflow:auto">
          <table class="tool-table">
            <thead><tr><th>Header</th><th>Value</th></tr></thead>
            <tbody>
              <tr v-for="(h, i) in parsedHeaders" :key="i">
                <td class="mono" style="color:var(--accent-cyan);white-space:nowrap">{{ h.name }}</td>
                <td class="mono" style="word-break:break-all">{{ h.value }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </section>

  <!-- 3. User-Agent Parser -->
  <section v-else-if="activeTool === 'ua-parser'" class="tool-panel">
    <div class="tool-toolbar">
      <button type="button" class="tool-btn tool-btn-primary" @click="useCurrentUa">Gunakan UA Browser Ini</button>
      <button type="button" class="tool-btn" @click="uaInput = ''">Clear</button>
    </div>
    <textarea v-model="uaInput" class="code-textarea compact" style="min-height:95px;margin-bottom:1rem;border:1px solid var(--border-subtle);border-radius:var(--radius-sm)" placeholder="Paste User-Agent string di sini..."></textarea>
    <div class="info-grid">
      <div class="info-card"><span class="info-label">Browser</span><span class="info-value">{{ uaInfo.browser }}</span></div>
      <div class="info-card"><span class="info-label">Engine</span><span class="info-value">{{ uaInfo.engine }}</span></div>
      <div class="info-card"><span class="info-label">Sistem Operasi</span><span class="info-value">{{ uaInfo.os }}</span></div>
      <div class="info-card"><span class="info-label">Tipe Perangkat</span><span class="info-value">{{ uaInfo.device }}</span></div>
    </div>
  </section>

  <!-- 4. URL Parser -->
  <section v-else-if="activeTool === 'url-parser'" class="tool-panel">
    <div class="tool-toolbar">
      <input v-model="urlInput" class="tool-input mono" style="flex:1;min-width:260px" placeholder="https://contoh.id:8443/api/v1/search?q=vue&page=2#top" />
      <button type="button" class="tool-btn" @click="urlInput = ''">Clear</button>
    </div>
    <div v-if="urlParsed.error" class="tool-alert tool-alert-error">{{ urlParsed.error }}</div>
    <template v-else-if="urlParsed.ok">
      <div class="info-grid" style="margin-bottom:1rem">
        <div class="info-card"><span class="info-label">Protocol</span><span class="info-value">{{ urlParsed.protocol }}</span></div>
        <div class="info-card"><span class="info-label">Host / Punycode</span><span class="info-value">{{ urlParsed.hostname }}</span></div>
        <div class="info-card"><span class="info-label">Port</span><span class="info-value">{{ urlParsed.port || '(default)' }}</span></div>
        <div class="info-card"><span class="info-label">Pathname</span><span class="info-value">{{ urlParsed.pathname }}</span></div>
        <div class="info-card"><span class="info-label">Hash</span><span class="info-value">{{ urlParsed.hash || '—' }}</span></div>
        <div class="info-card"><span class="info-label">Origin</span><span class="info-value">{{ urlParsed.origin }}</span></div>
      </div>
      <div class="tool-table-wrap">
        <table class="tool-table">
          <thead><tr><th>Query Key</th><th>Value</th><th>Aksi</th></tr></thead>
          <tbody>
            <tr v-for="(p, i) in urlParsed.params" :key="i">
              <td class="mono" style="color:var(--accent-cyan)">{{ p[0] }}</td>
              <td class="mono">{{ p[1] }}</td>
              <td><button type="button" class="mini-link-btn" @click="copyText(p[1])">Copy</button></td>
            </tr>
            <tr v-if="!urlParsed.params.length"><td colspan="3" class="pane-meta">Tidak ada query parameter.</td></tr>
          </tbody>
        </table>
      </div>
    </template>
  </section>

  <!-- 5. Cookie Parser & Serializer -->
  <section v-else-if="activeTool === 'cookie-tool'" class="tool-panel">
    <div class="split-editor">
      <div class="editor-pane">
        <div class="pane-header"><span>Parse Cookie Header</span><button type="button" class="mini-link-btn" @click="cookieInput = ''">Clear</button></div>
        <textarea v-model="cookieInput" class="code-textarea compact" spellcheck="false" placeholder="session_id=abc123; theme=dark; Path=/; HttpOnly; Secure"></textarea>
        <div class="tool-table-wrap" style="border:none;border-top:1px solid var(--border-subtle)">
          <table class="tool-table">
            <thead><tr><th>Key</th><th>Value</th></tr></thead>
            <tbody>
              <tr v-for="(c, i) in parsedCookies" :key="i">
                <td class="mono" style="color:var(--accent-cyan)">{{ c.key }}</td>
                <td class="mono">{{ c.val }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <div class="editor-pane">
        <div class="pane-header"><span>Set-Cookie Builder</span><button type="button" class="mini-link-btn" @click="copyText(builtCookie, 'Set-Cookie disalin!')">Copy</button></div>
        <div style="padding:1rem;display:flex;flex-direction:column;gap:0.65rem">
          <input v-model="ck.name" class="tool-input" placeholder="Nama cookie (misal: token)" />
          <input v-model="ck.value" class="tool-input" placeholder="Nilai cookie" />
          <div style="display:flex;gap:0.5rem;flex-wrap:wrap">
            <input v-model="ck.path" class="tool-input" style="flex:1" placeholder="Path (/)" />
            <input v-model="ck.maxAge" class="tool-input" style="width:130px" placeholder="Max-Age (detik)" />
            <select v-model="ck.sameSite" class="tool-select"><option>Lax</option><option>Strict</option><option>None</option></select>
          </div>
          <div class="toolbar-group">
            <label class="checkbox-label"><input v-model="ck.httpOnly" type="checkbox" /> HttpOnly</label>
            <label class="checkbox-label"><input v-model="ck.secure" type="checkbox" /> Secure</label>
          </div>
          <div class="info-card">
            <span class="info-label">Set-Cookie Header</span>
            <code class="info-value" style="color:var(--accent-emerald)">{{ builtCookie }}</code>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- 6. MIME Type Lookup -->
  <section v-else-if="activeTool === 'mime-lookup'" class="tool-panel">
    <div class="tool-toolbar">
      <input v-model="mimeQuery" class="tool-input" style="flex:1;min-width:240px" placeholder="Cari ekstensi atau MIME (contoh: json, webp, pdf, wasm, mp4)..." />
    </div>
    <div class="tool-table-wrap">
      <table class="tool-table">
        <thead><tr><th>Ekstensi</th><th>MIME / Content-Type</th><th>Keterangan</th><th>Aksi</th></tr></thead>
        <tbody>
          <tr v-for="m in filteredMimes" :key="m.ext">
            <td class="mono"><strong>.{{ m.ext }}</strong></td>
            <td class="mono" style="color:var(--accent-cyan)">{{ m.mime }}</td>
            <td>{{ m.desc }}</td>
            <td><button type="button" class="mini-link-btn" @click="copyText(m.mime, 'MIME disalin!')">Copy</button></td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>

  <!-- 7. IPv4 / CIDR Calculator -->
  <section v-else-if="activeTool === 'ip-cidr'" class="tool-panel">
    <div class="tool-toolbar">
      <input v-model="cidrInput" class="tool-input mono" style="width:260px" placeholder="192.168.1.10/24" />
      <span class="pane-meta">Format: IPv4/prefix (0–32)</span>
    </div>
    <div v-if="cidrInfo.error" class="tool-alert tool-alert-error">{{ cidrInfo.error }}</div>
    <div v-else-if="cidrInfo.ok" class="info-grid">
      <div class="info-card"><span class="info-label">Network Address</span><span class="info-value">{{ cidrInfo.network }}/{{ cidrInfo.prefix }}</span></div>
      <div class="info-card"><span class="info-label">Subnet Mask</span><span class="info-value">{{ cidrInfo.mask }}</span></div>
      <div class="info-card"><span class="info-label">Wildcard Mask</span><span class="info-value">{{ cidrInfo.wildcard }}</span></div>
      <div class="info-card"><span class="info-label">Broadcast Address</span><span class="info-value">{{ cidrInfo.broadcast }}</span></div>
      <div class="info-card"><span class="info-label">Usable Host Range</span><span class="info-value">{{ cidrInfo.firstHost }} – {{ cidrInfo.lastHost }}</span></div>
      <div class="info-card"><span class="info-label">Total / Usable Hosts</span><span class="info-value">{{ cidrInfo.total.toLocaleString('id-ID') }} / {{ cidrInfo.usable.toLocaleString('id-ID') }}</span></div>
    </div>
  </section>

  <!-- 8. Common Port Reference -->
  <section v-else-if="activeTool === 'port-ref'" class="tool-panel">
    <div class="tool-toolbar">
      <input v-model="portQuery" class="tool-input" style="flex:1;min-width:240px" placeholder="Cari port atau layanan (contoh: 443, ssh, postgres, redis, mqtt)..." />
    </div>
    <div class="tool-table-wrap">
      <table class="tool-table">
        <thead><tr><th>Port</th><th>Proto</th><th>Layanan</th><th>Keterangan</th></tr></thead>
        <tbody>
          <tr v-for="p in filteredPorts" :key="`${p.port}-${p.service}`">
            <td class="mono" style="color:var(--accent-cyan)"><strong>{{ p.port }}</strong></td>
            <td class="mono">{{ p.proto }}</td>
            <td><strong>{{ p.service }}</strong></td>
            <td>{{ p.desc }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>

  <!-- 9. HTTP Client / Webhook Tester (Postman-style + Auto Import cURL) -->
  <section v-else-if="activeTool === 'webhook-test'" class="tool-panel">
    <div class="tool-toolbar" style="padding-bottom:0.65rem;margin-bottom:0.65rem">
      <div class="toolbar-group">
        <div class="segmented-control">
          <button type="button" class="seg-btn" :class="{ active: whMode === 'proxy' }" @click="whMode = 'proxy'">
            Proxy (Bypass CORS)
          </button>
          <button type="button" class="seg-btn" :class="{ active: whMode === 'direct' }" @click="whMode = 'direct'">
            Direct (Browser)
          </button>
        </div>
        <label v-if="whMode === 'proxy'" class="checkbox-label" style="margin-left:0.35rem">
          <input v-model="whFollowRedirects" type="checkbox" /> Follow Redirects
        </label>
      </div>
      <span class="pane-meta">
        {{ whMode === 'proxy' ? 'Via api.idebox.my.id/v1/proxy • Tanpa simpan data' : 'Langsung dari browser • Zero proxy' }}
      </span>
    </div>

    <div class="tool-alert" :class="{ 'tool-alert-warn': whMode === 'direct' }" style="margin-bottom:0.85rem">
      <template v-if="whMode === 'proxy'">
        Mode <strong>Proxy</strong> mengirim request lewat <code>api.idebox.my.id/v1/proxy</code> untuk melewati batasan CORS (seperti Postman/cURL) tanpa menyimpan header/body. Hanya untuk endpoint publik (IP privat/localhost diblokir). Paste perintah <code>curl ...</code> langsung ke kolom URL atau klik <strong>Import cURL</strong>.
      </template>
      <template v-else>
        Mode <strong>Direct</strong> mengirim request langsung dari browser (tanpa proxy &amp; zero storage). Cocok untuk <code>localhost</code> atau endpoint yang mengizinkan CORS. Paste perintah <code>curl ...</code> langsung ke kolom URL atau klik <strong>Import cURL</strong>.
      </template>
    </div>

    <!-- URL & Method Bar -->
    <div class="tool-toolbar">
      <div class="toolbar-group" style="flex:1">
        <select v-model="whMethod" class="tool-select mono" style="font-weight:700">
          <option>GET</option><option>POST</option><option>PUT</option><option>PATCH</option><option>DELETE</option><option>HEAD</option><option>OPTIONS</option>
        </select>
        <input
          v-model="whUrl"
          class="tool-input mono"
          style="flex:1;min-width:260px"
          placeholder="https://api.example.com/v1/users — atau paste perintah curl langsung di sini..."
          @paste="onWhUrlPaste"
        />
        <button type="button" class="tool-btn tool-btn-primary" :disabled="whLoading || !whUrl" @click="sendWebhook">
          {{ whLoading ? 'Mengirim...' : 'Send' }}
        </button>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" @click="showCurlImport = !showCurlImport">
          {{ showCurlImport ? 'Tutup Import cURL' : 'Import cURL' }}
        </button>
        <button type="button" class="tool-btn" :disabled="!whUrl" @click="copyAsCurl">Copy cURL</button>
        <button type="button" class="tool-btn" @click="clearWebhook">Clear</button>
      </div>
    </div>

    <!-- Collapsible Multi-line cURL Import Box -->
    <div v-if="showCurlImport" class="editor-pane" style="margin-bottom:1rem">
      <div class="pane-header">
        <span>Paste Multi-line cURL Command (otomatis terisi ke Method, URL, Headers &amp; Body)</span>
        <button type="button" class="tool-btn tool-btn-primary" style="padding:0.3rem 0.75rem;font-size:0.8rem" @click="importCurlCommand(whCurlPaste)">Parse &amp; Isi Request</button>
      </div>
      <textarea
        v-model="whCurlPaste"
        class="code-textarea compact"
        style="min-height:110px"
        spellcheck="false"
        placeholder="curl -X POST 'https://httpbin.org/post' -H 'Content-Type: application/json' -H 'Authorization: Bearer token' -d '{&quot;hello&quot;:&quot;world&quot;}'"
        @paste="onCurlBoxPaste"
      ></textarea>
    </div>

    <!-- Request & Response Split -->
    <div class="split-editor">
      <!-- Request Pane -->
      <div class="editor-pane">
        <div class="pane-header">
          <div class="segmented-control">
            <button type="button" class="seg-btn" :class="{ active: whReqTab === 'params' }" @click="whReqTab = 'params'">Params ({{ whParams.length }})</button>
            <button type="button" class="seg-btn" :class="{ active: whReqTab === 'headers' }" @click="whReqTab = 'headers'">Headers ({{ whHeaderRows.filter(h => h.enabled && h.key).length }})</button>
            <button type="button" class="seg-btn" :class="{ active: whReqTab === 'body' }" @click="whReqTab = 'body'">Body</button>
          </div>
          <button v-if="whReqTab === 'body'" type="button" class="mini-link-btn" @click="beautifyWhBody">Beautify JSON</button>
          <button v-else-if="whReqTab === 'headers'" type="button" class="mini-link-btn" @click="addWhHeader">+ Header</button>
        </div>

        <!-- Params Tab -->
        <div v-if="whReqTab === 'params'" style="padding:0.85rem;overflow:auto;min-height:480px;max-height:660px">
          <div v-if="!whParams.length" class="pane-meta">Tidak ada query parameter pada URL.</div>
          <table v-else class="tool-table">
            <thead><tr><th>Key</th><th>Value</th></tr></thead>
            <tbody>
              <tr v-for="(p, i) in whParams" :key="i">
                <td class="mono" style="color:var(--accent-cyan)">{{ p[0] }}</td>
                <td class="mono" style="word-break:break-all">{{ p[1] }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Headers Tab -->
        <div v-else-if="whReqTab === 'headers'" style="padding:0.85rem;display:flex;flex-direction:column;gap:0.5rem;min-height:480px;max-height:660px;overflow:auto">
          <div v-for="(h, idx) in whHeaderRows" :key="idx" style="display:flex;gap:0.45rem;align-items:center">
            <input v-model="h.enabled" type="checkbox" />
            <input v-model="h.key" class="tool-input mono" style="flex:1;padding:0.36rem 0.6rem" placeholder="Header Key (e.g. Authorization)" />
            <input v-model="h.value" class="tool-input mono" style="flex:1.4;padding:0.36rem 0.6rem" placeholder="Value" />
            <button type="button" class="mini-link-btn" style="color:#f87171" @click="whHeaderRows.splice(idx, 1)">✕</button>
          </div>
          <button type="button" class="tool-btn" style="align-self:start;padding:0.35rem 0.7rem;font-size:0.8rem" @click="addWhHeader">+ Tambah Header</button>
        </div>

        <!-- Body Tab -->
        <JsonCodeEditor
          v-else
          v-model="whBody"
          highlight="auto"
          style="height:clamp(480px, 60vh, 660px)"
          placeholder='{"key":"value"}'
        />
      </div>

      <!-- Response Pane -->
      <div class="editor-pane">
        <div class="pane-header">
          <div class="toolbar-group">
            <div class="segmented-control">
              <button type="button" class="seg-btn" :class="{ active: whResTab === 'body' }" @click="whResTab = 'body'">Response Body</button>
              <button type="button" class="seg-btn" :class="{ active: whResTab === 'headers' }" @click="whResTab = 'headers'">Headers ({{ whResHeaders.length }})</button>
            </div>
            <span v-if="whStatus" class="mono" :style="whStatusBadgeStyle">
              {{ whStatus }} • {{ whDuration }}ms • {{ whResSize }}
            </span>
          </div>
          <button type="button" class="mini-link-btn" :disabled="!whResponse" @click="copyText(whResponse, 'Response disalin!')">Copy</button>
        </div>

        <JsonCodeView
          v-if="whResTab === 'body'"
          :value="whResponse"
          highlight="auto"
          style="min-height:clamp(480px, 60vh, 660px);max-height:700px"
          placeholder="Response body akan tampil di sini..."
        />
        <div v-else style="padding:0.85rem;overflow:auto;min-height:480px;max-height:660px">
          <table v-if="whResHeaders.length" class="tool-table">
            <thead><tr><th>Header</th><th>Value</th></tr></thead>
            <tbody>
              <tr v-for="(h, i) in whResHeaders" :key="i">
                <td class="mono" style="color:var(--accent-cyan);white-space:nowrap">{{ h[0] }}</td>
                <td class="mono" style="word-break:break-all">{{ h[1] }}</td>
              </tr>
            </tbody>
          </table>
          <span v-else class="pane-meta">Belum ada response headers.</span>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue';
import JsonCodeView from './JsonCodeView.vue';
import JsonCodeEditor from './JsonCodeEditor.vue';
import { useToolCopy } from './useToolCopy';

defineProps({ activeTool: { type: String, required: true } });
const { copyText, toastStore } = useToolCopy();

/* ---- 1. JWT Tools ---- */
const jwtMode = ref('inspect');
const jwtToken = ref('');
const jwtSecret = ref('');
const jwtVerifyMsg = ref(null);
const nowSec = ref(Math.floor(Date.now() / 1000));
let tickTimer = null;

onMounted(() => { tickTimer = setInterval(() => { nowSec.value = Math.floor(Date.now() / 1000); }, 1000); });
onUnmounted(() => { if (tickTimer) clearInterval(tickTimer); });

const b64UrlDecode = (str) => {
  const pad = str.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(str.length / 4) * 4, '=');
  const bin = atob(pad);
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
};
const b64UrlEncode = (bytes) => {
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

const jwtDecoded = computed(() => {
  const t = jwtToken.value.trim();
  if (!t) return {};
  const parts = t.split('.');
  if (parts.length !== 3) return { error: 'Format JWT harus terdiri dari 3 bagian (header.payload.signature).' };
  try {
    const header = JSON.parse(b64UrlDecode(parts[0]));
    const payload = JSON.parse(b64UrlDecode(parts[1]));
    const fmtTs = (ts) => (typeof ts === 'number' ? new Date(ts * 1000).toLocaleString('id-ID') : '');
    let countdown = 'Tidak ada expiry';
    let expired = false;
    if (typeof payload.exp === 'number') {
      const diff = payload.exp - nowSec.value;
      if (diff <= 0) { expired = true; countdown = `Expired ${Math.abs(diff)}d lalu`; }
      else {
        const h = Math.floor(diff / 3600);
        const m = Math.floor((diff % 3600) / 60);
        const s = diff % 60;
        countdown = `Aktif (${h}j ${m}m ${s}d lagi)`;
      }
    }
    return {
      header,
      payload,
      headerJson: JSON.stringify(header, null, 2),
      payloadJson: JSON.stringify(payload, null, 2),
      iatText: fmtTs(payload.iat),
      expText: fmtTs(payload.exp),
      countdown,
      expired,
    };
  } catch (e) { return { error: `Gagal decode JWT: ${e.message}` }; }
});

const hmacHashMap = { HS256: 'SHA-256', HS384: 'SHA-384', HS512: 'SHA-512' };

const verifyJwt = async () => {
  const parts = jwtToken.value.trim().split('.');
  if (parts.length !== 3) return;
  const alg = jwtDecoded.value.header?.alg;
  const hash = hmacHashMap[alg];
  if (!hash) { jwtVerifyMsg.value = { ok: false, text: `Verifikasi lokal mendukung HS256/HS384/HS512 (alg saat ini: ${alg}).` }; return; }
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(jwtSecret.value), { name: 'HMAC', hash }, false, ['sign']);
  const sigBuf = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${parts[0]}.${parts[1]}`));
  const expected = b64UrlEncode(new Uint8Array(sigBuf));
  jwtVerifyMsg.value = expected === parts[2]
    ? { ok: true, text: `Signature VALID (${alg})!` }
    : { ok: false, text: 'Signature TIDAK VALID — secret tidak cocok atau token sudah dimodifikasi.' };
};

const jwtSignAlg = ref('HS256');
const jwtSignSecret = ref('');
const jwtSignPayload = ref('');
const jwtSignedOut = ref('');

const signJwt = async () => {
  try {
    const payload = JSON.parse(jwtSignPayload.value || '{}');
    const enc = new TextEncoder();
    const h64 = b64UrlEncode(enc.encode(JSON.stringify({ alg: jwtSignAlg.value, typ: 'JWT' })));
    const p64 = b64UrlEncode(enc.encode(JSON.stringify(payload)));
    const key = await crypto.subtle.importKey('raw', enc.encode(jwtSignSecret.value), { name: 'HMAC', hash: hmacHashMap[jwtSignAlg.value] }, false, ['sign']);
    const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(`${h64}.${p64}`)));
    jwtSignedOut.value = `${h64}.${p64}.${b64UrlEncode(sig)}`;
  } catch (e) { jwtSignedOut.value = `Error: ${e.message}`; }
};

/* ---- 2. HTTP Header Parser ---- */
const rawHeaders = ref('');
const parsedHeaders = computed(() =>
  rawHeaders.value
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.includes(':'))
    .map((l) => {
      const idx = l.indexOf(':');
      return { name: l.slice(0, idx).trim(), value: l.slice(idx + 1).trim() };
    })
);

/* ---- 3. User-Agent Parser ---- */
const uaInput = ref('');
const useCurrentUa = () => { uaInput.value = navigator.userAgent; };
const uaInfo = computed(() => {
  const u = uaInput.value;
  if (!u) return { browser: '—', engine: '—', os: '—', device: '—' };
  const browser =
    u.match(/(Edg|OPR|Firefox|Chrome|Safari)\/([\d.]+)/)?.slice(1, 3).join(' ') || 'Unknown';
  const engine = /Gecko\//.test(u) && /Firefox/.test(u) ? 'Gecko' : /AppleWebKit/.test(u) ? 'Blink / WebKit' : 'Unknown';
  const os = /Windows NT/.test(u) ? 'Windows' : /Mac OS X/.test(u) ? 'macOS' : /Android/.test(u) ? 'Android' : /iPhone|iPad/.test(u) ? 'iOS' : /Linux/.test(u) ? 'Linux' : 'Unknown';
  const device = /Mobile|Android|iPhone/.test(u) ? 'Mobile' : /iPad|Tablet/.test(u) ? 'Tablet' : 'Desktop';
  return { browser, engine, os, device };
});

/* ---- 4. URL Parser ---- */
const urlInput = ref('');
const urlParsed = computed(() => {
  if (!urlInput.value.trim()) return {};
  try {
    const u = new URL(urlInput.value.trim());
    return { ok: true, protocol: u.protocol, hostname: u.hostname, port: u.port, pathname: u.pathname, hash: u.hash, origin: u.origin, params: [...u.searchParams.entries()] };
  } catch (e) { return { error: `URL tidak valid: ${e.message}` }; }
});

/* ---- 5. Cookie Tool ---- */
const cookieInput = ref('');
const parsedCookies = computed(() =>
  cookieInput.value.split(';').map((p) => p.trim()).filter(Boolean).map((p) => {
    const idx = p.indexOf('=');
    return idx === -1 ? { key: p, val: 'true' } : { key: p.slice(0, idx).trim(), val: p.slice(idx + 1).trim() };
  })
);
const ck = reactive({ name: '', value: '', path: '/', maxAge: '', sameSite: 'Lax', httpOnly: true, secure: true });
const builtCookie = computed(() => {
  if (!ck.name) return 'Isi nama cookie...';
  const parts = [`${ck.name}=${encodeURIComponent(ck.value)}`];
  if (ck.path) parts.push(`Path=${ck.path}`);
  if (ck.maxAge) parts.push(`Max-Age=${ck.maxAge}`);
  if (ck.sameSite) parts.push(`SameSite=${ck.sameSite}`);
  if (ck.httpOnly) parts.push('HttpOnly');
  if (ck.secure) parts.push('Secure');
  return parts.join('; ');
});

/* ---- 6. MIME Lookup ---- */
const mimeQuery = ref('');
const MIME_LIST = [
  { ext: 'json', mime: 'application/json', desc: 'JSON Data' },
  { ext: 'html', mime: 'text/html', desc: 'HTML Document' },
  { ext: 'css', mime: 'text/css', desc: 'Cascading Style Sheets' },
  { ext: 'js', mime: 'text/javascript', desc: 'JavaScript Module/Script' },
  { ext: 'xml', mime: 'application/xml', desc: 'XML Document' },
  { ext: 'yaml', mime: 'application/yaml', desc: 'YAML Configuration' },
  { ext: 'pdf', mime: 'application/pdf', desc: 'Portable Document Format' },
  { ext: 'png', mime: 'image/png', desc: 'PNG Image' },
  { ext: 'jpg', mime: 'image/jpeg', desc: 'JPEG Image' },
  { ext: 'webp', mime: 'image/webp', desc: 'WebP Image' },
  { ext: 'avif', mime: 'image/avif', desc: 'AVIF Image' },
  { ext: 'svg', mime: 'image/svg+xml', desc: 'Scalable Vector Graphics' },
  { ext: 'gif', mime: 'image/gif', desc: 'GIF Animated Image' },
  { ext: 'mp4', mime: 'video/mp4', desc: 'MP4 Video' },
  { ext: 'webm', mime: 'video/webm', desc: 'WebM Media' },
  { ext: 'wav', mime: 'audio/wav', desc: 'WAV Audio' },
  { ext: 'mp3', mime: 'audio/mpeg', desc: 'MP3 Audio' },
  { ext: 'zip', mime: 'application/zip', desc: 'ZIP Archive' },
  { ext: 'gz', mime: 'application/gzip', desc: 'GZip Compressed' },
  { ext: 'wasm', mime: 'application/wasm', desc: 'WebAssembly Binary' },
  { ext: 'csv', mime: 'text/csv', desc: 'Comma-Separated Values' },
  { ext: 'txt', mime: 'text/plain', desc: 'Plain Text' },
  { ext: 'woff2', mime: 'font/woff2', desc: 'WOFF2 Web Font' },
];
const filteredMimes = computed(() => {
  const q = mimeQuery.value.trim().toLowerCase();
  if (!q) return MIME_LIST;
  return MIME_LIST.filter((m) => `${m.ext} ${m.mime} ${m.desc}`.toLowerCase().includes(q));
});

/* ---- 7. IPv4 / CIDR ---- */
const cidrInput = ref('192.168.1.0/24');
const intToIp = (n) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
const cidrInfo = computed(() => {
  const m = cidrInput.value.trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/);
  if (!m) return { error: 'Masukkan format IPv4/CIDR valid, misal 10.0.0.1/24' };
  const octs = m.slice(1, 5).map(Number);
  const prefix = Number(m[5]);
  if (octs.some((o) => o > 255) || prefix > 32) return { error: 'Oktet harus 0–255 dan prefix 0–32.' };
  const ip = ((octs[0] << 24) | (octs[1] << 16) | (octs[2] << 8) | octs[3]) >>> 0;
  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const wildcard = (~mask) >>> 0;
  const network = (ip & mask) >>> 0;
  const broadcast = (network | wildcard) >>> 0;
  const total = Math.pow(2, 32 - prefix);
  const usable = prefix >= 31 ? total : Math.max(0, total - 2);
  return {
    ok: true,
    prefix,
    network: intToIp(network),
    mask: intToIp(mask),
    wildcard: intToIp(wildcard),
    broadcast: intToIp(broadcast),
    firstHost: intToIp(prefix >= 31 ? network : (network + 1) >>> 0),
    lastHost: intToIp(prefix >= 31 ? broadcast : (broadcast - 1) >>> 0),
    total,
    usable,
  };
});

/* ---- 8. Common Ports ---- */
const portQuery = ref('');
const PORT_LIST = [
  { port: 21, proto: 'TCP', service: 'FTP', desc: 'File Transfer Protocol' },
  { port: 22, proto: 'TCP', service: 'SSH', desc: 'Secure Shell / SFTP' },
  { port: 25, proto: 'TCP', service: 'SMTP', desc: 'Email relay' },
  { port: 53, proto: 'TCP/UDP', service: 'DNS', desc: 'Domain Name System' },
  { port: 80, proto: 'TCP', service: 'HTTP', desc: 'Web HTTP' },
  { port: 443, proto: 'TCP/UDP', service: 'HTTPS', desc: 'Web TLS / HTTP/3 QUIC' },
  { port: 1433, proto: 'TCP', service: 'MSSQL', desc: 'Microsoft SQL Server' },
  { port: 1883, proto: 'TCP', service: 'MQTT', desc: 'IoT Message Broker' },
  { port: 3000, proto: 'TCP', service: 'Node/Dev', desc: 'Dev Server umum' },
  { port: 3306, proto: 'TCP', service: 'MySQL', desc: 'MySQL / MariaDB' },
  { port: 5432, proto: 'TCP', service: 'PostgreSQL', desc: 'PostgreSQL Database' },
  { port: 5672, proto: 'TCP', service: 'RabbitMQ', desc: 'AMQP Message Broker' },
  { port: 6379, proto: 'TCP', service: 'Redis', desc: 'Redis In-Memory Store' },
  { port: 8080, proto: 'TCP', service: 'HTTP Alt', desc: 'Proxy / App Server' },
  { port: 9090, proto: 'TCP', service: 'Prometheus', desc: 'Metrics & Monitoring' },
  { port: 27017, proto: 'TCP', service: 'MongoDB', desc: 'MongoDB Database' },
];
const filteredPorts = computed(() => {
  const q = portQuery.value.trim().toLowerCase();
  if (!q) return PORT_LIST;
  return PORT_LIST.filter((p) => `${p.port} ${p.proto} ${p.service} ${p.desc}`.toLowerCase().includes(q));
});

/* ---- 9. HTTP Client / Webhook Tester (Postman-style + Auto Import cURL) ---- */
const API_PROXY_URL = 'https://api.idebox.my.id/v1/proxy';
const whMode = ref('proxy');
const whFollowRedirects = ref(true);
const whMethod = ref('GET');
const whUrl = ref('');
const whHeaderRows = ref([{ enabled: true, key: '', value: '' }]);
const whBody = ref('');
const whReqTab = ref('headers');
const whResTab = ref('body');
const whResponse = ref('');
const whResHeaders = ref([]);
const whStatus = ref('');
const whStatusCode = ref(0);
const whDuration = ref(0);
const whResSize = ref('');
const whLoading = ref(false);
const showCurlImport = ref(false);
const whCurlPaste = ref('');

const whParams = computed(() => {
  try { return [...new URL(whUrl.value.trim()).searchParams.entries()]; }
  catch { return []; }
});

const whStatusBadgeStyle = computed(() => {
  const isSuccess = whStatusCode.value >= 200 && whStatusCode.value < 300;
  const isRedirect = whStatusCode.value >= 300 && whStatusCode.value < 400;
  const base = {
    fontWeight: 700,
    fontSize: '0.78rem',
    padding: '0.22rem 0.65rem',
    borderRadius: '9999px',
    border: '1px solid',
  };
  if (isSuccess) {
    return { ...base, background: 'rgba(16, 185, 129, 0.16)', borderColor: 'rgba(16, 185, 129, 0.45)', color: '#10b981' };
  }
  if (isRedirect) {
    return { ...base, background: 'rgba(56, 189, 248, 0.16)', borderColor: 'rgba(56, 189, 248, 0.45)', color: '#38bdf8' };
  }
  return { ...base, background: 'rgba(239, 68, 68, 0.16)', borderColor: 'rgba(239, 68, 68, 0.45)', color: '#ef4444' };
});

const addWhHeader = () => {
  whHeaderRows.value.push({ enabled: true, key: '', value: '' });
};

const beautifyWhBody = () => {
  try { whBody.value = JSON.stringify(JSON.parse(whBody.value), null, 2); }
  catch { toastStore.showToast('Body bukan JSON valid.'); }
};

const clearWebhook = () => {
  whMethod.value = 'GET';
  whUrl.value = '';
  whHeaderRows.value = [{ enabled: true, key: '', value: '' }];
  whBody.value = '';
  whResponse.value = '';
  whResHeaders.value = [];
  whStatus.value = '';
  whStatusCode.value = 0;
  whResSize.value = '';
  whCurlPaste.value = '';
};

const tokenizeShell = (cmd) => {
  const normalized = cmd.replace(/\\\r?\n/g, ' ').replace(/\^\r?\n/g, ' ');
  const tokens = [];
  let cur = '', quote = null;
  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized[i];
    if (quote) {
      if (ch === '\\' && quote === '"' && i + 1 < normalized.length) { cur += normalized[++i]; }
      else if (ch === quote) { quote = null; }
      else { cur += ch; }
    } else if (ch === "'" || ch === '"') {
      quote = ch;
    } else if (/\s/.test(ch)) {
      if (cur) { tokens.push(cur); cur = ''; }
    } else {
      cur += ch;
    }
  }
  if (cur) tokens.push(cur);
  return tokens;
};

const importCurlCommand = (rawCmd) => {
  const txt = (rawCmd || '').trim();
  if (!txt) return;
  const tokens = tokenizeShell(txt);
  let method = '';
  let url = '';
  const headers = [];
  const dataParts = [];

  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t === 'curl') continue;
    if (t === '-X' || t === '--request') {
      method = (tokens[++i] || 'GET').toUpperCase();
    } else if (t === '-H' || t === '--header') {
      const h = tokens[++i] || '';
      const idx = h.indexOf(':');
      if (idx > 0) headers.push({ enabled: true, key: h.slice(0, idx).trim(), value: h.slice(idx + 1).trim() });
    } else if (t === '-u' || t === '--user') {
      const creds = tokens[++i] || '';
      headers.push({ enabled: true, key: 'Authorization', value: `Basic ${btoa(creds)}` });
    } else if (t === '-A' || t === '--user-agent') {
      headers.push({ enabled: true, key: 'User-Agent', value: tokens[++i] || '' });
    } else if (['-d', '--data', '--data-raw', '--data-binary', '--data-urlencode'].includes(t)) {
      dataParts.push(tokens[++i] || '');
    } else if (t === '-L' || t === '--location') {
      whFollowRedirects.value = true;
    } else if (t === '--url') {
      url = tokens[++i] || '';
    } else if (/^https?:\/\//i.test(t)) {
      url = t;
    }
  }

  if (!url) {
    toastStore.showToast('URL tidak ditemukan pada perintah cURL.');
    return;
  }

  whMethod.value = method || (dataParts.length ? 'POST' : 'GET');
  whUrl.value = url;
  whHeaderRows.value = headers.length ? headers : [{ enabled: true, key: '', value: '' }];
  const combinedBody = dataParts.join('&');
  try {
    whBody.value = combinedBody ? JSON.stringify(JSON.parse(combinedBody), null, 2) : '';
  } catch {
    whBody.value = combinedBody;
  }
  whReqTab.value = combinedBody ? 'body' : 'headers';
  showCurlImport.value = false;
  toastStore.showToast(`cURL di-import: ${whMethod.value} ${new URL(url).hostname}`);
};

const onWhUrlPaste = (e) => {
  const pasted = e.clipboardData?.getData('text') || '';
  if (/^\s*curl\s+/i.test(pasted)) {
    e.preventDefault();
    importCurlCommand(pasted);
  }
};

const onCurlBoxPaste = (e) => {
  const pasted = e.clipboardData?.getData('text') || '';
  if (/^\s*curl\s+/i.test(pasted)) {
    setTimeout(() => importCurlCommand(whCurlPaste.value || pasted), 20);
  }
};

const copyAsCurl = () => {
  if (!whUrl.value.trim()) return;
  const parts = [`curl -X ${whMethod.value} '${whUrl.value.trim()}'`];
  whHeaderRows.value.forEach((h) => {
    if (h.enabled && h.key.trim()) parts.push(`-H '${h.key.trim()}: ${h.value}'`);
  });
  if (!['GET', 'HEAD'].includes(whMethod.value) && whBody.value.trim()) {
    parts.push(`-d '${whBody.value.replace(/'/g, "'\\''")}'`);
  }
  copyText(parts.join(' \\\n  '), 'Perintah cURL disalin!');
};

const formatByteSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const sendWebhook = async () => {
  whLoading.value = true;
  whResponse.value = '';
  whResHeaders.value = [];
  const start = performance.now();
  try {
    const targetUrl = whUrl.value.trim();
    const hdrs = {};
    whHeaderRows.value.forEach((h) => {
      if (h.enabled && h.key.trim()) hdrs[h.key.trim()] = h.value;
    });

    if (whMode.value === 'proxy') {
      const proxyPayload = {
        method: whMethod.value,
        url: targetUrl,
        headers: hdrs,
        follow_redirects: whFollowRedirects.value,
      };
      if (!['GET', 'HEAD'].includes(whMethod.value) && whBody.value) {
        proxyPayload.body = whBody.value;
      }

      const proxyRes = await fetch(API_PROXY_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(proxyPayload),
      });
      const data = await proxyRes.json().catch(() => ({}));
      if (!proxyRes.ok) {
        whStatusCode.value = proxyRes.status;
        whStatus.value = `Proxy Error (${proxyRes.status})`;
        whDuration.value = Math.round(performance.now() - start);
        whResSize.value = '0 B';
        whResponse.value = data.error || `Gagal menghubungi proxy (HTTP ${proxyRes.status})`;
        return;
      }

      whStatusCode.value = data.status || 0;
      const redirectNote = data.redirects > 0 ? ` (${data.redirects} redirect)` : '';
      whStatus.value = `${data.status}${data.status_text ? ` ${data.status_text}` : ''}${redirectNote}`;
      whDuration.value = data.duration_ms ?? Math.round(performance.now() - start);
      whResHeaders.value = Array.isArray(data.headers) ? data.headers : [];
      const text = data.body || '';
      whResSize.value = `${formatByteSize(data.size_bytes ?? text.length)}${data.truncated ? ' (truncated)' : ''}`;
      try { whResponse.value = JSON.stringify(JSON.parse(text), null, 2); }
      catch { whResponse.value = text; }
      return;
    }

    const opts = { method: whMethod.value, headers: hdrs };
    if (!['GET', 'HEAD'].includes(whMethod.value) && whBody.value) opts.body = whBody.value;
    const res = await fetch(targetUrl, opts);
    whStatusCode.value = res.status;
    whStatus.value = `${res.status} ${res.statusText}`;
    whDuration.value = Math.round(performance.now() - start);
    whResHeaders.value = [...res.headers.entries()];
    const text = await res.text();
    whResSize.value = formatByteSize(text.length);
    try { whResponse.value = JSON.stringify(JSON.parse(text), null, 2); }
    catch { whResponse.value = text; }
  } catch (e) {
    whStatusCode.value = 0;
    whStatus.value = whMode.value === 'direct' ? 'Error / CORS' : 'Proxy Network Error';
    whDuration.value = Math.round(performance.now() - start);
    whResSize.value = '0 B';
    whResponse.value = whMode.value === 'direct'
      ? `Gagal mengirim request: ${e.message}\n\nTips: Jika terblokir CORS, coba ubah mode ke "Proxy (Bypass CORS)" di atas.`
      : `Gagal menghubungi proxy (${API_PROXY_URL}): ${e.message}`;
  } finally {
    whLoading.value = false;
  }
};
</script>
