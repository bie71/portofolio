<template>
  <!-- 1. Hex / Base64 / URL Codec -->
  <section v-if="activeTool === 'encode-decode'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <div class="segmented-control">
          <button type="button" class="seg-btn" :class="{ active: codecType === 'base64' }" @click="codecType = 'base64'">Base64</button>
          <button type="button" class="seg-btn" :class="{ active: codecType === 'hex' }" @click="codecType = 'hex'">Hex</button>
          <button type="button" class="seg-btn" :class="{ active: codecType === 'url' }" @click="codecType = 'url'">URL</button>
        </div>
        <button type="button" class="tool-btn tool-btn-primary" @click="runEncode">Encode →</button>
        <button type="button" class="tool-btn tool-btn-primary" @click="runDecode">← Decode</button>
        <button type="button" class="tool-btn" @click="[codecInput, codecOutput] = [codecOutput, codecInput]">⇄ Swap</button>
      </div>
      <div class="toolbar-group">
        <label v-if="codecType === 'hex'" class="checkbox-label"><input v-model="hexSpaces" type="checkbox" /> Spasi antar byte</label>
        <button type="button" class="tool-btn" @click="codecInput = ''; codecOutput = ''; codecError = ''">Clear</button>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!codecOutput" @click="copyText(codecOutput)">Copy Output</button>
      </div>
    </div>
    <div v-if="codecError" class="tool-alert tool-alert-error">{{ codecError }}</div>
    <div class="split-editor">
      <div class="editor-pane"><div class="pane-header"><span>Input</span></div><textarea v-model="codecInput" class="code-textarea" spellcheck="false" placeholder="Masukkan teks atau string encoded..."></textarea></div>
      <div class="editor-pane"><div class="pane-header"><span>Output</span></div><textarea v-model="codecOutput" class="code-textarea" spellcheck="false" readonly></textarea></div>
    </div>
  </section>

  <!-- 2. JSONPath / Query Tester -->
  <section v-else-if="activeTool === 'jsonpath'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group" style="flex:1">
        <input v-model="jpExpr" class="tool-input mono" style="flex:1;min-width:240px" placeholder="Ekspresi: $.users[*].name atau $.items[0].price" />
        <button type="button" class="tool-btn tool-btn-primary" @click="runJsonPath">Jalankan</button>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" @click="jpInput = ''; jpOutput = ''; jpError = ''">Clear</button>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!jpOutput" @click="copyText(jpOutput)">Copy Output</button>
      </div>
    </div>
    <div v-if="jpError" class="tool-alert tool-alert-error">{{ jpError }}</div>
    <div class="split-editor">
      <div class="editor-pane">
        <div class="pane-header"><span>JSON Input</span></div>
        <JsonCodeEditor v-model="jpInput" highlight="always" placeholder='{"users":[{"name":"Adi","role":"dev"},{"name":"Rina","role":"ops"}]}' />
      </div>
      <div class="editor-pane">
        <div class="pane-header"><span>Hasil Query</span></div>
        <JsonCodeView :value="jpOutput" highlight="auto" placeholder="Hasil query JSONPath akan muncul di sini..." />
      </div>
    </div>
  </section>

  <!-- 3. Regex Playground -->
  <section v-else-if="activeTool === 'regex-playground'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group" style="flex:1">
        <input v-model="rxPattern" class="tool-input mono" style="flex:1;min-width:220px" placeholder="Pattern regex, contoh: (\w+)@([\w.]+)" />
        <input v-model="rxFlags" class="tool-input mono" style="width:80px" placeholder="gim" />
        <input v-model="rxReplace" class="tool-input mono" style="width:180px" placeholder="Replace ($1, $2...)" />
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" @click="rxText = ''; rxPattern = ''; rxReplace = ''">Clear</button>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!rxReplaced" @click="copyText(rxReplaced, 'Hasil replace disalin!')">Copy Replace</button>
      </div>
    </div>
    <div v-if="rxError" class="tool-alert tool-alert-error">{{ rxError }}</div>
    <div class="split-editor">
      <div class="editor-pane">
        <div class="pane-header"><span>Test String</span><span class="pane-meta">{{ rxMatches.length }} matches</span></div>
        <textarea v-model="rxText" class="code-textarea compact" spellcheck="false" placeholder="Paste teks uji regex di sini..."></textarea>
        <div class="pane-header" style="border-top:1px solid var(--border-subtle)"><span>Replace Preview</span></div>
        <textarea :value="rxReplaced" class="code-textarea compact" readonly></textarea>
      </div>
      <div class="editor-pane">
        <div class="pane-header"><span>Matches &amp; Capture Groups</span></div>
        <div style="padding:1rem;overflow:auto;max-height:520px">
          <div v-if="!rxMatches.length" class="pane-meta">Belum ada kecocokan.</div>
          <div v-for="(m, idx) in rxMatches" :key="idx" class="info-card" style="margin-bottom:0.6rem">
            <span class="info-label">Match #{{ idx + 1 }} (index {{ m.index }})</span>
            <code class="info-value">{{ m.full }}</code>
            <span v-if="m.groups.length" class="info-sub">Groups: {{ m.groups.map((g, i) => `$${i + 1}="${g ?? ''}"`).join(', ') }}</span>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- 4. Text Diff -->
  <section v-else-if="activeTool === 'text-diff'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <div class="segmented-control">
          <button type="button" class="seg-btn" :class="{ active: diffMode === 'lines' }" @click="diffMode = 'lines'">Line Diff</button>
          <button type="button" class="seg-btn" :class="{ active: diffMode === 'words' }" @click="diffMode = 'words'">Word Diff</button>
        </div>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" @click="diffA = ''; diffB = ''">Clear</button>
      </div>
    </div>
    <div class="split-editor" style="margin-bottom:1rem">
      <div class="editor-pane"><div class="pane-header"><span>Teks Asli (A)</span></div><textarea v-model="diffA" class="code-textarea compact" spellcheck="false" placeholder="Paste teks versi A..."></textarea></div>
      <div class="editor-pane"><div class="pane-header"><span>Teks Baru (B)</span></div><textarea v-model="diffB" class="code-textarea compact" spellcheck="false" placeholder="Paste teks versi B..."></textarea></div>
    </div>
    <div class="editor-pane">
      <div class="pane-header"><span>Hasil Perbandingan ({{ diffMode === 'lines' ? 'Per Baris' : 'Per Kata' }})</span></div>
      <pre class="diff-view"><span v-for="(part, i) in diffParts" :key="i" :class="{ 'diff-add': part.added, 'diff-del': part.removed }">{{ part.value }}</span></pre>
    </div>
  </section>

  <!-- 5. Cron Parser & Builder -->
  <section v-else-if="activeTool === 'cron-tool'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group" style="flex:1">
        <input v-model="cronExpr" class="tool-input mono" style="width:260px;font-size:1rem;font-weight:700" placeholder="0 */2 * * *" />
        <button type="button" class="tool-btn tool-btn-emerald" @click="copyText(cronExpr, 'Cron expression disalin!')">Copy Cron</button>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" @click="cronExpr = '*/5 * * * *'">Tiap 5 mnt</button>
        <button type="button" class="tool-btn" @click="cronExpr = '0 * * * *'">Tiap jam</button>
        <button type="button" class="tool-btn" @click="cronExpr = '0 0 * * *'">Tiap hari 00:00</button>
        <button type="button" class="tool-btn" @click="cronExpr = '0 9 * * 1-5'">Sen–Jum 09:00</button>
      </div>
    </div>
    <div class="tool-alert" :class="cronHuman.ok ? 'tool-alert-success' : 'tool-alert-error'">
      <strong>Arti:</strong> {{ cronHuman.text }}
    </div>
    <div class="info-grid">
      <div class="info-card">
        <span class="info-label">Menit (0–59)</span>
        <input v-model="cronParts[0]" class="tool-input mono" @input="syncCronFromParts" />
      </div>
      <div class="info-card">
        <span class="info-label">Jam (0–23)</span>
        <input v-model="cronParts[1]" class="tool-input mono" @input="syncCronFromParts" />
      </div>
      <div class="info-card">
        <span class="info-label">Tanggal (1–31)</span>
        <input v-model="cronParts[2]" class="tool-input mono" @input="syncCronFromParts" />
      </div>
      <div class="info-card">
        <span class="info-label">Bulan (1–12)</span>
        <input v-model="cronParts[3]" class="tool-input mono" @input="syncCronFromParts" />
      </div>
      <div class="info-card">
        <span class="info-label">Hari (0–6, 0=Min)</span>
        <input v-model="cronParts[4]" class="tool-input mono" @input="syncCronFromParts" />
      </div>
    </div>
  </section>

  <!-- 6. Case Converter -->
  <section v-else-if="activeTool === 'case-converter'" class="tool-panel">
    <div class="editor-pane" style="margin-bottom:1rem">
      <div class="pane-header"><span>Input Teks</span><button type="button" class="mini-link-btn" @click="caseInput = ''">Clear</button></div>
      <textarea v-model="caseInput" class="code-textarea compact" placeholder="Ketik teks di sini, contoh: hello world api_service..."></textarea>
    </div>
    <div class="info-grid">
      <div v-for="c in caseOutputs" :key="c.label" class="info-card">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span class="info-label">{{ c.label }}</span>
          <button type="button" class="mini-link-btn" :disabled="!c.val" @click="copyText(c.val, `${c.label} disalin!`)">Copy</button>
        </div>
        <code class="info-value">{{ c.val || '—' }}</code>
      </div>
    </div>
  </section>

  <!-- 7. Text Line Utilities -->
  <section v-else-if="activeTool === 'text-utils'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <button type="button" class="tool-btn" @click="txTransform('sort')">Sort A–Z</button>
        <button type="button" class="tool-btn" @click="txTransform('sort-desc')">Sort Z–A</button>
        <button type="button" class="tool-btn" @click="txTransform('dedupe')">Dedupe</button>
        <button type="button" class="tool-btn" @click="txTransform('trim')">Trim</button>
        <button type="button" class="tool-btn" @click="txTransform('empty')">Hapus Kosong</button>
        <button type="button" class="tool-btn" @click="txTransform('number')">Numbering</button>
        <button type="button" class="tool-btn" @click="txTransform('reverse')">Reverse</button>
        <input v-model="txPrefix" class="tool-input" style="width:100px" placeholder="Prefix" />
        <input v-model="txSuffix" class="tool-input" style="width:100px" placeholder="Suffix" />
        <button type="button" class="tool-btn tool-btn-primary" @click="txTransform('affix')">Apply Affix</button>
        <input v-model.number="txWrapWidth" type="number" class="tool-input" style="width:76px" min="10" />
        <button type="button" class="tool-btn" @click="txTransform('wrap')">Wrap</button>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" @click="txText = ''">Clear</button>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!txText" @click="copyText(txText)">Copy</button>
      </div>
    </div>
    <div class="editor-pane">
      <div class="pane-header"><span>Teks Multi-Baris</span><span class="pane-meta">{{ txText ? txText.split(/\r?\n/).length : 0 }} baris</span></div>
      <textarea v-model="txText" class="code-textarea" spellcheck="false" placeholder="Paste daftar teks per baris di sini..."></textarea>
    </div>
  </section>

  <!-- 8. Slug Generator -->
  <section v-else-if="activeTool === 'slug-gen'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <label class="toolbar-label">Separator:
          <select v-model="slugSep" class="tool-select"><option value="-">Hyphen (-)</option><option value="_">Underscore (_)</option></select>
        </label>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!slugOutput" @click="copyText(slugOutput, 'Slug disalin!')">Copy Slug</button>
      </div>
    </div>
    <input v-model="slugInput" class="tool-input" style="width:100%;margin-bottom:1rem" placeholder="Masukkan judul artikel, contoh: Cara Deploy Vue 3 ke GitHub Pages!" />
    <div class="info-card">
      <span class="info-label">Generated Slug</span>
      <code class="info-value" style="font-size:1.1rem;color:var(--accent-cyan)">{{ slugOutput || '—' }}</code>
    </div>
  </section>

  <!-- 9. Lorem Ipsum ID / EN -->
  <section v-else-if="activeTool === 'lorem-gen'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <div class="segmented-control">
          <button type="button" class="seg-btn" :class="{ active: loremLang === 'id' }" @click="loremLang = 'id'">Indonesia</button>
          <button type="button" class="seg-btn" :class="{ active: loremLang === 'en' }" @click="loremLang = 'en'">Latin / EN</button>
        </div>
        <label class="toolbar-label">Paragraf: <input v-model.number="loremCount" type="number" min="1" max="20" class="tool-input" style="width:70px" /></label>
        <button type="button" class="tool-btn tool-btn-primary" @click="generateLorem">Generate</button>
      </div>
      <button type="button" class="tool-btn tool-btn-emerald" :disabled="!loremOutput" @click="copyText(loremOutput)">Copy Teks</button>
    </div>
    <div class="editor-pane">
      <textarea v-model="loremOutput" class="code-textarea" readonly placeholder="Klik Generate untuk membuat teks Lorem Ipsum..."></textarea>
    </div>
  </section>

  <!-- 10. Hash Generator -->
  <section v-else-if="activeTool === 'hash-gen'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <label class="checkbox-label"><input v-model="hashPerLine" type="checkbox" /> Hash per baris (batch)</label>
        <button type="button" class="tool-btn tool-btn-primary" @click="computeHashes">Hitung Hash</button>
      </div>
      <button type="button" class="tool-btn" @click="hashInput = ''; hashResults = []">Clear</button>
    </div>
    <div class="editor-pane" style="margin-bottom:1rem">
      <div class="pane-header"><span>Input Teks</span></div>
      <textarea v-model="hashInput" class="code-textarea compact" spellcheck="false" placeholder="Masukkan teks yang ingin di-hash..."></textarea>
    </div>
    <div v-if="hashResults.length" class="tool-table-wrap">
      <table class="tool-table">
        <thead><tr><th>Input / Algo</th><th>Digest</th><th>Aksi</th></tr></thead>
        <tbody>
          <tr v-for="(r, i) in hashResults" :key="i">
            <td class="mono" style="white-space:nowrap"><strong>{{ r.label }}</strong></td>
            <td class="mono" style="word-break:break-all">{{ r.digest }}</td>
            <td><button type="button" class="mini-link-btn" @click="copyText(r.digest, `${r.label} disalin!`)">Copy</button></td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>

  <!-- 11. UUID / ULID / NanoID -->
  <section v-else-if="activeTool === 'id-gen'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <div class="segmented-control">
          <button type="button" class="seg-btn" :class="{ active: idType === 'uuid' }" @click="idType = 'uuid'">UUID v4</button>
          <button type="button" class="seg-btn" :class="{ active: idType === 'uuidv7' }" @click="idType = 'uuidv7'">UUID v7</button>
          <button type="button" class="seg-btn" :class="{ active: idType === 'ulid' }" @click="idType = 'ulid'">ULID</button>
          <button type="button" class="seg-btn" :class="{ active: idType === 'nanoid' }" @click="idType = 'nanoid'">NanoID</button>
        </div>
        <label class="toolbar-label">Jumlah: <input v-model.number="idCount" type="number" min="1" max="100" class="tool-input" style="width:74px" /></label>
        <button type="button" class="tool-btn tool-btn-primary" @click="generateIds">Generate</button>
      </div>
      <button type="button" class="tool-btn tool-btn-emerald" :disabled="!idOutput" @click="copyText(idOutput, 'Semua ID disalin!')">Copy Semua</button>
    </div>
    <div class="editor-pane">
      <textarea v-model="idOutput" class="code-textarea" readonly placeholder="Klik Generate untuk membuat UUID / ULID / NanoID..."></textarea>
    </div>
  </section>

  <!-- 12. Password Generator + Entropy -->
  <section v-else-if="activeTool === 'pass-gen'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <label class="toolbar-label">Panjang: <strong>{{ passLen }}</strong><input v-model.number="passLen" type="range" min="8" max="64" /></label>
        <label class="checkbox-label"><input v-model="passOpts.upper" type="checkbox" /> A-Z</label>
        <label class="checkbox-label"><input v-model="passOpts.lower" type="checkbox" /> a-z</label>
        <label class="checkbox-label"><input v-model="passOpts.num" type="checkbox" /> 0-9</label>
        <label class="checkbox-label"><input v-model="passOpts.sym" type="checkbox" /> Simbol</label>
        <button type="button" class="tool-btn tool-btn-primary" @click="generatePassword">Generate</button>
      </div>
      <button type="button" class="tool-btn tool-btn-emerald" :disabled="!passValue" @click="copyText(passValue, 'Password disalin!')">Copy</button>
    </div>
    <div class="info-grid">
      <div class="info-card" style="grid-column: span 2">
        <span class="info-label">Generated Password</span>
        <code class="info-value" style="font-size:1.15rem;color:var(--accent-cyan)">{{ passValue || '—' }}</code>
      </div>
      <div class="info-card">
        <span class="info-label">Entropy</span>
        <span class="info-value">{{ passEntropy.toFixed(1) }} bits</span>
        <span class="info-sub">{{ passEntropy >= 80 ? 'Sangat Kuat' : passEntropy >= 60 ? 'Kuat' : 'Sedang' }}</span>
      </div>
    </div>
  </section>

  <!-- 13. TOTP / 2FA Generator -->
  <section v-else-if="activeTool === 'totp-gen'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group" style="flex:1">
        <input v-model="totpSecret" class="tool-input mono" style="flex:1;min-width:240px" placeholder="Paste Base32 Secret (contoh: JBSWY3DPEHPK3PXP)" />
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!totpCode" @click="copyText(totpCode, 'Kode 2FA disalin!')">Copy Kode</button>
      </div>
    </div>
    <div v-if="totpError" class="tool-alert tool-alert-error">{{ totpError }}</div>
    <div class="info-grid">
      <div class="info-card">
        <span class="info-label">Kode TOTP (6 Digit)</span>
        <code class="info-value" style="font-size:2rem;letter-spacing:0.2em;color:var(--accent-emerald)">{{ totpCode || '------' }}</code>
      </div>
      <div class="info-card">
        <span class="info-label">Sisa Waktu (30s Window)</span>
        <span class="info-value" style="font-size:1.5rem">{{ totpRemaining }}s</span>
        <span class="info-sub">Dihitung 100% lokal via Web Crypto HMAC-SHA1</span>
      </div>
    </div>
  </section>

  <!-- 14. .gitignore Generator -->
  <section v-else-if="activeTool === 'gitignore-gen'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <label v-for="s in Object.keys(GITIGNORE_TEMPLATES)" :key="s" class="checkbox-label">
          <input v-model="selectedGitignore" type="checkbox" :value="s" /> {{ s }}
        </label>
      </div>
      <button type="button" class="tool-btn tool-btn-emerald" :disabled="!gitignoreOutput" @click="copyText(gitignoreOutput, '.gitignore disalin!')">Copy .gitignore</button>
    </div>
    <div class="editor-pane">
      <textarea :value="gitignoreOutput" class="code-textarea" readonly placeholder="Centang satu atau lebih stack di atas..."></textarea>
    </div>
  </section>

  <!-- 15. .editorconfig & Prettier Generator -->
  <section v-else-if="activeTool === 'editorconfig-gen'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <label class="toolbar-label">Indent: <select v-model="cfgIndent" class="tool-select"><option value="space">Spaces</option><option value="tab">Tab</option></select></label>
        <label class="toolbar-label">Size: <input v-model.number="cfgSize" type="number" min="2" max="8" class="tool-input" style="width:65px" /></label>
        <label class="checkbox-label"><input v-model="cfgSingleQuote" type="checkbox" /> singleQuote</label>
        <label class="checkbox-label"><input v-model="cfgSemi" type="checkbox" /> semi</label>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn tool-btn-emerald" @click="copyText(editorConfigOut, '.editorconfig disalin!')">Copy .editorconfig</button>
        <button type="button" class="tool-btn tool-btn-emerald" @click="copyText(prettierOut, '.prettierrc disalin!')">Copy .prettierrc</button>
      </div>
    </div>
    <div class="split-editor">
      <div class="editor-pane"><div class="pane-header"><span>.editorconfig</span></div><textarea :value="editorConfigOut" class="code-textarea compact" readonly></textarea></div>
      <div class="editor-pane"><div class="pane-header"><span>.prettierrc.json</span></div><textarea :value="prettierOut" class="code-textarea compact" readonly></textarea></div>
    </div>
  </section>

  <!-- 16. KLOC & Compression Ratio -->
  <section v-else-if="activeTool === 'kloc-compress'" class="tool-panel">
    <div class="tool-toolbar">
      <button type="button" class="tool-btn tool-btn-primary" @click="analyzeKloc">Hitung KLOC &amp; Rasio Gzip</button>
      <button type="button" class="tool-btn" @click="klocInput = ''; klocStats = null">Clear</button>
    </div>
    <div class="editor-pane" style="margin-bottom:1rem">
      <textarea v-model="klocInput" class="code-textarea compact" spellcheck="false" placeholder="Paste kode sumber atau teks besar di sini..."></textarea>
    </div>
    <div v-if="klocStats" class="info-grid">
      <div class="info-card"><span class="info-label">Total Baris</span><span class="info-value">{{ klocStats.total }} ({{ (klocStats.total / 1000).toFixed(3) }} KLOC)</span></div>
      <div class="info-card"><span class="info-label">Baris Kode / Kosong / Komentar</span><span class="info-value">{{ klocStats.code }} / {{ klocStats.blank }} / {{ klocStats.comment }}</span></div>
      <div class="info-card"><span class="info-label">Ukuran Raw (UTF-8)</span><span class="info-value">{{ klocStats.rawBytes }} B</span></div>
      <div class="info-card"><span class="info-label">Gzip Size &amp; Ratio</span><span class="info-value">{{ klocStats.gzipBytes }} B ({{ klocStats.ratio }}% hemat)</span></div>
    </div>
  </section>

  <!-- 17. Escape / Unescape Multi-Format -->
  <section v-else-if="activeTool === 'escape-unescape'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <div class="segmented-control">
          <button v-for="m in ['html', 'js', 'sql', 'url', 'shell']" :key="m" type="button" class="seg-btn" :class="{ active: escMode === m }" @click="escMode = m">{{ m.toUpperCase() }}</button>
        </div>
        <button type="button" class="tool-btn tool-btn-primary" @click="runEscape">Escape →</button>
        <button type="button" class="tool-btn tool-btn-primary" @click="runUnescape">← Unescape</button>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" @click="escInput = ''; escOutput = ''">Clear</button>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!escOutput" @click="copyText(escOutput)">Copy Output</button>
      </div>
    </div>
    <div class="split-editor">
      <div class="editor-pane"><div class="pane-header"><span>Input</span></div><textarea v-model="escInput" class="code-textarea" spellcheck="false" placeholder="Masukkan string..."></textarea></div>
      <div class="editor-pane"><div class="pane-header"><span>Output ({{ escMode.toUpperCase() }})</span></div><textarea v-model="escOutput" class="code-textarea" spellcheck="false" readonly></textarea></div>
    </div>
  </section>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted, onUnmounted } from 'vue';
import { diffLines, diffWords } from 'diff';
import cronstrue from 'cronstrue/i18n';
import SparkMD5 from 'spark-md5';
import JsonCodeView from './JsonCodeView.vue';
import JsonCodeEditor from './JsonCodeEditor.vue';
import { useToolCopy } from './useToolCopy';

defineProps({ activeTool: { type: String, required: true } });
const { copyText } = useToolCopy();

/* ---- 1. Codec ---- */
const codecType = ref('base64');
const codecInput = ref('');
const codecOutput = ref('');
const codecError = ref('');
const hexSpaces = ref(false);

const runEncode = () => {
  codecError.value = '';
  try {
    if (codecType.value === 'base64') {
      const bytes = new TextEncoder().encode(codecInput.value);
      let bin = '';
      bytes.forEach((b) => (bin += String.fromCharCode(b)));
      codecOutput.value = btoa(bin);
    } else if (codecType.value === 'hex') {
      codecOutput.value = Array.from(new TextEncoder().encode(codecInput.value), (b) => b.toString(16).padStart(2, '0')).join(hexSpaces.value ? ' ' : '');
    } else {
      codecOutput.value = encodeURIComponent(codecInput.value);
    }
  } catch (e) { codecError.value = e.message; }
};
const runDecode = () => {
  codecError.value = '';
  try {
    if (codecType.value === 'base64') {
      const bin = atob(codecInput.value.replace(/\s+/g, ''));
      codecOutput.value = new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
    } else if (codecType.value === 'hex') {
      const clean = codecInput.value.replace(/^0x/i, '').replace(/[\s:,-]+/g, '');
      if (clean.length % 2 !== 0 || !/^[0-9a-fA-F]*$/.test(clean)) throw new Error('Hex tidak valid.');
      const bytes = new Uint8Array(clean.length / 2);
      for (let i = 0; i < clean.length; i += 2) bytes[i / 2] = parseInt(clean.slice(i, i + 2), 16);
      codecOutput.value = new TextDecoder().decode(bytes);
    } else {
      codecOutput.value = decodeURIComponent(codecInput.value);
    }
  } catch (e) { codecError.value = e.message; }
};

/* ---- 2. JSONPath ---- */
const jpExpr = ref('$');
const jpInput = ref('');
const jpOutput = ref('');
const jpError = ref('');

const evalJsonPath = (data, expr) => {
  const clean = expr.trim().replace(/^\$\.?/, '');
  if (!clean) return data;
  const tokens = clean.match(/[^.[\]]+|\[\*\]|\[\d+\]/g) || [];
  let cur = [data];
  for (const tok of tokens) {
    const next = [];
    for (const item of cur) {
      if (item === null || item === undefined) continue;
      if (tok === '[*]' || tok === '*') {
        if (Array.isArray(item)) next.push(...item);
        else if (typeof item === 'object') next.push(...Object.values(item));
      } else if (/^\[\d+\]$/.test(tok)) {
        const idx = Number(tok.slice(1, -1));
        if (Array.isArray(item) && idx in item) next.push(item[idx]);
      } else if (typeof item === 'object' && tok in item) {
        next.push(item[tok]);
      }
    }
    cur = next;
  }
  return cur.length === 1 ? cur[0] : cur;
};

const runJsonPath = () => {
  jpError.value = '';
  try {
    const data = JSON.parse(jpInput.value);
    jpOutput.value = JSON.stringify(evalJsonPath(data, jpExpr.value), null, 2);
  } catch (e) { jpError.value = e.message; }
};

/* ---- 3. Regex ---- */
const rxPattern = ref('');
const rxFlags = ref('g');
const rxReplace = ref('');
const rxText = ref('');
const rxError = ref('');

const rxMatches = computed(() => {
  rxError.value = '';
  if (!rxPattern.value || !rxText.value) return [];
  try {
    const flags = rxFlags.value.includes('g') ? rxFlags.value : `${rxFlags.value}g`;
    const re = new RegExp(rxPattern.value, flags);
    return [...rxText.value.matchAll(re)].slice(0, 200).map((m) => ({
      full: m[0],
      index: m.index,
      groups: m.slice(1),
    }));
  } catch (e) { rxError.value = e.message; return []; }
});

const rxReplaced = computed(() => {
  if (!rxPattern.value || !rxText.value) return '';
  try { return rxText.value.replace(new RegExp(rxPattern.value, rxFlags.value), rxReplace.value); }
  catch { return ''; }
});

/* ---- 4. Diff ---- */
const diffMode = ref('lines');
const diffA = ref('');
const diffB = ref('');
const diffParts = computed(() => (diffMode.value === 'lines' ? diffLines(diffA.value, diffB.value) : diffWords(diffA.value, diffB.value)));

/* ---- 5. Cron ---- */
const cronExpr = ref('0 */2 * * *');
const cronParts = ref(['0', '*/2', '*', '*', '*']);
watch(cronExpr, (v) => {
  const p = v.trim().split(/\s+/);
  if (p.length === 5) cronParts.value = p;
});
const syncCronFromParts = () => { cronExpr.value = cronParts.value.join(' '); };
const cronHuman = computed(() => {
  try { return { ok: true, text: cronstrue.toString(cronExpr.value, { locale: 'id' }) }; }
  catch (e) { return { ok: false, text: String(e) }; }
});

/* ---- 6. Case Converter ---- */
const caseInput = ref('');
const splitWords = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/[_\-./]+/g, ' ').trim().split(/\s+/).filter(Boolean);
const caseOutputs = computed(() => {
  const words = splitWords(caseInput.value);
  if (!words.length) return ['camelCase', 'PascalCase', 'snake_case', 'kebab-case', 'CONSTANT_CASE', 'Title Case'].map((l) => ({ label: l, val: '' }));
  const low = words.map((w) => w.toLowerCase());
  const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);
  return [
    { label: 'camelCase', val: low[0] + low.slice(1).map(cap).join('') },
    { label: 'PascalCase', val: low.map(cap).join('') },
    { label: 'snake_case', val: low.join('_') },
    { label: 'kebab-case', val: low.join('-') },
    { label: 'CONSTANT_CASE', val: low.join('_').toUpperCase() },
    { label: 'Title Case', val: low.map(cap).join(' ') },
  ];
});

/* ---- 7. Text Line Utils ---- */
const txText = ref('');
const txPrefix = ref('');
const txSuffix = ref('');
const txWrapWidth = ref(80);

const txTransform = (op) => {
  let lines = txText.value.split(/\r?\n/);
  if (op === 'sort') lines.sort((a, b) => a.localeCompare(b));
  else if (op === 'sort-desc') lines.sort((a, b) => b.localeCompare(a));
  else if (op === 'dedupe') lines = [...new Set(lines)];
  else if (op === 'trim') lines = lines.map((l) => l.trim());
  else if (op === 'empty') lines = lines.filter((l) => l.trim() !== '');
  else if (op === 'number') lines = lines.map((l, i) => `${i + 1}. ${l}`);
  else if (op === 'reverse') lines.reverse();
  else if (op === 'affix') lines = lines.map((l) => `${txPrefix.value}${l}${txSuffix.value}`);
  else if (op === 'wrap') {
    const w = Math.max(10, Number(txWrapWidth.value) || 80);
    lines = lines.flatMap((l) => l.match(new RegExp(`.{1,${w}}(\\s|$)|.{1,${w}}`, 'g')) || [l]).map((l) => l.trimEnd());
  }
  txText.value = lines.join('\n');
};

/* ---- 8. Slug ---- */
const slugInput = ref('');
const slugSep = ref('-');
const slugOutput = computed(() =>
  slugInput.value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, slugSep.value)
    .replace(new RegExp(`^${slugSep.value}+|${slugSep.value}+$`, 'g'), '')
);

/* ---- 9. Lorem ---- */
const loremLang = ref('id');
const loremCount = ref(3);
const loremOutput = ref('');
const LOREM_ID = [
  'Pengembangan perangkat lunak modern menuntut arsitektur yang bersih, performa tinggi, serta keamanan data yang terjaga sejak tahap perancangan awal.',
  'Setiap komponen antarmuka dirancang responsif agar pengguna dapat bekerja dengan nyaman di berbagai ukuran layar tanpa hambatan navigasi.',
  'Otomatisasi pengujian dan integrasi berkelanjutan membantu tim menemukan celah lebih cepat sebelum perubahan dirilis ke lingkungan produksi.',
  'Dengan pemrosesan penuh di sisi klien, privasi pengguna tetap terlindungi karena informasi sensitif tidak pernah meninggalkan peramban.',
];
const LOREM_EN = [
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
  'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
  'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.',
  'Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
];
const generateLorem = () => {
  const pool = loremLang.value === 'id' ? LOREM_ID : LOREM_EN;
  loremOutput.value = Array.from({ length: Math.min(20, Math.max(1, loremCount.value)) }, (_, i) => pool[i % pool.length]).join('\n\n');
};

/* ---- 10. Hash ---- */
const hashInput = ref('');
const hashPerLine = ref(false);
const hashResults = ref([]);

const shaHex = async (algo, text) => {
  const buf = await crypto.subtle.digest(algo, new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
};

const computeHashes = async () => {
  if (!hashInput.value) { hashResults.value = []; return; }
  if (!hashPerLine.value) {
    const t = hashInput.value;
    hashResults.value = [
      { label: 'MD5', digest: SparkMD5.hash(t) },
      { label: 'SHA-1', digest: await shaHex('SHA-1', t) },
      { label: 'SHA-256', digest: await shaHex('SHA-256', t) },
      { label: 'SHA-512', digest: await shaHex('SHA-512', t) },
    ];
  } else {
    const lines = hashInput.value.split(/\r?\n/).filter((l) => l.length > 0);
    const out = [];
    for (const line of lines) {
      out.push({ label: `SHA-256 | ${line.slice(0, 24)}`, digest: await shaHex('SHA-256', line) });
    }
    hashResults.value = out;
  }
};

/* ---- 11. ID Generator ---- */
const idType = ref('uuid');
const idCount = ref(10);
const idOutput = ref('');
const CROCKFORD = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const NANO_ALPHA = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz-';

const makeUlid = () => {
  let t = Date.now();
  let timeStr = '';
  for (let i = 0; i < 10; i++) { timeStr = CROCKFORD[t % 32] + timeStr; t = Math.floor(t / 32); }
  const rnd = crypto.getRandomValues(new Uint8Array(16));
  const randStr = Array.from(rnd, (b) => CROCKFORD[b % 32]).join('');
  return timeStr + randStr;
};
const makeNanoid = (size = 21) => Array.from(crypto.getRandomValues(new Uint8Array(size)), (b) => NANO_ALPHA[b % NANO_ALPHA.length]).join('');

const makeUuidV7 = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  const ts = BigInt(Date.now());
  bytes[0] = Number((ts >> 40n) & 0xffn);
  bytes[1] = Number((ts >> 32n) & 0xffn);
  bytes[2] = Number((ts >> 24n) & 0xffn);
  bytes[3] = Number((ts >> 16n) & 0xffn);
  bytes[4] = Number((ts >> 8n) & 0xffn);
  bytes[5] = Number(ts & 0xffn);
  bytes[6] = (bytes[6] & 0x0f) | 0x70; // version 7
  bytes[8] = (bytes[8] & 0x3f) | 0x80; // RFC 4122/9562 variant
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
};

const generateIds = () => {
  const n = Math.min(100, Math.max(1, idCount.value || 1));
  idOutput.value = Array.from({ length: n }, () => (
    idType.value === 'uuid'
      ? crypto.randomUUID()
      : idType.value === 'uuidv7'
        ? makeUuidV7()
        : idType.value === 'ulid'
          ? makeUlid()
          : makeNanoid()
  )).join('\n');
};

/* ---- 12. Password Generator ---- */
const passLen = ref(20);
const passOpts = reactive({ upper: true, lower: true, num: true, sym: true });
const passValue = ref('');

const passCharset = computed(() => {
  let c = '';
  if (passOpts.upper) c += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (passOpts.lower) c += 'abcdefghijklmnopqrstuvwxyz';
  if (passOpts.num) c += '0123456789';
  if (passOpts.sym) c += '!@#$%^&*()-_=+[]{};:,.<>?';
  return c || 'abcdefghijklmnopqrstuvwxyz';
});
const passEntropy = computed(() => passLen.value * Math.log2(passCharset.value.length));
const generatePassword = () => {
  const chars = passCharset.value;
  const arr = crypto.getRandomValues(new Uint32Array(passLen.value));
  passValue.value = Array.from(arr, (x) => chars[x % chars.length]).join('');
};

/* ---- 13. TOTP ---- */
const totpSecret = ref('');
const totpCode = ref('');
const totpRemaining = ref(30);
const totpError = ref('');
let totpTimer = null;

const base32ToBytes = (str) => {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const clean = str.toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = '';
  for (const ch of clean) bits += alphabet.indexOf(ch).toString(2).padStart(5, '0');
  const bytes = new Uint8Array(Math.floor(bits.length / 8));
  for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(bits.slice(i * 8, i * 8 + 8), 2);
  return bytes;
};

const refreshTotp = async () => {
  const sec = Math.floor(Date.now() / 1000);
  totpRemaining.value = 30 - (sec % 30);
  if (!totpSecret.value.trim()) { totpCode.value = ''; totpError.value = ''; return; }
  try {
    totpError.value = '';
    const keyBytes = base32ToBytes(totpSecret.value);
    if (!keyBytes.length) throw new Error('Base32 secret tidak valid.');
    const counter = Math.floor(sec / 30);
    const buf = new ArrayBuffer(8);
    new DataView(buf).setUint32(4, counter, false);
    const key = await crypto.subtle.importKey('raw', keyBytes, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
    const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, buf));
    const offset = sig[sig.length - 1] & 0x0f;
    const code = (((sig[offset] & 0x7f) << 24) | ((sig[offset + 1] & 0xff) << 16) | ((sig[offset + 2] & 0xff) << 8) | (sig[offset + 3] & 0xff)) % 1000000;
    totpCode.value = String(code).padStart(6, '0');
  } catch (e) { totpError.value = e.message; totpCode.value = ''; }
};

watch(totpSecret, refreshTotp);
onMounted(() => { refreshTotp(); totpTimer = setInterval(refreshTotp, 1000); });
onUnmounted(() => { if (totpTimer) clearInterval(totpTimer); });

/* ---- 14. .gitignore ---- */
const GITIGNORE_TEMPLATES = {
  Node: 'node_modules/\ndist/\n.env\n.env.local\nnpm-debug.log*\n',
  Vue: 'dist/\n.vite/\n*.local\n',
  Python: '__pycache__/\n*.py[cod]\n.venv/\nvenv/\n.pytest_cache/\n',
  Go: 'bin/\n*.exe\n*.test\n*.out\nvendor/\n',
  Java: 'target/\n*.class\n*.jar\n.gradle/\nbuild/\n',
  Docker: '.dockerignore\ndocker-compose.override.yml\n',
  OS: '.DS_Store\nThumbs.db\n*.swp\n.idea/\n.vscode/\n',
};
const selectedGitignore = ref(['Node', 'OS']);
const gitignoreOutput = computed(() => selectedGitignore.value.map((k) => `# --- ${k} ---\n${GITIGNORE_TEMPLATES[k]}`).join('\n'));

/* ---- 15. .editorconfig & Prettier ---- */
const cfgIndent = ref('space');
const cfgSize = ref(2);
const cfgSingleQuote = ref(true);
const cfgSemi = ref(true);

const editorConfigOut = computed(() => `root = true\n\n[*]\ncharset = utf-8\nend_of_line = lf\nindent_style = ${cfgIndent.value}\nindent_size = ${cfgSize.value}\ninsert_final_newline = true\ntrim_trailing_whitespace = true`);
const prettierOut = computed(() => JSON.stringify({ useTabs: cfgIndent.value === 'tab', tabWidth: cfgSize.value, singleQuote: cfgSingleQuote.value, semi: cfgSemi.value, trailingComma: 'es5', printWidth: 100 }, null, 2));

/* ---- 16. KLOC & Compression ---- */
const klocInput = ref('');
const klocStats = ref(null);
const analyzeKloc = async () => {
  const lines = klocInput.value ? klocInput.value.split(/\r?\n/) : [];
  let blank = 0, comment = 0;
  lines.forEach((l) => {
    const t = l.trim();
    if (!t) blank++;
    else if (t.startsWith('//') || t.startsWith('#') || t.startsWith('/*') || t.startsWith('*')) comment++;
  });
  const rawBytes = new TextEncoder().encode(klocInput.value).length;
  let gzipBytes = rawBytes;
  if (typeof CompressionStream !== 'undefined' && rawBytes > 0) {
    const cs = new CompressionStream('gzip');
    const stream = new Blob([klocInput.value]).stream().pipeThrough(cs);
    gzipBytes = (await new Response(stream).arrayBuffer()).byteLength;
  }
  const ratio = rawBytes > 0 ? (((rawBytes - gzipBytes) / rawBytes) * 100).toFixed(1) : '0.0';
  klocStats.value = { total: lines.length, blank, comment, code: lines.length - blank - comment, rawBytes, gzipBytes, ratio };
};

/* ---- 17. Escape / Unescape ---- */
const escMode = ref('html');
const escInput = ref('');
const escOutput = ref('');
const runEscape = () => {
  const s = escInput.value;
  if (escMode.value === 'html') escOutput.value = s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  else if (escMode.value === 'js') escOutput.value = JSON.stringify(s).slice(1, -1);
  else if (escMode.value === 'sql') escOutput.value = `'${s.replace(/'/g, "''")}'`;
  else if (escMode.value === 'url') escOutput.value = encodeURIComponent(s);
  else escOutput.value = `'${s.replace(/'/g, "'\\''")}'`;
};
const runUnescape = () => {
  const s = escInput.value;
  if (escMode.value === 'html') escOutput.value = s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
  else if (escMode.value === 'js') { try { escOutput.value = JSON.parse(`"${s}"`); } catch { escOutput.value = s; } }
  else if (escMode.value === 'sql') escOutput.value = s.replace(/^'|'$/g, '').replace(/''/g, "'");
  else if (escMode.value === 'url') { try { escOutput.value = decodeURIComponent(s); } catch { escOutput.value = s; } }
  else escOutput.value = s.replace(/^'|'$/g, '').replace(/'\\''/g, "'");
};
</script>

<style scoped>
.diff-view {
  padding: 1rem;
  font-family: var(--font-mono);
  font-size: 0.86rem;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
  max-height: 360px;
  overflow: auto;
}
.diff-add { background: rgba(16, 185, 129, 0.22); color: #34d399; }
.diff-del { background: rgba(239, 68, 68, 0.22); color: #f87171; text-decoration: line-through; }
</style>
