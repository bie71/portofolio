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

  <!-- 2. HTTP Header Parser & Editor -->
  <section v-else-if="activeTool === 'http-header'" class="tool-panel">
    <div class="tool-toolbar">
      <span class="pane-meta">Paste raw HTTP headers di kiri atau edit langsung Key/Value di kanan (sinkron 2 arah)</span>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" :disabled="!rawHeaders" @click="copyText(rawHeaders, 'Raw headers disalin!')">Copy Raw</button>
        <button type="button" class="tool-btn" @click="clearRawHeaders">Clear</button>
      </div>
    </div>
    <div class="split-editor">
      <div class="editor-pane">
        <div class="pane-header"><span>Raw HTTP Headers</span></div>
        <textarea v-model="rawHeaders" class="code-textarea" spellcheck="false" placeholder="HTTP/1.1 200 OK&#10;Content-Type: application/json; charset=utf-8&#10;Cache-Control: no-store"></textarea>
      </div>
      <div class="editor-pane">
        <div class="pane-header">
          <span>Parsed Headers ({{ activeParsedHeaders.length }})</span>
          <div class="pane-actions">
            <button type="button" class="mini-link-btn" @click="addParsedHeaderRow">+ Header</button>
            <button type="button" class="mini-link-btn" :disabled="!activeParsedHeaders.length" @click="copyText(JSON.stringify(Object.fromEntries(activeParsedHeaders.map(h => [h.name, h.value])), null, 2))">Copy JSON</button>
          </div>
        </div>
        <div class="kv-editor" style="min-height:420px;max-height:560px">
          <div class="kv-head kv-head-no-check">
            <span>Header</span>
            <span>Value</span>
            <span></span>
          </div>
          <div v-for="(h, i) in headerEditRows" :key="i" class="kv-row kv-row-no-check">
            <input v-model="h.name" class="tool-input mono kv-input" placeholder="Header Key (e.g. Content-Type)" @input="syncRawFromHeaderRows" />
            <input v-model="h.value" class="tool-input mono kv-input" placeholder="Value" @input="syncRawFromHeaderRows" />
            <button type="button" class="kv-del-btn" title="Hapus header" @click="removeParsedHeaderRow(i)">✕</button>
          </div>
          <button type="button" class="tool-btn kv-add-btn" @click="addParsedHeaderRow">+ Tambah Header</button>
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

  <!-- 4. URL Parser & Editable Query Builder -->
  <section v-else-if="activeTool === 'url-parser'" class="tool-panel">
    <div class="tool-toolbar">
      <input v-model="urlInput" class="tool-input mono" style="flex:1;min-width:260px" placeholder="https://contoh.id:8443/api/v1/search?q=vue%20js&page=2#top" />
      <div class="toolbar-group">
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!urlInput" @click="copyText(urlInput, 'URL disalin!')">Copy URL</button>
        <button type="button" class="tool-btn" @click="clearUrlParser">Clear</button>
      </div>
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
      <div class="editor-pane">
        <div class="pane-header">
          <span>Query Parameters ({{ urlActiveParamCount }}) • Edit nilai asli (otomatis URL-encode ke bar URL)</span>
          <button type="button" class="mini-link-btn" @click="addUrlParamRow">+ Param</button>
        </div>
        <div class="kv-editor" style="min-height:180px;max-height:420px">
          <div class="kv-head">
            <span></span>
            <span>Query Key</span>
            <span>Value (Decoded)</span>
            <span></span>
          </div>
          <div v-for="(p, i) in urlParamRows" :key="i" class="kv-row" :class="{ disabled: !p.enabled }">
            <input v-model="p.enabled" type="checkbox" title="Aktifkan/nonaktifkan parameter" @change="syncUrlParserFromParams" />
            <input v-model="p.key" class="tool-input mono kv-input" placeholder="Key" @input="syncUrlParserFromParams" />
            <input v-model="p.value" class="tool-input mono kv-input" placeholder="Value (tanpa perlu encode manual)" @input="syncUrlParserFromParams" />
            <div class="kv-row-actions">
              <button type="button" class="mini-link-btn" :disabled="!p.value" @click="copyText(p.value, 'Value disalin!')">Copy</button>
              <button type="button" class="kv-del-btn" title="Hapus param" @click="removeUrlParamRow(i)">✕</button>
            </div>
          </div>
          <button type="button" class="tool-btn kv-add-btn" @click="addUrlParamRow">+ Tambah Param</button>
        </div>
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

  <!-- 9. HTTP Client / Webhook Tester (Postman-style Multi-Tab + Auto Import cURL) -->
  <section v-else-if="activeTool === 'webhook-test'" class="tool-panel">
    <!-- Postman-style Request Tabs Bar -->
    <div class="wh-tabs-bar">
      <div class="wh-tabs-list" role="tablist" aria-label="Request Tabs">
        <div
          v-for="(tab, idx) in whTabs"
          :key="tab.id"
          role="tab"
          tabindex="0"
          class="wh-tab"
          :class="{ active: tab.id === activeWhTab.id }"
          :aria-selected="tab.id === activeWhTab.id"
          :title="getWhTabTooltip(tab, idx)"
          @click="selectWhTab(tab.id)"
          @keydown.enter.self="selectWhTab(tab.id)"
          @auxclick.middle.prevent="closeWhTab(tab.id)"
        >
          <span
            class="wh-tab-method mono"
            :style="{ color: tab.protocol === 'grpc' ? '#c084fc' : whMethodColor(tab.method) }"
          >{{ tab.protocol === 'grpc' ? 'gRPC' : tab.method }}</span>
          <input
            v-if="editingWhTabId === tab.id"
            ref="whTabRenameInput"
            v-model="tab.name"
            type="text"
            class="wh-tab-rename-input"
            :placeholder="`Request ${idx + 1}`"
            @click.stop
            @blur="finishRenameWhTab"
            @keydown.enter.prevent="finishRenameWhTab"
            @keydown.esc.prevent="finishRenameWhTab"
          />
          <span
            v-else
            class="wh-tab-title"
            @dblclick.stop="startRenameWhTab(tab.id)"
          >{{ getWhTabLabel(tab, idx) }}</span>
          <span v-if="tab.loading" class="wh-tab-spinner" title="Mengirim request..."></span>
          <button
            v-if="whTabs.length > 1"
            type="button"
            class="wh-tab-close"
            title="Tutup tab"
            aria-label="Tutup tab"
            @click.stop="closeWhTab(tab.id)"
          >✕</button>
        </div>
      </div>

      <div class="wh-tabs-actions">
        <button
          type="button"
          class="wh-tab-add-btn"
          title="Tambah tab HTTP request baru"
          @click="addWhTab()"
        >+ Tab</button>
        <button
          type="button"
          class="wh-tab-add-btn wh-tab-add-curl"
          title="Buat tab baru &amp; langsung import cURL"
          @click="addWhTab({ openCurl: true })"
        >+ cURL</button>
        <button
          type="button"
          class="wh-tab-add-btn wh-tab-add-grpc"
          title="Buat tab gRPC baru (Unary RPC + .proto / Server Reflection)"
          @click="addWhTab({ protocol: 'grpc' })"
        >+ gRPC</button>
      </div>
    </div>

    <div class="tool-toolbar" style="padding-bottom:0.65rem;margin-bottom:0.65rem">
      <div class="toolbar-group">
        <div class="segmented-control">
          <button type="button" class="seg-btn" :class="{ active: activeWhTab.protocol === 'http' }" @click="activeWhTab.protocol = 'http'">
            HTTP
          </button>
          <button type="button" class="seg-btn" :class="{ active: activeWhTab.protocol === 'grpc' }" @click="activeWhTab.protocol = 'grpc'">
            gRPC
          </button>
        </div>

        <template v-if="activeWhTab.protocol === 'http'">
          <div class="segmented-control">
            <button type="button" class="seg-btn" :class="{ active: activeWhTab.mode === 'proxy' }" @click="activeWhTab.mode = 'proxy'">
              Proxy (Bypass CORS)
            </button>
            <button type="button" class="seg-btn" :class="{ active: activeWhTab.mode === 'direct' }" @click="activeWhTab.mode = 'direct'">
              Direct (Browser)
            </button>
          </div>
          <label v-if="activeWhTab.mode === 'proxy'" class="checkbox-label" style="margin-left:0.35rem">
            <input v-model="activeWhTab.followRedirects" type="checkbox" /> Follow Redirects
          </label>
        </template>

        <template v-else>
          <label class="checkbox-label" style="margin-left:0.35rem">
            <input v-model="activeWhTab.grpcTls" type="checkbox" /> TLS (HTTPS / h2)
          </label>
        </template>
      </div>
      <span class="pane-meta">
        <template v-if="activeWhTab.protocol === 'grpc'">
          Via api.idebox.my.id/v1/grpc • Unary RPC (HTTP/2) • Tanpa simpan data
        </template>
        <template v-else>
          {{ activeWhTab.mode === 'proxy' ? 'Via api.idebox.my.id/v1/proxy • Tanpa simpan data' : 'Langsung dari browser • Zero proxy' }}
        </template>
      </span>
    </div>

    <!-- ==================== gRPC WORKSPACE ==================== -->
    <template v-if="activeWhTab.protocol === 'grpc'">
      <div class="tool-alert" style="margin-bottom:0.85rem">
        Mode <strong>gRPC (Unary RPC)</strong> mengirim request HTTP/2 lewat <code>api.idebox.my.id/v1/grpc</code>.
        Klik <strong>Load Methods</strong> untuk mengambil daftar service via <strong>Server Reflection</strong>, atau paste/upload file <code>.proto</code> di tab <strong>Proto</strong>.
        Hanya untuk endpoint gRPC publik (IP privat/localhost diblokir).
      </div>

      <!-- gRPC Target & Method Bar -->
      <div class="tool-toolbar">
        <div class="toolbar-group" style="flex:1">
          <input
            v-model="activeWhTab.grpcTarget"
            class="tool-input mono"
            style="flex:1;min-width:210px"
            placeholder="grpcb.in:9001 (host:port)"
            @keydown.enter.prevent="sendGrpc"
          />
          <button
            type="button"
            class="tool-btn"
            :disabled="activeWhTab.grpcReflecting || (!activeWhTab.grpcTarget.trim() && !activeWhTab.grpcProto.trim())"
            @click="reflectGrpc()"
          >
            {{ activeWhTab.grpcReflecting ? 'Memuat...' : 'Load Methods' }}
          </button>
          <select
            v-model="activeWhTab.grpcSelectedMethod"
            class="tool-select mono"
            style="flex:1.1;min-width:220px"
            @change="onGrpcMethodChange"
          >
            <option value="">{{ activeWhTab.grpcServices.length ? '-- Pilih gRPC Method --' : '-- Klik Load Methods atau Parse .proto --' }}</option>
            <optgroup v-for="svc in activeWhTab.grpcServices" :key="svc.name" :label="svc.name">
              <option
                v-for="m in svc.methods"
                :key="m.full_method"
                :value="`${svc.name}::${m.name}`"
                :disabled="m.client_streaming || m.server_streaming"
              >
                {{ m.name }}{{ (m.client_streaming || m.server_streaming) ? ' (streaming - belum didukung)' : '' }}
              </option>
            </optgroup>
          </select>
          <button
            type="button"
            class="tool-btn tool-btn-primary"
            :disabled="activeWhTab.loading || !activeWhTab.grpcTarget.trim() || !activeWhTab.grpcSelectedMethod"
            @click="sendGrpc"
          >
            {{ activeWhTab.loading ? 'Memanggil...' : 'Invoke' }}
          </button>
          <button
            v-if="activeWhTab.loading && activeWhTab.canCancel"
            type="button"
            class="tool-btn tool-btn-danger"
            @click="cancelWebhook(activeWhTab)"
          >
            Cancel
          </button>
        </div>
        <div class="toolbar-group">
          <button type="button" class="tool-btn" title="Duplikat tab ini ke tab baru" @click="duplicateWhTab(activeWhTab)">Duplikat</button>
          <button type="button" class="tool-btn" @click="clearWebhook">Clear</button>
        </div>
      </div>

      <!-- gRPC Request & Response Split -->
      <div class="split-editor">
        <!-- gRPC Request Pane -->
        <div class="editor-pane">
          <div class="pane-header">
            <div class="segmented-control">
              <button type="button" class="seg-btn" :class="{ active: activeWhTab.grpcReqTab === 'message' }" @click="activeWhTab.grpcReqTab = 'message'">Message (JSON)</button>
              <button type="button" class="seg-btn" :class="{ active: activeWhTab.grpcReqTab === 'proto' }" @click="activeWhTab.grpcReqTab = 'proto'">Proto</button>
              <button type="button" class="seg-btn" :class="{ active: activeWhTab.grpcReqTab === 'metadata' }" @click="activeWhTab.grpcReqTab = 'metadata'">Metadata ({{ grpcActiveMetaCount }})</button>
            </div>
            <div v-if="activeWhTab.grpcReqTab === 'message'" class="pane-actions">
              <button type="button" class="mini-link-btn" @click="beautifyGrpcBody">Beautify JSON</button>
            </div>
            <div v-else-if="activeWhTab.grpcReqTab === 'proto'" class="pane-actions">
              <label class="mini-link-btn" style="cursor:pointer">
                Upload .proto
                <input type="file" accept=".proto,text/plain" style="display:none" @change="onGrpcProtoFileUpload" />
              </label>
              <button
                type="button"
                class="mini-link-btn"
                :disabled="activeWhTab.grpcReflecting || !activeWhTab.grpcProto.trim()"
                @click="reflectGrpc({ useProto: true })"
              >Parse .proto</button>
            </div>
            <div v-else class="pane-actions">
              <button type="button" class="mini-link-btn" @click="addGrpcMetaRow">+ Metadata</button>
            </div>
          </div>

          <!-- gRPC Message Tab -->
          <JsonCodeEditor
            v-if="activeWhTab.grpcReqTab === 'message'"
            v-model="activeWhTab.grpcBody"
            highlight="always"
            style="height:clamp(460px, 58vh, 640px)"
            placeholder='{"greeting": "Hello gRPC"}'
          />

          <!-- gRPC Proto Definition Tab -->
          <div v-else-if="activeWhTab.grpcReqTab === 'proto'" class="kv-bulk-wrap">
            <div class="kv-subbar" style="justify-content:space-between">
              <span class="pane-meta">Opsional jika server mendukung Server Reflection. Paste isi file <code>.proto</code> atau upload.</span>
              <button
                type="button"
                class="mini-link-btn"
                :disabled="activeWhTab.grpcReflecting || !activeWhTab.grpcTarget.trim()"
                @click="reflectGrpc({ useProto: false })"
              >Load via Reflection</button>
            </div>
            <textarea
              v-model="activeWhTab.grpcProto"
              class="code-textarea"
              style="min-height:440px;max-height:620px;border:none"
              spellcheck="false"
              placeholder='syntax = "proto3";&#10;package hello;&#10;&#10;service HelloService {&#10;  rpc SayHello (HelloRequest) returns (HelloResponse);&#10;}&#10;&#10;message HelloRequest {&#10;  string greeting = 1;&#10;}&#10;message HelloResponse {&#10;  string reply = 1;&#10;}'
            ></textarea>
          </div>

          <!-- gRPC Metadata Tab -->
          <div v-else class="kv-editor" style="min-height:460px;max-height:640px">
            <div class="kv-head">
              <span></span>
              <span>Metadata Key</span>
              <span>Value</span>
              <span></span>
            </div>
            <div v-for="(m, idx) in activeWhTab.grpcMetadataRows" :key="idx" class="kv-row" :class="{ disabled: !m.enabled }">
              <input v-model="m.enabled" type="checkbox" title="Aktifkan/nonaktifkan metadata" />
              <input v-model="m.key" class="tool-input mono kv-input" placeholder="Key (e.g. authorization)" />
              <input v-model="m.value" class="tool-input mono kv-input" placeholder="Value" />
              <button type="button" class="kv-del-btn" title="Hapus metadata" @click="removeGrpcMetaRow(idx)">✕</button>
            </div>
            <button type="button" class="tool-btn kv-add-btn" @click="addGrpcMetaRow">+ Tambah Metadata</button>
          </div>
        </div>

        <!-- gRPC Response Pane -->
        <div class="editor-pane">
          <div class="pane-header">
            <div class="toolbar-group">
              <div class="segmented-control">
                <button type="button" class="seg-btn" :class="{ active: activeWhTab.resTab === 'body' }" @click="activeWhTab.resTab = 'body'">Response Message</button>
                <button type="button" class="seg-btn" :class="{ active: activeWhTab.resTab === 'headers' }" @click="activeWhTab.resTab = 'headers'">Headers &amp; Trailers ({{ activeWhTab.resHeaders.length + activeWhTab.grpcResTrailers.length }})</button>
              </div>
              <span v-if="activeWhTab.status" class="mono" :style="whStatusBadgeStyle">
                {{ activeWhTab.status }} • {{ activeWhTab.duration }}ms • {{ activeWhTab.resSize }}
              </span>
            </div>
            <button type="button" class="mini-link-btn" :disabled="!activeWhTab.response" @click="copyText(activeWhTab.response, 'Response disalin!')">Copy</button>
          </div>

          <JsonCodeView
            v-if="activeWhTab.resTab === 'body'"
            :value="activeWhTab.response"
            highlight="auto"
            style="min-height:clamp(460px, 58vh, 640px);max-height:700px"
            placeholder="Response JSON dari gRPC akan tampil di sini..."
          />
          <div v-else style="padding:0.85rem;overflow:auto;min-height:460px;max-height:640px;display:flex;flex-direction:column;gap:1rem">
            <div>
              <div class="pane-meta" style="margin-bottom:0.4rem;font-weight:700">RESPONSE HEADERS ({{ activeWhTab.resHeaders.length }})</div>
              <table v-if="activeWhTab.resHeaders.length" class="tool-table">
                <thead><tr><th>Header</th><th>Value</th></tr></thead>
                <tbody>
                  <tr v-for="(h, i) in activeWhTab.resHeaders" :key="`gh-${i}`">
                    <td class="mono" style="color:var(--accent-cyan);white-space:nowrap">{{ h[0] }}</td>
                    <td class="mono" style="word-break:break-all">{{ h[1] }}</td>
                  </tr>
                </tbody>
              </table>
              <span v-else class="pane-meta">Belum ada response headers.</span>
            </div>
            <div>
              <div class="pane-meta" style="margin-bottom:0.4rem;font-weight:700">GRPC TRAILERS ({{ activeWhTab.grpcResTrailers.length }})</div>
              <table v-if="activeWhTab.grpcResTrailers.length" class="tool-table">
                <thead><tr><th>Trailer</th><th>Value</th></tr></thead>
                <tbody>
                  <tr v-for="(t, i) in activeWhTab.grpcResTrailers" :key="`gt-${i}`">
                    <td class="mono" style="color:#c084fc;white-space:nowrap">{{ t[0] }}</td>
                    <td class="mono" style="word-break:break-all">{{ t[1] }}</td>
                  </tr>
                </tbody>
              </table>
              <span v-else class="pane-meta">Belum ada gRPC trailers.</span>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- ==================== HTTP WORKSPACE ==================== -->
    <template v-else>

    <div class="tool-alert" :class="{ 'tool-alert-warn': activeWhTab.mode === 'direct' }" style="margin-bottom:0.85rem">
      <template v-if="activeWhTab.mode === 'proxy'">
        Mode <strong>Proxy</strong> mengirim request lewat <code>api.idebox.my.id/v1/proxy</code> untuk melewati batasan CORS (seperti Postman/cURL) tanpa menyimpan header/body. Hanya untuk endpoint publik (IP privat/localhost diblokir). Paste perintah <code>curl ...</code> langsung ke kolom URL, klik <strong>Import cURL</strong>, atau tambah tab baru lewat <strong>+ cURL</strong>.
      </template>
      <template v-else>
        Mode <strong>Direct</strong> mengirim request langsung dari browser (tanpa proxy &amp; zero storage). Cocok untuk <code>localhost</code> atau endpoint yang mengizinkan CORS. Paste perintah <code>curl ...</code> langsung ke kolom URL, klik <strong>Import cURL</strong>, atau tambah tab baru lewat <strong>+ cURL</strong>.
      </template>
    </div>

    <!-- URL & Method Bar -->
    <div class="tool-toolbar">
      <div class="toolbar-group" style="flex:1">
        <select v-model="activeWhTab.method" class="tool-select mono" style="font-weight:700" :style="{ color: whMethodColor(activeWhTab.method) }">
          <option>GET</option><option>POST</option><option>PUT</option><option>PATCH</option><option>DELETE</option><option>HEAD</option><option>OPTIONS</option>
        </select>
        <input
          v-model="activeWhTab.url"
          class="tool-input mono"
          style="flex:1;min-width:260px"
          placeholder="https://api.example.com/v1/users — atau paste perintah curl langsung di sini..."
          @input="onWhUrlInput"
          @paste="onWhUrlPaste"
          @keydown.enter.prevent="sendWebhook"
        />
        <button type="button" class="tool-btn tool-btn-primary" :disabled="activeWhTab.loading || !activeWhTab.url" @click="sendWebhook">
          {{ activeWhTab.loading ? 'Mengirim...' : 'Send' }}
        </button>
        <button
          v-if="activeWhTab.loading && activeWhTab.canCancel"
          type="button"
          class="tool-btn tool-btn-danger"
          @click="cancelWebhook(activeWhTab)"
        >
          Cancel
        </button>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" @click="activeWhTab.showCurlImport = !activeWhTab.showCurlImport">
          {{ activeWhTab.showCurlImport ? 'Tutup Import cURL' : 'Import cURL' }}
        </button>
        <button type="button" class="tool-btn" :disabled="!activeWhTab.url" @click="copyAsCurl">Copy cURL</button>
        <button type="button" class="tool-btn" title="Duplikat tab ini ke tab baru" @click="duplicateWhTab(activeWhTab)">Duplikat</button>
        <button type="button" class="tool-btn" @click="clearWebhook">Clear</button>
      </div>
    </div>

    <!-- Collapsible Multi-line cURL Import Box -->
    <div v-if="activeWhTab.showCurlImport" class="editor-pane" style="margin-bottom:1rem">
      <div class="pane-header">
        <span>Paste Multi-line cURL Command (otomatis terisi ke Method, URL, Headers &amp; Body)</span>
        <button type="button" class="tool-btn tool-btn-primary" style="padding:0.3rem 0.75rem;font-size:0.8rem" @click="importCurlCommand(activeWhTab.curlPaste)">Parse &amp; Isi Request</button>
      </div>
      <textarea
        ref="whCurlTextareaRef"
        v-model="activeWhTab.curlPaste"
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
            <button type="button" class="seg-btn" :class="{ active: activeWhTab.reqTab === 'params' }" @click="activeWhTab.reqTab = 'params'">Params ({{ whActiveParamCount }})</button>
            <button type="button" class="seg-btn" :class="{ active: activeWhTab.reqTab === 'headers' }" @click="activeWhTab.reqTab = 'headers'">Headers ({{ whActiveHeaderCount }})</button>
            <button type="button" class="seg-btn" :class="{ active: activeWhTab.reqTab === 'body' }" @click="activeWhTab.reqTab = 'body'">Body</button>
          </div>
          <div v-if="activeWhTab.reqTab === 'params'" class="pane-actions">
            <button type="button" class="mini-link-btn" @click="toggleWhParamsBulk">{{ activeWhTab.paramsBulk ? 'Key-Value' : 'Bulk Edit' }}</button>
            <button v-if="!activeWhTab.paramsBulk" type="button" class="mini-link-btn" @click="addWhParam">+ Param</button>
          </div>
          <div v-else-if="activeWhTab.reqTab === 'headers'" class="pane-actions">
            <button type="button" class="mini-link-btn" @click="toggleWhHeadersBulk">{{ activeWhTab.headersBulk ? 'Key-Value' : 'Bulk Edit' }}</button>
            <button v-if="!activeWhTab.headersBulk" type="button" class="mini-link-btn" @click="addWhHeader">+ Header</button>
          </div>
          <div v-else class="pane-actions">
            <button v-if="activeWhTab.bodyMode === 'raw'" type="button" class="mini-link-btn" @click="beautifyWhBody">Beautify JSON</button>
            <button v-else-if="activeWhTab.bodyMode === 'urlencoded'" type="button" class="mini-link-btn" @click="addWhFormRow">+ Field</button>
            <button v-else-if="activeWhTab.bodyMode === 'formdata'" type="button" class="mini-link-btn" @click="addWhFormDataRow">+ Field</button>
            <button v-else-if="activeWhTab.bodyMode === 'graphql'" type="button" class="mini-link-btn" @click="beautifyWhGraphqlVars">Beautify Vars</button>
            <button v-else-if="activeWhTab.bodyMode === 'binary' && activeWhTab.binaryFile" type="button" class="mini-link-btn" @click="clearWhBinaryFile">Hapus File</button>
          </div>
        </div>

        <!-- Params Tab (Editable Postman-style, synced 2-way with URL) -->
        <template v-if="activeWhTab.reqTab === 'params'">
          <div v-if="activeWhTab.paramsBulk" class="kv-bulk-wrap">
            <div class="kv-subbar">
              <span class="pane-meta">Format: <code>key=value</code> per baris (awali <code>//</code> untuk nonaktif). Otomatis encode ke URL.</span>
            </div>
            <textarea
              v-model="activeWhTab.paramsBulkText"
              class="code-textarea"
              style="min-height:440px;max-height:620px;border:none"
              spellcheck="false"
              placeholder="q=hello world&#10;page=1&#10;//debug=true"
              @input="applyWhParamsBulk"
            ></textarea>
          </div>
          <div v-else class="kv-editor" style="min-height:480px;max-height:660px">
            <div class="kv-subbar">
              <span class="pane-meta">Edit key/value asli (decoded) — otomatis ter-encode ke kolom URL di atas.</span>
            </div>
            <div class="kv-head">
              <span></span>
              <span>Key</span>
              <span>Value (Decoded)</span>
              <span></span>
            </div>
            <div v-for="(p, idx) in activeWhTab.paramRows" :key="idx" class="kv-row" :class="{ disabled: !p.enabled }">
              <input v-model="p.enabled" type="checkbox" title="Aktifkan/nonaktifkan param" @change="syncWhUrlFromParams" />
              <input v-model="p.key" class="tool-input mono kv-input" placeholder="Param Key (e.g. search)" @input="syncWhUrlFromParams" />
              <input v-model="p.value" class="tool-input mono kv-input" placeholder="Value (tanpa perlu URL-encode)" @input="syncWhUrlFromParams" />
              <button type="button" class="kv-del-btn" title="Hapus param" @click="removeWhParam(idx)">✕</button>
            </div>
            <button type="button" class="tool-btn kv-add-btn" @click="addWhParam">+ Tambah Param</button>
          </div>
        </template>

        <!-- Headers Tab (Editable Postman-style + Bulk Edit) -->
        <template v-else-if="activeWhTab.reqTab === 'headers'">
          <div v-if="activeWhTab.headersBulk" class="kv-bulk-wrap">
            <div class="kv-subbar">
              <span class="pane-meta">Format: <code>Key: Value</code> per baris (awali <code>//</code> untuk nonaktif).</span>
            </div>
            <textarea
              v-model="activeWhTab.headersBulkText"
              class="code-textarea"
              style="min-height:440px;max-height:620px;border:none"
              spellcheck="false"
              placeholder="Content-Type: application/json&#10;Authorization: Bearer token&#10;//X-Debug: 1"
              @input="applyWhHeadersBulk"
            ></textarea>
          </div>
          <div v-else class="kv-editor" style="min-height:480px;max-height:660px">
            <div class="kv-head">
              <span></span>
              <span>Header Key</span>
              <span>Value</span>
              <span></span>
            </div>
            <div v-for="(h, idx) in activeWhTab.headerRows" :key="idx" class="kv-row" :class="{ disabled: !h.enabled }">
              <input v-model="h.enabled" type="checkbox" title="Aktifkan/nonaktifkan header" />
              <input v-model="h.key" class="tool-input mono kv-input" placeholder="Header Key (e.g. Authorization)" />
              <input v-model="h.value" class="tool-input mono kv-input" placeholder="Value" />
              <button type="button" class="kv-del-btn" title="Hapus header" @click="removeWhHeader(idx)">✕</button>
            </div>
            <button type="button" class="tool-btn kv-add-btn" @click="addWhHeader">+ Tambah Header</button>
          </div>
        </template>

        <!-- Body Tab (Raw, x-www-form-urlencoded, form-data, Binary, GraphQL) -->
        <template v-else>
          <div class="kv-subbar" style="justify-content:space-between">
            <div class="segmented-control wh-body-modes">
              <button type="button" class="seg-btn" :class="{ active: activeWhTab.bodyMode === 'raw' }" @click="switchWhBodyMode('raw')">Raw</button>
              <button type="button" class="seg-btn" :class="{ active: activeWhTab.bodyMode === 'urlencoded' }" @click="switchWhBodyMode('urlencoded')">urlencoded ({{ whActiveFormCount }})</button>
              <button type="button" class="seg-btn" :class="{ active: activeWhTab.bodyMode === 'formdata' }" @click="switchWhBodyMode('formdata')">form-data ({{ whActiveFormDataCount }})</button>
              <button type="button" class="seg-btn" :class="{ active: activeWhTab.bodyMode === 'binary' }" @click="switchWhBodyMode('binary')">Binary</button>
              <button type="button" class="seg-btn" :class="{ active: activeWhTab.bodyMode === 'graphql' }" @click="switchWhBodyMode('graphql')">GraphQL</button>
            </div>
            <span v-if="['GET', 'HEAD'].includes(activeWhTab.method)" class="pane-meta" style="color:var(--accent-amber)">
              {{ activeWhTab.method }} tidak mengirim body saat Send
            </span>
          </div>

          <!-- Proxy file size limit hint (> 10 MB) -->
          <div
            v-if="activeWhTab.mode === 'proxy' && whProxyFileTooLarge"
            class="wh-proxy-file-hint"
          >
            <span>Ukuran file melebihi batas Proxy (maks 10 MB). Gunakan mode Direct untuk file besar.</span>
            <button type="button" class="mini-link-btn" @click="activeWhTab.mode = 'direct'">Pindah ke Direct</button>
          </div>

          <!-- 1. Raw (JSON / Text) -->
          <JsonCodeEditor
            v-if="activeWhTab.bodyMode === 'raw'"
            v-model="activeWhTab.body"
            highlight="auto"
            style="height:clamp(436px, 55vh, 616px)"
            placeholder='{"key":"value"}'
          />

          <!-- 2. x-www-form-urlencoded -->
          <div v-else-if="activeWhTab.bodyMode === 'urlencoded'" class="kv-editor" style="min-height:436px;max-height:616px">
            <div class="kv-head">
              <span></span>
              <span>Key</span>
              <span>Value (Decoded)</span>
              <span></span>
            </div>
            <div v-for="(f, idx) in activeWhTab.formRows" :key="idx" class="kv-row" :class="{ disabled: !f.enabled }">
              <input v-model="f.enabled" type="checkbox" title="Aktifkan/nonaktifkan field" />
              <input v-model="f.key" class="tool-input mono kv-input" placeholder="Field Key (e.g. grant_type)" />
              <input v-model="f.value" class="tool-input mono kv-input" placeholder="Value (otomatis URL-encode saat dikirim)" />
              <button type="button" class="kv-del-btn" title="Hapus field" @click="removeWhFormRow(idx)">✕</button>
            </div>
            <button type="button" class="tool-btn kv-add-btn" @click="addWhFormRow">+ Tambah Field</button>
          </div>

          <!-- 3. multipart/form-data (Text & File) -->
          <div v-else-if="activeWhTab.bodyMode === 'formdata'" class="kv-editor" style="min-height:436px;max-height:616px">
            <div class="kv-head kv-head-formdata">
              <span></span>
              <span>Key</span>
              <span>Tipe</span>
              <span>Value / File</span>
              <span></span>
            </div>
            <div v-for="(f, idx) in activeWhTab.formDataRows" :key="idx" class="kv-row kv-row-formdata" :class="{ disabled: !f.enabled }">
              <input v-model="f.enabled" type="checkbox" title="Aktifkan/nonaktifkan field" />
              <input v-model="f.key" class="tool-input mono kv-input" placeholder="Field Key (e.g. avatar)" />
              <select v-model="f.type" class="tool-select kv-type-select" @change="onWhFormDataTypeChange(f)">
                <option value="text">Text</option>
                <option value="file">File</option>
              </select>
              <input
                v-if="f.type === 'text'"
                v-model="f.value"
                class="tool-input mono kv-input"
                placeholder="Value"
              />
              <div v-else class="wh-file-cell">
                <label class="wh-file-pick-btn">
                  <span>{{ f.file ? f.file.name : 'Pilih File...' }}</span>
                  <input type="file" style="display:none" @change="onWhFormDataFileChange(f, $event)" />
                </label>
                <span v-if="f.file" class="pane-meta">{{ formatByteSize(f.file.size) }}</span>
                <button v-if="f.file" type="button" class="kv-del-btn" title="Hapus file" @click="f.file = null">✕</button>
              </div>
              <button type="button" class="kv-del-btn" title="Hapus field" @click="removeWhFormDataRow(idx)">✕</button>
            </div>
            <button type="button" class="tool-btn kv-add-btn" @click="addWhFormDataRow">+ Tambah Field</button>
          </div>

          <!-- 4. Binary File -->
          <div v-else-if="activeWhTab.bodyMode === 'binary'" class="wh-binary-wrap">
            <label
              class="dropzone-box wh-binary-drop"
              :class="{ dragging: whBinaryDragging }"
              @dragover.prevent="whBinaryDragging = true"
              @dragleave.prevent="whBinaryDragging = false"
              @drop.prevent="onWhBinaryDrop"
            >
              <input ref="whBinaryInputRef" type="file" style="display:none" @change="onWhBinaryChange" />
              <template v-if="activeWhTab.binaryFile">
                <div class="wh-binary-badge mono">BINARY FILE</div>
                <strong class="mono" style="font-size:0.95rem;word-break:break-all">{{ activeWhTab.binaryFile.name }}</strong>
                <span class="pane-meta">
                  {{ activeWhTab.binaryFile.type || 'application/octet-stream' }} • {{ formatByteSize(activeWhTab.binaryFile.size) }}
                </span>
                <div class="toolbar-group" style="margin-top:0.4rem">
                  <span class="tool-btn" style="padding:0.35rem 0.75rem;font-size:0.8rem">Ganti File</span>
                  <button type="button" class="tool-btn tool-btn-danger" style="padding:0.35rem 0.75rem;font-size:0.8rem" @click.prevent.stop="clearWhBinaryFile">Hapus</button>
                </div>
              </template>
              <template v-else>
                <strong>Klik atau seret file ke sini untuk Binary Body</strong>
                <span class="pane-meta">File dikirim langsung sebagai raw binary stream (Content-Type otomatis dari MIME file).</span>
              </template>
            </label>
          </div>

          <!-- 5. GraphQL (Query + Variables) -->
          <div v-else class="wh-graphql-wrap">
            <div class="wh-graphql-section">
              <div class="wh-graphql-label">
                <span>QUERY / MUTATION</span>
                <span class="pane-meta">Dikirim sebagai JSON <code>{ query, variables }</code></span>
              </div>
              <textarea
                v-model="activeWhTab.graphqlQuery"
                class="code-textarea wh-graphql-query"
                spellcheck="false"
                placeholder="query GetUser($id: ID!) {&#10;  user(id: $id) {&#10;    id&#10;    name&#10;  }&#10;}"
              ></textarea>
            </div>
            <div class="wh-graphql-section wh-graphql-vars">
              <div class="wh-graphql-label">
                <span>GRAPHQL VARIABLES (JSON)</span>
                <span class="pane-meta">Opsional</span>
              </div>
              <JsonCodeEditor
                v-model="activeWhTab.graphqlVariables"
                highlight="always"
                style="height:170px"
                placeholder='{"id": "123"}'
              />
            </div>
          </div>
        </template>
      </div>

      <!-- Response Pane -->
      <div class="editor-pane">
        <div class="pane-header">
          <div class="toolbar-group">
            <div class="segmented-control">
              <button type="button" class="seg-btn" :class="{ active: activeWhTab.resTab === 'body' }" @click="activeWhTab.resTab = 'body'">Response Body</button>
              <button type="button" class="seg-btn" :class="{ active: activeWhTab.resTab === 'headers' }" @click="activeWhTab.resTab = 'headers'">Headers ({{ activeWhTab.resHeaders.length }})</button>
            </div>
            <span v-if="activeWhTab.status" class="mono" :style="whStatusBadgeStyle">
              {{ activeWhTab.status }} • {{ activeWhTab.duration }}ms • {{ activeWhTab.resSize }}
            </span>
          </div>
          <button type="button" class="mini-link-btn" :disabled="!activeWhTab.response" @click="copyText(activeWhTab.response, 'Response disalin!')">Copy</button>
        </div>

        <JsonCodeView
          v-if="activeWhTab.resTab === 'body'"
          :value="activeWhTab.response"
          highlight="auto"
          style="min-height:clamp(480px, 60vh, 660px);max-height:700px"
          placeholder="Response body akan tampil di sini..."
        />
        <div v-else style="padding:0.85rem;overflow:auto;min-height:480px;max-height:660px">
          <table v-if="activeWhTab.resHeaders.length" class="tool-table">
            <thead><tr><th>Header</th><th>Value</th></tr></thead>
            <tbody>
              <tr v-for="(h, i) in activeWhTab.resHeaders" :key="i">
                <td class="mono" style="color:var(--accent-cyan);white-space:nowrap">{{ h[0] }}</td>
                <td class="mono" style="word-break:break-all">{{ h[1] }}</td>
              </tr>
            </tbody>
          </table>
          <span v-else class="pane-meta">Belum ada response headers.</span>
        </div>
      </div>
    </div>
    </template>
  </section>
</template>

<script setup>
import { ref, reactive, computed, watch, nextTick, onMounted, onUnmounted } from 'vue';
import JsonCodeView from './JsonCodeView.vue';
import JsonCodeEditor from './JsonCodeEditor.vue';
import { useToolCopy } from './useToolCopy';
import { API_BASE } from '../../config/api';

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
onUnmounted(() => {
  if (tickTimer) clearInterval(tickTimer);
  whAbortMap.forEach(({ controller, slowTimer }) => {
    clearTimeout(slowTimer);
    controller.abort();
  });
  whAbortMap.clear();
});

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

/* ---- Shared URL Query Helpers (2-way sync decoded <-> URL-encoded) ---- */
const extractQueryEntries = (rawUrl) => {
  const str = (rawUrl || '').trim();
  if (!str) return [];
  const hashIdx = str.indexOf('#');
  const beforeHash = hashIdx >= 0 ? str.slice(0, hashIdx) : str;
  const qIdx = beforeHash.indexOf('?');
  if (qIdx < 0) return [];
  const qs = beforeHash.slice(qIdx + 1);
  if (!qs) return [];
  return [...new URLSearchParams(qs).entries()];
};

const buildUrlWithParams = (rawUrl, rows) => {
  const str = rawUrl || '';
  const hashIdx = str.indexOf('#');
  const hash = hashIdx >= 0 ? str.slice(hashIdx) : '';
  const beforeHash = hashIdx >= 0 ? str.slice(0, hashIdx) : str;
  const qIdx = beforeHash.indexOf('?');
  const base = qIdx >= 0 ? beforeHash.slice(0, qIdx) : beforeHash;

  const encodedPairs = rows
    .filter((r) => r.enabled && (r.key !== '' || r.value !== ''))
    .map((r) => `${encodeURIComponent(r.key)}=${encodeURIComponent(r.value)}`);

  if (!encodedPairs.length) return `${base}${hash}`;
  return `${base}?${encodedPairs.join('&')}${hash}`;
};

/* ---- 2. HTTP Header Parser & Editor ---- */
const rawHeaders = ref('');
const headerEditRows = ref([{ name: '', value: '' }]);
let isSyncingRawHeaders = false;

const activeParsedHeaders = computed(() =>
  headerEditRows.value.filter((h) => h.name.trim() !== '')
);

watch(rawHeaders, (val) => {
  if (isSyncingRawHeaders) return;
  const rows = val
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.includes(':'))
    .map((l) => {
      const idx = l.indexOf(':');
      return { name: l.slice(0, idx).trim(), value: l.slice(idx + 1).trim() };
    });
  headerEditRows.value = rows.length ? rows : [{ name: '', value: '' }];
});

const syncRawFromHeaderRows = () => {
  isSyncingRawHeaders = true;
  const lines = rawHeaders.value.split(/\r?\n/);
  const prefixLines = [];
  for (const line of lines) {
    if (line.trim() && !line.includes(':')) prefixLines.push(line);
    else if (line.includes(':')) break;
  }
  const headerLines = headerEditRows.value
    .filter((h) => h.name.trim() !== '' || h.value.trim() !== '')
    .map((h) => `${h.name.trim()}: ${h.value}`);
  rawHeaders.value = [...prefixLines, ...headerLines].join('\n');
  nextTick(() => { isSyncingRawHeaders = false; });
};

const addParsedHeaderRow = () => {
  headerEditRows.value.push({ name: '', value: '' });
};

const removeParsedHeaderRow = (idx) => {
  headerEditRows.value.splice(idx, 1);
  if (!headerEditRows.value.length) headerEditRows.value.push({ name: '', value: '' });
  syncRawFromHeaderRows();
};

const clearRawHeaders = () => {
  rawHeaders.value = '';
  headerEditRows.value = [{ name: '', value: '' }];
};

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

/* ---- 4. URL Parser & Editable Query Builder ---- */
const urlInput = ref('');
const urlParamRows = ref([{ enabled: true, key: '', value: '' }]);
let isSyncingUrlParser = false;

const urlActiveParamCount = computed(() =>
  urlParamRows.value.filter((p) => p.enabled && (p.key !== '' || p.value !== '')).length
);

const urlParsed = computed(() => {
  if (!urlInput.value.trim()) return {};
  try {
    const u = new URL(urlInput.value.trim());
    return { ok: true, protocol: u.protocol, hostname: u.hostname, port: u.port, pathname: u.pathname, hash: u.hash, origin: u.origin, params: [...u.searchParams.entries()] };
  } catch (e) { return { error: `URL tidak valid: ${e.message}` }; }
});

watch(urlInput, (newUrl) => {
  if (isSyncingUrlParser) return;
  const entries = extractQueryEntries(newUrl);
  const disabledRows = urlParamRows.value.filter((r) => !r.enabled && (r.key !== '' || r.value !== ''));
  const nextRows = [
    ...entries.map(([key, value]) => ({ enabled: true, key, value })),
    ...disabledRows,
  ];
  urlParamRows.value = nextRows.length ? nextRows : [{ enabled: true, key: '', value: '' }];
});

const syncUrlParserFromParams = () => {
  isSyncingUrlParser = true;
  urlInput.value = buildUrlWithParams(urlInput.value, urlParamRows.value);
  nextTick(() => { isSyncingUrlParser = false; });
};

const addUrlParamRow = () => {
  urlParamRows.value.push({ enabled: true, key: '', value: '' });
};

const removeUrlParamRow = (idx) => {
  urlParamRows.value.splice(idx, 1);
  if (!urlParamRows.value.length) urlParamRows.value.push({ enabled: true, key: '', value: '' });
  syncUrlParserFromParams();
};

const clearUrlParser = () => {
  urlInput.value = '';
  urlParamRows.value = [{ enabled: true, key: '', value: '' }];
};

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

/* ---- 9. HTTP Client / Webhook Tester (Postman-style Multi-Tab + Auto Import cURL + gRPC) ---- */
const API_PROXY_URL = `${API_BASE}/v1/proxy`;
const API_GRPC_REFLECT_URL = `${API_BASE}/v1/grpc/reflect`;
const API_GRPC_INVOKE_URL = `${API_BASE}/v1/grpc/invoke`;
const MAX_PROXY_BODY_BYTES = 10 * 1024 * 1024; // 10 MB
let whTabSeq = 1;

const createWhTab = (overrides = {}) => ({
  id: whTabSeq++,
  name: '',
  protocol: 'http',
  mode: 'proxy',
  followRedirects: true,
  method: 'GET',
  url: '',
  paramRows: [{ enabled: true, key: '', value: '' }],
  paramsBulk: false,
  paramsBulkText: '',
  headerRows: [{ enabled: true, key: '', value: '' }],
  headersBulk: false,
  headersBulkText: '',
  bodyMode: 'raw',
  body: '',
  formRows: [{ enabled: true, key: '', value: '' }],
  formDataRows: [{ enabled: true, key: '', type: 'text', value: '', file: null }],
  binaryFile: null,
  graphqlQuery: '',
  graphqlVariables: '',
  grpcTarget: '',
  grpcTls: true,
  grpcProto: '',
  grpcServices: [],
  grpcSelectedMethod: '',
  grpcBody: '{}',
  grpcMetadataRows: [{ enabled: true, key: '', value: '' }],
  grpcReqTab: 'message',
  grpcResTrailers: [],
  grpcReflecting: false,
  reqTab: 'params',
  resTab: 'body',
  response: '',
  resHeaders: [],
  status: '',
  statusCode: 0,
  duration: 0,
  resSize: '',
  loading: false,
  canCancel: false,
  showCurlImport: false,
  curlPaste: '',
  ...overrides,
});

const whAbortMap = new Map();

const whTabs = ref([createWhTab()]);
const activeWhTabId = ref(whTabs.value[0].id);
const activeWhTab = computed(() =>
  whTabs.value.find((t) => t.id === activeWhTabId.value) || whTabs.value[0]
);
const editingWhTabId = ref(null);
const whTabRenameInput = ref(null);
const whCurlTextareaRef = ref(null);
const whBinaryInputRef = ref(null);
const whBinaryDragging = ref(false);

const whMethodColor = (method) => {
  switch ((method || '').toUpperCase()) {
    case 'GET': return '#10b981';
    case 'POST': return '#f59e0b';
    case 'PUT': return '#38bdf8';
    case 'PATCH': return '#a78bfa';
    case 'DELETE': return '#f87171';
    default: return '#94a3b8';
  }
};

const getWhTabLabel = (tab, idx) => {
  if (tab.name && tab.name.trim()) return tab.name.trim();
  if (tab.protocol === 'grpc') {
    if (tab.grpcSelectedMethod) {
      const [, method] = tab.grpcSelectedMethod.split('::');
      if (method) return method;
    }
    if (tab.grpcTarget.trim()) return tab.grpcTarget.trim();
    return `gRPC ${idx + 1}`;
  }
  const raw = (tab.url || '').trim();
  if (raw) {
    try {
      const u = new URL(raw);
      return u.pathname && u.pathname !== '/' ? `${u.hostname}${u.pathname}` : u.hostname;
    } catch {
      return raw.replace(/^https?:\/\//i, '');
    }
  }
  return `Request ${idx + 1}`;
};

const getWhTabTooltip = (tab, idx) => {
  const title = getWhTabLabel(tab, idx);
  if (tab.protocol === 'grpc') {
    return `gRPC ${tab.grpcTarget.trim() || title} — klik ganda untuk ubah nama tab`;
  }
  return `${tab.method} ${tab.url.trim() || title} — klik ganda untuk ubah nama tab`;
};

const selectWhTab = (id) => {
  if (editingWhTabId.value && editingWhTabId.value !== id) {
    editingWhTabId.value = null;
  }
  activeWhTabId.value = id;
};

const addWhTab = ({ openCurl = false, protocol = 'http' } = {}) => {
  const cur = activeWhTab.value;
  const next = createWhTab({
    protocol,
    mode: cur.mode,
    followRedirects: cur.followRedirects,
    showCurlImport: protocol === 'http' ? openCurl : false,
  });
  whTabs.value.push(next);
  activeWhTabId.value = next.id;
  if (protocol === 'http' && openCurl) {
    nextTick(() => {
      whCurlTextareaRef.value?.focus();
    });
  }
};

const duplicateWhTab = (tab) => {
  const cloneRows = (rows) => rows.map((r) => ({ ...r }));
  const dup = createWhTab({
    name: tab.name ? `${tab.name} (copy)` : '',
    protocol: tab.protocol,
    mode: tab.mode,
    followRedirects: tab.followRedirects,
    method: tab.method,
    url: tab.url,
    paramRows: cloneRows(tab.paramRows),
    paramsBulk: tab.paramsBulk,
    paramsBulkText: tab.paramsBulkText,
    headerRows: cloneRows(tab.headerRows),
    headersBulk: tab.headersBulk,
    headersBulkText: tab.headersBulkText,
    bodyMode: tab.bodyMode,
    body: tab.body,
    formRows: cloneRows(tab.formRows),
    formDataRows: tab.formDataRows.map((r) => ({ ...r })),
    binaryFile: tab.binaryFile,
    graphqlQuery: tab.graphqlQuery,
    graphqlVariables: tab.graphqlVariables,
    grpcTarget: tab.grpcTarget,
    grpcTls: tab.grpcTls,
    grpcProto: tab.grpcProto,
    grpcServices: JSON.parse(JSON.stringify(tab.grpcServices || [])),
    grpcSelectedMethod: tab.grpcSelectedMethod,
    grpcBody: tab.grpcBody,
    grpcMetadataRows: cloneRows(tab.grpcMetadataRows),
    grpcReqTab: tab.grpcReqTab,
    reqTab: tab.reqTab,
  });
  const idx = whTabs.value.findIndex((t) => t.id === tab.id);
  whTabs.value.splice(idx + 1, 0, dup);
  activeWhTabId.value = dup.id;
  toastStore.showToast('Tab request diduplikasi!');
};

const closeWhTab = (id) => {
  const inflight = whAbortMap.get(id);
  if (inflight) {
    clearTimeout(inflight.slowTimer);
    inflight.controller.abort();
    whAbortMap.delete(id);
  }
  if (whTabs.value.length <= 1) {
    clearWebhook();
    return;
  }
  const idx = whTabs.value.findIndex((t) => t.id === id);
  if (idx === -1) return;
  whTabs.value.splice(idx, 1);
  if (activeWhTabId.value === id) {
    activeWhTabId.value = whTabs.value[Math.max(0, idx - 1)].id;
  }
  if (editingWhTabId.value === id) {
    editingWhTabId.value = null;
  }
};

const startRenameWhTab = (id) => {
  activeWhTabId.value = id;
  editingWhTabId.value = id;
  nextTick(() => {
    const el = Array.isArray(whTabRenameInput.value) ? whTabRenameInput.value[0] : whTabRenameInput.value;
    el?.focus();
    el?.select();
  });
};

const finishRenameWhTab = () => {
  editingWhTabId.value = null;
};

const buildGraphqlPayload = (tab) => {
  const query = tab.graphqlQuery || '';
  const varsRaw = (tab.graphqlVariables || '').trim();
  if (!query.trim() && !varsRaw) return { ok: true, body: '' };
  const payload = { query };
  if (varsRaw) {
    try {
      payload.variables = JSON.parse(varsRaw);
    } catch (err) {
      return { ok: false, error: `GraphQL Variables bukan JSON valid: ${err.message}` };
    }
  }
  return { ok: true, body: JSON.stringify(payload) };
};

const getEffectiveBody = (tab) => {
  if (tab.bodyMode === 'urlencoded') {
    const sp = new URLSearchParams();
    tab.formRows.forEach((f) => {
      if (f.enabled && (f.key !== '' || f.value !== '')) sp.append(f.key, f.value);
    });
    return sp.toString();
  }
  if (tab.bodyMode === 'graphql') {
    const res = buildGraphqlPayload(tab);
    return res.ok ? res.body : '';
  }
  return tab.body;
};

const whActiveParamCount = computed(() =>
  activeWhTab.value.paramRows.filter((p) => p.enabled && (p.key !== '' || p.value !== '')).length
);
const whActiveHeaderCount = computed(() =>
  activeWhTab.value.headerRows.filter((h) => h.enabled && h.key.trim() !== '').length
);
const whActiveFormCount = computed(() =>
  activeWhTab.value.formRows.filter((f) => f.enabled && (f.key !== '' || f.value !== '')).length
);
const whActiveFormDataCount = computed(() =>
  activeWhTab.value.formDataRows.filter((f) => f.enabled && f.key.trim() !== '').length
);
const grpcActiveMetaCount = computed(() =>
  activeWhTab.value.grpcMetadataRows.filter((m) => m.enabled && m.key.trim() !== '').length
);
const whProxyFileTooLarge = computed(() => {
  const tab = activeWhTab.value;
  if (tab.bodyMode === 'binary') {
    return Boolean(tab.binaryFile && tab.binaryFile.size > MAX_PROXY_BODY_BYTES);
  }
  if (tab.bodyMode === 'formdata') {
    const totalBytes = tab.formDataRows.reduce((sum, r) => {
      if (!r.enabled || !r.key.trim()) return sum;
      return sum + (r.type === 'file' && r.file ? r.file.size : r.value.length);
    }, 0);
    return totalBytes > MAX_PROXY_BODY_BYTES;
  }
  return false;
});

const uint8ToBase64 = (bytes) => {
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
};

const buildMultipartBytes = async (activeRows) => {
  const boundary = `----ideboxFormBoundary${Math.random().toString(36).slice(2, 12)}`;
  const enc = new TextEncoder();
  const chunks = [];
  let totalLength = 0;
  const pushBytes = (arr) => {
    chunks.push(arr);
    totalLength += arr.length;
  };

  for (const r of activeRows) {
    const safeName = r.key.trim().replace(/"/g, '\\"');
    if (r.type === 'file') {
      if (!r.file) continue;
      const safeFile = r.file.name.replace(/"/g, '\\"');
      const mime = r.file.type || 'application/octet-stream';
      pushBytes(
        enc.encode(
          `--${boundary}\r\nContent-Disposition: form-data; name="${safeName}"; filename="${safeFile}"\r\nContent-Type: ${mime}\r\n\r\n`
        )
      );
      pushBytes(new Uint8Array(await r.file.arrayBuffer()));
      pushBytes(enc.encode('\r\n'));
    } else {
      pushBytes(
        enc.encode(`--${boundary}\r\nContent-Disposition: form-data; name="${safeName}"\r\n\r\n${r.value}\r\n`)
      );
    }
  }
  pushBytes(enc.encode(`--${boundary}--\r\n`));

  const merged = new Uint8Array(totalLength);
  let offset = 0;
  for (const c of chunks) {
    merged.set(c, offset);
    offset += c.length;
  }
  return { boundary, bytes: merged };
};

const onWhUrlInput = () => {
  const tab = activeWhTab.value;
  const entries = extractQueryEntries(tab.url);
  const disabledRows = tab.paramRows.filter((r) => !r.enabled && (r.key !== '' || r.value !== ''));
  const nextRows = [
    ...entries.map(([key, value]) => ({ enabled: true, key, value })),
    ...disabledRows,
  ];
  tab.paramRows = nextRows.length ? nextRows : [{ enabled: true, key: '', value: '' }];
  if (tab.paramsBulk) {
    tab.paramsBulkText = serializeKvBulk(tab.paramRows, '=');
  }
};

const syncWhUrlFromParams = () => {
  const tab = activeWhTab.value;
  tab.url = buildUrlWithParams(tab.url, tab.paramRows);
};

const addWhParam = () => {
  activeWhTab.value.paramRows.push({ enabled: true, key: '', value: '' });
};

const removeWhParam = (idx) => {
  const tab = activeWhTab.value;
  tab.paramRows.splice(idx, 1);
  if (!tab.paramRows.length) tab.paramRows.push({ enabled: true, key: '', value: '' });
  syncWhUrlFromParams();
};

const serializeKvBulk = (rows, sep) =>
  rows
    .filter((r) => r.key !== '' || r.value !== '')
    .map((r) => `${r.enabled ? '' : '//'}${r.key}${sep}${r.value}`)
    .join('\n');

const parseKvBulk = (text, sep) => {
  const rows = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const enabled = !line.startsWith('//');
      const clean = enabled ? line : line.slice(2).trim();
      const idx = clean.indexOf(sep);
      if (idx === -1) {
        const alt = sep === '=' ? ':' : '=';
        const altIdx = clean.indexOf(alt);
        if (altIdx === -1) return { enabled, key: clean, value: '' };
        return { enabled, key: clean.slice(0, altIdx).trim(), value: clean.slice(altIdx + 1).trim() };
      }
      return {
        enabled,
        key: sep === ':' ? clean.slice(0, idx).trim() : clean.slice(0, idx),
        value: sep === ':' ? clean.slice(idx + 1).trim() : clean.slice(idx + 1),
      };
    });
  return rows.length ? rows : [{ enabled: true, key: '', value: '' }];
};

const toggleWhParamsBulk = () => {
  const tab = activeWhTab.value;
  if (!tab.paramsBulk) {
    tab.paramsBulkText = serializeKvBulk(tab.paramRows, '=');
  }
  tab.paramsBulk = !tab.paramsBulk;
};

const applyWhParamsBulk = () => {
  const tab = activeWhTab.value;
  tab.paramRows = parseKvBulk(tab.paramsBulkText, '=');
  syncWhUrlFromParams();
};

const toggleWhHeadersBulk = () => {
  const tab = activeWhTab.value;
  if (!tab.headersBulk) {
    tab.headersBulkText = serializeKvBulk(tab.headerRows, ': ');
  }
  tab.headersBulk = !tab.headersBulk;
};

const applyWhHeadersBulk = () => {
  const tab = activeWhTab.value;
  tab.headerRows = parseKvBulk(tab.headersBulkText, ':');
};

const addWhHeader = () => {
  activeWhTab.value.headerRows.push({ enabled: true, key: '', value: '' });
};

const removeWhHeader = (idx) => {
  const tab = activeWhTab.value;
  tab.headerRows.splice(idx, 1);
  if (!tab.headerRows.length) tab.headerRows.push({ enabled: true, key: '', value: '' });
};

const addWhFormRow = () => {
  activeWhTab.value.formRows.push({ enabled: true, key: '', value: '' });
};

const removeWhFormRow = (idx) => {
  const tab = activeWhTab.value;
  tab.formRows.splice(idx, 1);
  if (!tab.formRows.length) tab.formRows.push({ enabled: true, key: '', value: '' });
};

const addWhFormDataRow = () => {
  activeWhTab.value.formDataRows.push({ enabled: true, key: '', type: 'text', value: '', file: null });
};

const removeWhFormDataRow = (idx) => {
  const tab = activeWhTab.value;
  tab.formDataRows.splice(idx, 1);
  if (!tab.formDataRows.length) {
    tab.formDataRows.push({ enabled: true, key: '', type: 'text', value: '', file: null });
  }
};

const onWhFormDataTypeChange = (row) => {
  if (row.type === 'text') row.file = null;
  else row.value = '';
};

const onWhFormDataFileChange = (row, e) => {
  const file = e.target.files?.[0] || null;
  row.file = file;
  e.target.value = '';
};

const onWhBinaryChange = (e) => {
  const file = e.target.files?.[0] || null;
  if (file) activeWhTab.value.binaryFile = file;
  e.target.value = '';
};

const onWhBinaryDrop = (e) => {
  whBinaryDragging.value = false;
  const file = e.dataTransfer?.files?.[0] || null;
  if (file) activeWhTab.value.binaryFile = file;
};

const clearWhBinaryFile = () => {
  activeWhTab.value.binaryFile = null;
  if (whBinaryInputRef.value) whBinaryInputRef.value.value = '';
};

const switchWhBodyMode = (mode) => {
  const tab = activeWhTab.value;
  if (tab.bodyMode === mode) return;
  if (mode === 'urlencoded' && tab.bodyMode === 'raw') {
    const raw = tab.body.trim();
    if (raw && !raw.startsWith('{') && !raw.startsWith('[')) {
      const entries = [...new URLSearchParams(raw).entries()];
      if (entries.length) {
        tab.formRows = entries.map(([key, value]) => ({ enabled: true, key, value }));
      }
    }
  } else if (mode === 'raw' && tab.bodyMode === 'urlencoded') {
    const serialized = getEffectiveBody(tab);
    if (serialized) tab.body = serialized;
  }
  tab.bodyMode = mode;
};

const whStatusBadgeStyle = computed(() => {
  const code = activeWhTab.value.statusCode;
  const isSuccess = code >= 200 && code < 300;
  const isRedirect = code >= 300 && code < 400;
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

const beautifyWhBody = () => {
  const tab = activeWhTab.value;
  try { tab.body = JSON.stringify(JSON.parse(tab.body), null, 2); }
  catch { toastStore.showToast('Body bukan JSON valid.'); }
};

const beautifyWhGraphqlVars = () => {
  const tab = activeWhTab.value;
  if (!tab.graphqlVariables.trim()) return;
  try { tab.graphqlVariables = JSON.stringify(JSON.parse(tab.graphqlVariables), null, 2); }
  catch { toastStore.showToast('GraphQL Variables bukan JSON valid.'); }
};

const clearWebhook = () => {
  const tab = activeWhTab.value;
  tab.name = '';
  tab.method = 'GET';
  tab.paramRows = [{ enabled: true, key: '', value: '' }];
  tab.paramsBulkText = '';
  tab.url = '';
  tab.headerRows = [{ enabled: true, key: '', value: '' }];
  tab.headersBulkText = '';
  tab.bodyMode = 'raw';
  tab.body = '';
  tab.formRows = [{ enabled: true, key: '', value: '' }];
  tab.formDataRows = [{ enabled: true, key: '', type: 'text', value: '', file: null }];
  tab.binaryFile = null;
  tab.graphqlQuery = '';
  tab.graphqlVariables = '';
  tab.grpcTarget = '';
  tab.grpcProto = '';
  tab.grpcServices = [];
  tab.grpcSelectedMethod = '';
  tab.grpcBody = '{}';
  tab.grpcMetadataRows = [{ enabled: true, key: '', value: '' }];
  tab.grpcResTrailers = [];
  tab.response = '';
  tab.resHeaders = [];
  tab.status = '';
  tab.statusCode = 0;
  tab.duration = 0;
  tab.resSize = '';
  tab.curlPaste = '';
};

const addGrpcMetaRow = () => {
  activeWhTab.value.grpcMetadataRows.push({ enabled: true, key: '', value: '' });
};

const removeGrpcMetaRow = (idx) => {
  const tab = activeWhTab.value;
  tab.grpcMetadataRows.splice(idx, 1);
  if (!tab.grpcMetadataRows.length) {
    tab.grpcMetadataRows.push({ enabled: true, key: '', value: '' });
  }
};

const beautifyGrpcBody = () => {
  const tab = activeWhTab.value;
  if (!tab.grpcBody.trim()) return;
  try { tab.grpcBody = JSON.stringify(JSON.parse(tab.grpcBody), null, 2); }
  catch { toastStore.showToast('gRPC Message bukan JSON valid.'); }
};

const onGrpcProtoFileUpload = async (e) => {
  const file = e.target.files?.[0];
  e.target.value = '';
  if (!file) return;
  activeWhTab.value.grpcProto = await file.text();
  await reflectGrpc({ useProto: true });
};

const onGrpcMethodChange = () => {
  const tab = activeWhTab.value;
  if (!tab.grpcSelectedMethod) return;
  const [svcName, methodName] = tab.grpcSelectedMethod.split('::');
  const svc = tab.grpcServices.find((s) => s.name === svcName);
  const method = svc?.methods?.find((m) => m.name === methodName);
  if (method?.sample_request) {
    tab.grpcBody = JSON.stringify(method.sample_request, null, 2);
  }
};

const collectGrpcMetadata = (tab) => {
  const meta = {};
  tab.grpcMetadataRows.forEach((m) => {
    if (m.enabled && m.key.trim()) meta[m.key.trim()] = m.value;
  });
  return meta;
};

const reflectGrpc = async ({ useProto = null } = {}) => {
  const tab = activeWhTab.value;
  const shouldUseProto = useProto === null ? Boolean(tab.grpcProto.trim()) : useProto;
  if (shouldUseProto && !tab.grpcProto.trim()) {
    toastStore.showToast('Isi atau upload file .proto terlebih dahulu.');
    return;
  }
  if (!shouldUseProto && !tab.grpcTarget.trim()) {
    toastStore.showToast('Isi target host:port gRPC terlebih dahulu.');
    return;
  }

  tab.grpcReflecting = true;
  try {
    const payload = {
      target: tab.grpcTarget.trim(),
      tls: tab.grpcTls,
      metadata: collectGrpcMetadata(tab),
    };
    if (shouldUseProto) {
      payload.proto = tab.grpcProto;
    }

    const res = await fetch(API_GRPC_REFLECT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      tab.statusCode = res.status;
      tab.status = `Reflect Error (${res.status})`;
      tab.response = data.error || `Gagal memuat gRPC schema (HTTP ${res.status})`;
      toastStore.showToast('Gagal memuat gRPC methods.');
      return;
    }

    tab.grpcServices = Array.isArray(data.services) ? data.services : [];
    const firstUnary = tab.grpcServices
      .flatMap((s) => s.methods.map((m) => ({ svc: s.name, m })))
      .find(({ m }) => !m.client_streaming && !m.server_streaming);

    if (firstUnary) {
      tab.grpcSelectedMethod = `${firstUnary.svc}::${firstUnary.m.name}`;
      tab.grpcBody = JSON.stringify(firstUnary.m.sample_request || {}, null, 2);
    } else {
      tab.grpcSelectedMethod = '';
    }

    const totalMethods = tab.grpcServices.reduce((n, s) => n + s.methods.length, 0);
    toastStore.showToast(
      `Berhasil memuat ${totalMethods} method dari ${data.source === 'proto' ? '.proto' : 'Server Reflection'}!`
    );
  } catch (e) {
    tab.statusCode = 0;
    tab.status = 'Network Error';
    tab.response = `Gagal menghubungi ${API_GRPC_REFLECT_URL}: ${e.message}`;
  } finally {
    tab.grpcReflecting = false;
  }
};

const sendGrpc = async () => {
  const tab = activeWhTab.value;
  if (tab.loading) return;
  if (!tab.grpcTarget.trim()) {
    toastStore.showToast('Isi target host:port gRPC terlebih dahulu.');
    return;
  }
  if (!tab.grpcSelectedMethod) {
    toastStore.showToast('Pilih gRPC method terlebih dahulu (klik Load Methods).');
    return;
  }

  let parsedBody = {};
  const rawBody = (tab.grpcBody || '').trim();
  if (rawBody) {
    try {
      parsedBody = JSON.parse(rawBody);
    } catch (err) {
      tab.statusCode = 0;
      tab.status = 'Invalid JSON';
      tab.duration = 0;
      tab.resSize = '0 B';
      tab.response = `Request Message bukan JSON valid: ${err.message}`;
      toastStore.showToast('Request Message bukan JSON valid.');
      return;
    }
  }

  const [service, method] = tab.grpcSelectedMethod.split('::');
  tab.loading = true;
  tab.canCancel = false;
  tab.response = '';
  tab.resHeaders = [];
  tab.grpcResTrailers = [];
  const start = performance.now();
  const controller = new AbortController();
  const slowTimer = setTimeout(() => {
    if (tab.loading) tab.canCancel = true;
  }, 3000);
  whAbortMap.set(tab.id, { controller, slowTimer });

  try {
    const payload = {
      target: tab.grpcTarget.trim(),
      tls: tab.grpcTls,
      service,
      method,
      metadata: collectGrpcMetadata(tab),
      body: parsedBody,
    };
    if (tab.grpcProto.trim()) {
      payload.proto = tab.grpcProto;
    }

    const res = await fetch(API_GRPC_INVOKE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      tab.statusCode = res.status;
      tab.status = `gRPC Proxy Error (${res.status})`;
      tab.duration = Math.round(performance.now() - start);
      tab.resSize = '0 B';
      tab.response = data.error || `Gagal memanggil gRPC (HTTP ${res.status})`;
      return;
    }

    const ok = data.grpc_status === 0;
    tab.statusCode = ok ? 200 : 500;
    tab.status = `${data.grpc_status} ${data.grpc_status_name || ''}`.trim();
    tab.duration = data.duration_ms ?? Math.round(performance.now() - start);
    tab.resSize = formatByteSize(data.size_bytes ?? 0);
    tab.resHeaders = Array.isArray(data.headers) ? data.headers : [];
    tab.grpcResTrailers = Array.isArray(data.trailers) ? data.trailers : [];

    if (!ok && data.grpc_message) {
      tab.response = JSON.stringify(
        {
          grpc_status: data.grpc_status,
          grpc_status_name: data.grpc_status_name,
          grpc_message: data.grpc_message,
          body: data.body,
        },
        null,
        2
      );
    } else if (typeof data.body === 'string') {
      tab.response = data.body;
    } else {
      tab.response = JSON.stringify(data.body ?? {}, null, 2);
    }
  } catch (e) {
    if (e?.name === 'AbortError') {
      tab.statusCode = 0;
      tab.status = 'Cancelled';
      tab.duration = Math.round(performance.now() - start);
      tab.resSize = '0 B';
      tab.response = 'Request gRPC dibatalkan oleh pengguna.';
      toastStore.showToast('Request dibatalkan.');
      return;
    }
    tab.statusCode = 0;
    tab.status = 'gRPC Network Error';
    tab.duration = Math.round(performance.now() - start);
    tab.resSize = '0 B';
    tab.response = `Gagal menghubungi ${API_GRPC_INVOKE_URL}: ${e.message}`;
  } finally {
    clearTimeout(slowTimer);
    if (whAbortMap.get(tab.id)?.controller === controller) {
      whAbortMap.delete(tab.id);
    }
    tab.canCancel = false;
    tab.loading = false;
  }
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
  const tab = activeWhTab.value;
  const txt = (rawCmd || '').trim();
  if (!txt) return;
  const tokens = tokenizeShell(txt);
  let method = '';
  let url = '';
  const headers = [];
  const dataParts = [];
  const formDataParts = [];
  let hasUrlencodeFlag = false;
  let hasBinaryFileFlag = false;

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
    } else if (t === '-F' || t === '--form') {
      const part = tokens[++i] || '';
      const eqIdx = part.indexOf('=');
      if (eqIdx > 0) {
        const key = part.slice(0, eqIdx).trim();
        const rawVal = part.slice(eqIdx + 1);
        const isFile = rawVal.startsWith('@');
        formDataParts.push({
          enabled: true,
          key,
          type: isFile ? 'file' : 'text',
          value: isFile ? '' : rawVal,
          file: null,
        });
      }
    } else if (['-d', '--data', '--data-raw', '--data-binary', '--data-urlencode'].includes(t)) {
      const val = tokens[++i] || '';
      if (t === '--data-binary' && val.startsWith('@')) {
        hasBinaryFileFlag = true;
      } else {
        if (t === '--data-urlencode') hasUrlencodeFlag = true;
        dataParts.push(val);
      }
    } else if (t === '-L' || t === '--location') {
      tab.followRedirects = true;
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

  const hasAnyBody = Boolean(dataParts.length || formDataParts.length || hasBinaryFileFlag);
  tab.method = method || (hasAnyBody ? 'POST' : 'GET');
  tab.url = url;
  const parsedUrlEntries = extractQueryEntries(url);
  tab.paramRows = parsedUrlEntries.length
    ? parsedUrlEntries.map(([key, value]) => ({ enabled: true, key, value }))
    : [{ enabled: true, key: '', value: '' }];
  tab.headerRows = headers.length ? headers : [{ enabled: true, key: '', value: '' }];
  if (tab.paramsBulk) tab.paramsBulkText = serializeKvBulk(tab.paramRows, '=');
  if (tab.headersBulk) tab.headersBulkText = serializeKvBulk(tab.headerRows, ': ');

  const combinedBody = dataParts.join('&');
  const ctHeader = headers.find((h) => h.key.toLowerCase() === 'content-type')?.value?.toLowerCase() || '';
  const isUrlencodedBody = combinedBody && (ctHeader.includes('application/x-www-form-urlencoded') || hasUrlencodeFlag);

  tab.binaryFile = null;
  tab.graphqlQuery = '';
  tab.graphqlVariables = '';

  if (formDataParts.length) {
    tab.bodyMode = 'formdata';
    tab.formDataRows = formDataParts;
    tab.formRows = [{ enabled: true, key: '', value: '' }];
    tab.body = '';
  } else if (hasBinaryFileFlag) {
    tab.bodyMode = 'binary';
    tab.formDataRows = [{ enabled: true, key: '', type: 'text', value: '', file: null }];
    tab.formRows = [{ enabled: true, key: '', value: '' }];
    tab.body = '';
  } else if (isUrlencodedBody) {
    tab.bodyMode = 'urlencoded';
    const formEntries = [...new URLSearchParams(combinedBody).entries()];
    tab.formRows = formEntries.length
      ? formEntries.map(([key, value]) => ({ enabled: true, key, value }))
      : [{ enabled: true, key: '', value: '' }];
    tab.formDataRows = [{ enabled: true, key: '', type: 'text', value: '', file: null }];
    tab.body = combinedBody;
  } else {
    tab.bodyMode = 'raw';
    tab.formRows = [{ enabled: true, key: '', value: '' }];
    tab.formDataRows = [{ enabled: true, key: '', type: 'text', value: '', file: null }];
    try {
      tab.body = combinedBody ? JSON.stringify(JSON.parse(combinedBody), null, 2) : '';
    } catch {
      tab.body = combinedBody;
    }
  }

  tab.reqTab = hasAnyBody ? 'body' : (parsedUrlEntries.length ? 'params' : 'headers');
  tab.showCurlImport = false;
  tab.curlPaste = '';
  const hasFileHint = formDataParts.some((p) => p.type === 'file') || hasBinaryFileFlag;
  try {
    toastStore.showToast(
      hasFileHint
        ? `cURL di-import (${tab.method} ${new URL(url).hostname}) — pilih ulang file lokal pada tab Body.`
        : `cURL di-import: ${tab.method} ${new URL(url).hostname}`
    );
  } catch {
    toastStore.showToast(`cURL di-import: ${tab.method}`);
  }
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
    setTimeout(() => importCurlCommand(activeWhTab.value.curlPaste || pasted), 20);
  }
};

const copyAsCurl = () => {
  const tab = activeWhTab.value;
  if (!tab.url.trim()) return;
  const parts = [`curl -X ${tab.method} '${tab.url.trim()}'`];
  let hasContentType = false;
  tab.headerRows.forEach((h) => {
    if (h.enabled && h.key.trim()) {
      if (h.key.trim().toLowerCase() === 'content-type') hasContentType = true;
      parts.push(`-H '${h.key.trim()}: ${h.value}'`);
    }
  });
  const allowBody = !['GET', 'HEAD'].includes(tab.method);
  if (allowBody && tab.bodyMode === 'formdata') {
    tab.formDataRows.forEach((f) => {
      if (!f.enabled || !f.key.trim()) return;
      if (f.type === 'file') {
        const fname = f.file?.name || 'path/to/file';
        parts.push(`-F '${f.key.trim()}=@${fname.replace(/'/g, "'\\''")}'`);
      } else {
        parts.push(`-F '${f.key.trim()}=${f.value.replace(/'/g, "'\\''")}'`);
      }
    });
  } else if (allowBody && tab.bodyMode === 'binary') {
    if (tab.binaryFile) {
      if (!hasContentType) {
        parts.push(`-H 'Content-Type: ${tab.binaryFile.type || 'application/octet-stream'}'`);
      }
      parts.push(`--data-binary '@${tab.binaryFile.name.replace(/'/g, "'\\''")}'`);
    }
  } else if (allowBody) {
    const bodyStr = getEffectiveBody(tab);
    if (bodyStr.trim()) {
      if (tab.bodyMode === 'urlencoded' && !hasContentType) {
        parts.push(`-H 'Content-Type: application/x-www-form-urlencoded'`);
      } else if (tab.bodyMode === 'graphql' && !hasContentType) {
        parts.push(`-H 'Content-Type: application/json'`);
      }
      parts.push(`-d '${bodyStr.replace(/'/g, "'\\''")}'`);
    }
  }
  copyText(parts.join(' \\\n  '), 'Perintah cURL disalin!');
};

const formatByteSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const validateWhUrl = (rawUrl) => {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) {
    return { ok: false, error: 'URL tidak boleh kosong.' };
  }
  if (!/^https?:\/\//i.test(trimmed)) {
    return {
      ok: false,
      error: `URL tidak valid: "${trimmed}"\n\nURL harus lengkap diawali http:// atau https:// (contoh: https://api.example.com/v1/users atau http://localhost:3000/api).\nTanpa protokol, browser akan menganggapnya path relatif ke halaman web ini (SPA) dan mengembalikan HTML.`,
    };
  }
  try {
    const parsed = new URL(trimmed);
    if (!['http:', 'https:'].includes(parsed.protocol) || !parsed.hostname) {
      return {
        ok: false,
        error: `URL tidak valid: "${trimmed}"\n\nPastikan protokol http:// atau https:// dan hostname terisi dengan benar.`,
      };
    }
    return { ok: true, url: trimmed };
  } catch {
    return {
      ok: false,
      error: `Format URL tidak valid: "${trimmed}"\n\nPeriksa kembali penulisan URL (pastikan tidak ada spasi atau karakter ilegal).`,
    };
  }
};

const cancelWebhook = (tab = activeWhTab.value) => {
  const inflight = whAbortMap.get(tab.id);
  if (inflight) {
    clearTimeout(inflight.slowTimer);
    inflight.controller.abort();
  }
};

const sendWebhook = async () => {
  const tab = activeWhTab.value;
  if (tab.loading) return;
  const urlCheck = validateWhUrl(tab.url);
  if (!urlCheck.ok) {
    tab.statusCode = 0;
    tab.status = 'Invalid URL';
    tab.duration = 0;
    tab.resSize = '0 B';
    tab.resHeaders = [];
    tab.response = urlCheck.error;
    toastStore.showToast('URL tidak valid — harus diawali http:// atau https://');
    return;
  }

  tab.loading = true;
  tab.canCancel = false;
  tab.response = '';
  tab.resHeaders = [];
  const start = performance.now();
  const controller = new AbortController();
  const slowTimer = setTimeout(() => {
    if (tab.loading) tab.canCancel = true;
  }, 3000);
  whAbortMap.set(tab.id, { controller, slowTimer });

  try {
    const targetUrl = urlCheck.url;
    const hdrs = {};
    let hasContentType = false;
    tab.headerRows.forEach((h) => {
      if (h.enabled && h.key.trim()) {
        if (h.key.trim().toLowerCase() === 'content-type') hasContentType = true;
        hdrs[h.key.trim()] = h.value;
      }
    });

    const allowBody = !['GET', 'HEAD'].includes(tab.method);
    let directBody = null;
    let proxyBodyStr = '';
    let proxyBodyBase64 = '';
    let includeBody = false;

    if (allowBody) {
      if (tab.bodyMode === 'graphql') {
        const gql = buildGraphqlPayload(tab);
        if (!gql.ok) {
          tab.statusCode = 0;
          tab.status = 'Invalid GraphQL';
          tab.duration = 0;
          tab.resSize = '0 B';
          tab.response = gql.error;
          toastStore.showToast('GraphQL Variables bukan JSON valid.');
          return;
        }
        if (gql.body) {
          includeBody = true;
          directBody = gql.body;
          proxyBodyStr = gql.body;
          if (!hasContentType) hdrs['Content-Type'] = 'application/json';
        }
      } else if (tab.bodyMode === 'formdata') {
        const activeRows = tab.formDataRows.filter((r) => r.enabled && r.key.trim() !== '');
        if (activeRows.length) {
          includeBody = true;
          if (tab.mode === 'proxy') {
            const { boundary, bytes } = await buildMultipartBytes(activeRows);
            if (bytes.length > MAX_PROXY_BODY_BYTES) {
              tab.statusCode = 0;
              tab.status = 'Payload Too Large';
              tab.duration = 0;
              tab.resSize = '0 B';
              tab.response = `Ukuran total form-data (${formatByteSize(bytes.length)}) melebihi batas Proxy (10 MB).\n\nSolusi: Kecilkan ukuran file atau pindah ke mode "Direct (Browser)".`;
              toastStore.showToast('Ukuran form-data melebihi batas Proxy (10 MB).');
              return;
            }
            proxyBodyBase64 = uint8ToBase64(bytes);
            Object.keys(hdrs).forEach((k) => {
              if (k.toLowerCase() === 'content-type') delete hdrs[k];
            });
            hdrs['Content-Type'] = `multipart/form-data; boundary=${boundary}`;
          } else {
            const fd = new FormData();
            activeRows.forEach((r) => {
              if (r.type === 'file') {
                if (r.file) fd.append(r.key.trim(), r.file, r.file.name);
              } else {
                fd.append(r.key.trim(), r.value);
              }
            });
            Object.keys(hdrs).forEach((k) => {
              if (k.toLowerCase() === 'content-type') delete hdrs[k];
            });
            directBody = fd;
          }
        }
      } else if (tab.bodyMode === 'binary') {
        if (tab.binaryFile) {
          if (tab.mode === 'proxy') {
            if (tab.binaryFile.size > MAX_PROXY_BODY_BYTES) {
              tab.statusCode = 0;
              tab.status = 'Payload Too Large';
              tab.duration = 0;
              tab.resSize = '0 B';
              tab.response = `Ukuran file binary (${formatByteSize(tab.binaryFile.size)}) melebihi batas Proxy (10 MB).\n\nSolusi: Kecilkan ukuran file atau pindah ke mode "Direct (Browser)".`;
              toastStore.showToast('Ukuran file melebihi batas Proxy (10 MB).');
              return;
            }
            const bytes = new Uint8Array(await tab.binaryFile.arrayBuffer());
            proxyBodyBase64 = uint8ToBase64(bytes);
          } else {
            directBody = tab.binaryFile;
          }
          includeBody = true;
          if (!hasContentType) {
            hdrs['Content-Type'] = tab.binaryFile.type || 'application/octet-stream';
          }
        }
      } else {
        const bodyStr = getEffectiveBody(tab);
        if (bodyStr) {
          includeBody = true;
          directBody = bodyStr;
          proxyBodyStr = bodyStr;
          if (tab.bodyMode === 'urlencoded' && !hasContentType) {
            hdrs['Content-Type'] = 'application/x-www-form-urlencoded';
          }
        }
      }
    }

    if (tab.mode === 'proxy') {
      const proxyPayload = {
        method: tab.method,
        url: targetUrl,
        headers: hdrs,
        follow_redirects: tab.followRedirects,
      };
      if (includeBody) {
        if (proxyBodyBase64) proxyPayload.body_base64 = proxyBodyBase64;
        else proxyPayload.body = proxyBodyStr;
      }

      const proxyRes = await fetch(API_PROXY_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(proxyPayload),
        signal: controller.signal,
      });
      const data = await proxyRes.json().catch(() => ({}));
      if (!proxyRes.ok) {
        tab.statusCode = proxyRes.status;
        tab.status = `Proxy Error (${proxyRes.status})`;
        tab.duration = Math.round(performance.now() - start);
        tab.resSize = '0 B';
        tab.response = data.error || `Gagal menghubungi proxy (HTTP ${proxyRes.status})`;
        return;
      }

      tab.statusCode = data.status || 0;
      const redirectNote = data.redirects > 0 ? ` (${data.redirects} redirect)` : '';
      tab.status = `${data.status}${data.status_text ? ` ${data.status_text}` : ''}${redirectNote}`;
      tab.duration = data.duration_ms ?? Math.round(performance.now() - start);
      tab.resHeaders = Array.isArray(data.headers) ? data.headers : [];
      const text = data.body || '';
      tab.resSize = `${formatByteSize(data.size_bytes ?? text.length)}${data.truncated ? ' (truncated)' : ''}`;
      try { tab.response = JSON.stringify(JSON.parse(text), null, 2); }
      catch { tab.response = text; }
      return;
    }

    const opts = { method: tab.method, headers: hdrs, signal: controller.signal };
    if (includeBody) opts.body = directBody;
    const res = await fetch(targetUrl, opts);
    tab.statusCode = res.status;
    tab.status = `${res.status} ${res.statusText}`;
    tab.duration = Math.round(performance.now() - start);
    tab.resHeaders = [...res.headers.entries()];
    const text = await res.text();
    tab.resSize = formatByteSize(text.length);
    try { tab.response = JSON.stringify(JSON.parse(text), null, 2); }
    catch { tab.response = text; }
  } catch (e) {
    if (e?.name === 'AbortError') {
      tab.statusCode = 0;
      tab.status = 'Cancelled';
      tab.duration = Math.round(performance.now() - start);
      tab.resSize = '0 B';
      tab.response = 'Request dibatalkan oleh pengguna.';
      toastStore.showToast('Request dibatalkan.');
      return;
    }
    tab.statusCode = 0;
    tab.status = tab.mode === 'direct' ? 'Error / CORS' : 'Proxy Network Error';
    tab.duration = Math.round(performance.now() - start);
    tab.resSize = '0 B';
    tab.response = tab.mode === 'direct'
      ? `Gagal mengirim request: ${e.message}\n\nTips: Jika terblokir CORS, coba ubah mode ke "Proxy (Bypass CORS)" di atas.`
      : `Gagal menghubungi proxy (${API_PROXY_URL}): ${e.message}`;
  } finally {
    clearTimeout(slowTimer);
    if (whAbortMap.get(tab.id)?.controller === controller) {
      whAbortMap.delete(tab.id);
    }
    tab.canCancel = false;
    tab.loading = false;
  }
};
</script>

<style scoped>
.kv-editor {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  padding: 0.75rem 0.85rem;
  overflow: auto;
}

.kv-bulk-wrap {
  display: flex;
  flex-direction: column;
}

.kv-subbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  padding: 0.45rem 0.85rem;
  background: var(--bg-surface-elevated);
  border-bottom: 1px solid var(--border-subtle);
}

.kv-editor > .kv-subbar {
  margin: -0.75rem -0.85rem 0.25rem;
}

.kv-head,
.kv-row {
  display: grid;
  grid-template-columns: 22px minmax(0, 1fr) minmax(0, 1.4fr) auto;
  gap: 0.45rem;
  align-items: center;
}

.kv-head-no-check,
.kv-row-no-check {
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr) auto;
}

.kv-head {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--text-dim);
  padding: 0 0.1rem 0.2rem;
  border-bottom: 1px solid var(--border-subtle);
}

.kv-row.disabled {
  opacity: 0.52;
}

.kv-input {
  width: 100%;
  min-width: 0;
  padding: 0.38rem 0.6rem;
  font-size: 0.84rem;
}

.kv-row-actions {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
}

.kv-del-btn {
  padding: 0.25rem 0.45rem;
  border-radius: 6px;
  color: #f87171;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
  transition: background var(--transition-fast);
}

.kv-del-btn:hover {
  background: rgba(239, 68, 68, 0.14);
}

.kv-add-btn {
  align-self: start;
  margin-top: 0.25rem;
  padding: 0.35rem 0.72rem;
  font-size: 0.8rem;
}

/* Postman-style Multi-Tab Bar */
.wh-tabs-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
  margin-bottom: 0.85rem;
  padding-bottom: 0.65rem;
  border-bottom: 1px solid var(--border-subtle);
}

.wh-tabs-list {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  flex: 1;
  min-width: 0;
  overflow-x: auto;
  scrollbar-width: thin;
  padding-bottom: 2px;
}

.wh-tab {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  flex-shrink: 0;
  max-width: 230px;
  padding: 0.42rem 0.65rem;
  border-radius: var(--radius-sm);
  background: var(--bg-input);
  border: 1px solid var(--border-subtle);
  color: var(--text-muted);
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  user-select: none;
  transition: all var(--transition-fast);
}

.wh-tab:hover {
  border-color: var(--border-hover);
  color: var(--text-main);
}

.wh-tab.active {
  background: var(--bg-surface-elevated);
  border-color: var(--accent-cyan);
  color: var(--text-main);
  box-shadow: inset 0 -2px 0 var(--accent-cyan);
}

.wh-tab-method {
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.02em;
  flex-shrink: 0;
}

.wh-tab-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}

.wh-tab-rename-input {
  width: 120px;
  padding: 0.08rem 0.3rem;
  border-radius: 4px;
  border: 1px solid var(--accent-cyan);
  background: var(--bg-input);
  color: var(--text-main);
  font-size: 0.78rem;
  font-weight: 600;
  outline: none;
}

.wh-tab-spinner {
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: var(--accent-cyan);
  flex-shrink: 0;
  animation: wh-pulse 1s ease-in-out infinite;
}

@keyframes wh-pulse {
  0%, 100% { opacity: 0.35; transform: scale(0.85); }
  50% { opacity: 1; transform: scale(1.15); }
}

.wh-tab-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  margin-left: 0.1rem;
  border-radius: 4px;
  font-size: 0.7rem;
  color: var(--text-dim);
  cursor: pointer;
  flex-shrink: 0;
  transition: all var(--transition-fast);
}

.wh-tab-close:hover {
  background: rgba(239, 68, 68, 0.16);
  color: #f87171;
}

.wh-tabs-actions {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  flex-shrink: 0;
}

.wh-tab-add-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.42rem 0.72rem;
  border-radius: var(--radius-sm);
  background: var(--bg-surface-elevated);
  border: 1px dashed var(--border-subtle);
  color: var(--text-muted);
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.wh-tab-add-btn:hover {
  border-style: solid;
  border-color: var(--accent-cyan);
  color: var(--accent-cyan);
}

.wh-tab-add-curl {
  background: rgba(14, 165, 233, 0.1);
  border-color: rgba(14, 165, 233, 0.35);
  color: var(--accent-cyan);
}

.wh-tab-add-curl:hover {
  background: rgba(14, 165, 233, 0.2);
}

.wh-tab-add-grpc {
  background: rgba(192, 132, 252, 0.12);
  border-color: rgba(192, 132, 252, 0.38);
  color: #c084fc;
}

.wh-tab-add-grpc:hover {
  background: rgba(192, 132, 252, 0.22);
  border-color: #c084fc;
  color: #c084fc;
}

@media (max-width: 640px) {
  .wh-tabs-bar {
    flex-direction: column;
    align-items: stretch;
  }
  .wh-tabs-actions {
    justify-content: flex-end;
  }
}

/* Body Mode Extensions (form-data, Binary, GraphQL) */
.wh-body-modes {
  flex-wrap: wrap;
}

.wh-body-modes .seg-btn {
  padding: 0.3rem 0.62rem;
  font-size: 0.78rem;
}

.wh-proxy-file-hint {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.45rem 0.85rem;
  font-size: 0.78rem;
  color: var(--accent-amber);
  background: rgba(245, 158, 11, 0.1);
  border-bottom: 1px solid rgba(245, 158, 11, 0.25);
}

.kv-head-formdata,
.kv-row-formdata {
  grid-template-columns: 22px minmax(0, 0.9fr) 82px minmax(0, 1.4fr) auto;
}

.kv-type-select {
  width: 100%;
  padding: 0.36rem 0.4rem;
  font-size: 0.78rem;
}

.wh-file-cell {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  min-width: 0;
}

.wh-file-pick-btn {
  display: inline-flex;
  align-items: center;
  flex: 1;
  min-width: 0;
  padding: 0.36rem 0.6rem;
  border-radius: var(--radius-sm);
  border: 1px dashed var(--border-subtle);
  background: var(--bg-surface-elevated);
  color: var(--text-main);
  font-family: var(--font-mono);
  font-size: 0.8rem;
  cursor: pointer;
  overflow: hidden;
  transition: border-color var(--transition-fast);
}

.wh-file-pick-btn span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wh-file-pick-btn:hover {
  border-color: var(--accent-cyan);
  color: var(--accent-cyan);
}

.wh-binary-wrap {
  padding: 1rem;
  min-height: 436px;
  display: flex;
  flex-direction: column;
}

.wh-binary-drop {
  flex: 1;
  min-height: 360px;
}

.wh-binary-badge {
  padding: 0.2rem 0.6rem;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
  background: rgba(56, 189, 248, 0.14);
  border: 1px solid rgba(56, 189, 248, 0.35);
  color: var(--accent-cyan);
}

.wh-graphql-wrap {
  display: flex;
  flex-direction: column;
  min-height: clamp(436px, 55vh, 616px);
}

.wh-graphql-section {
  display: flex;
  flex-direction: column;
}

.wh-graphql-vars {
  border-top: 1px solid var(--border-subtle);
}

.wh-graphql-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.38rem 0.85rem;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--text-dim);
  background: var(--bg-surface-elevated);
  border-bottom: 1px solid var(--border-subtle);
}

.wh-graphql-query {
  min-height: 240px;
  max-height: 360px;
  border: none;
  resize: vertical;
}
</style>
