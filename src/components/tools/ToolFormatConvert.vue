<template>
  <!-- 1. JSON Beautifier & Tree -->
  <section v-if="activeTool === 'json-beautify'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <label class="toolbar-label">
          Indent:
          <select v-model="jsonIndent" class="tool-select">
            <option :value="2">2 Spaces</option>
            <option :value="4">4 Spaces</option>
            <option value="tab">Tab</option>
          </select>
        </label>
        <button type="button" class="tool-btn tool-btn-primary" @click="formatJson">Beautify</button>
        <button type="button" class="tool-btn" @click="minifyJson">Minify</button>
        <button type="button" class="tool-btn" @click="convertJsonToYaml">→ YAML</button>
        <div class="segmented-control">
          <button type="button" class="seg-btn" :class="{ active: jsonView === 'text' }" @click="jsonView = 'text'">Text</button>
          <button type="button" class="seg-btn" :class="{ active: jsonView === 'tree' }" @click="openJsonTree">Tree</button>
        </div>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" @click="jsonInput = ''; jsonOutput = ''; jsonTreeData = null; jsonError = ''">Clear</button>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!jsonOutput" @click="copyText(jsonOutput, 'Output disalin!')">Copy Output</button>
      </div>
    </div>
    <div v-if="jsonError" class="tool-alert tool-alert-error">{{ jsonError }}</div>
    <div class="split-editor">
      <div class="editor-pane">
        <div class="pane-header"><span>Input JSON</span><span class="pane-meta">{{ jsonInput.length }} chars</span></div>
        <JsonCodeEditor
          v-model="jsonInput"
          highlight="always"
          placeholder='Paste JSON di sini, contoh: {"service":"api","port":8080,"active":true}'
        />
      </div>
      <div class="editor-pane">
        <div class="pane-header"><span>{{ jsonView === 'tree' ? 'Collapsible JSON Tree' : jsonOutputLabel }}</span><span class="pane-meta">{{ jsonOutput.length }} chars</span></div>
        <div v-if="jsonView === 'tree'" class="tree-scroll">
          <JsonTreeNode v-if="jsonTreeData !== null" :value="jsonTreeData" :depth="0" />
          <p v-else class="pane-meta" style="padding:1rem">Paste JSON valid di kiri lalu klik tab Tree.</p>
        </div>
        <JsonCodeView
          v-else
          :value="jsonOutput"
          :highlight="jsonOutputLabel.includes('YAML') ? 'off' : 'always'"
          :allow-tree="false"
          placeholder="Hasil beautify / minify / YAML akan muncul di sini..."
        />
      </div>
    </div>
  </section>

  <!-- 2. YAML Formatter -->
  <section v-else-if="activeTool === 'yaml-beautify'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <label class="toolbar-label">Indent:
          <select v-model="yamlIndent" class="tool-select"><option :value="2">2 Spaces</option><option :value="4">4 Spaces</option></select>
        </label>
        <button type="button" class="tool-btn tool-btn-primary" @click="formatYaml">Beautify YAML</button>
        <button type="button" class="tool-btn" @click="convertYamlToJson">→ JSON</button>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" @click="yamlInput = ''; yamlOutput = ''; yamlError = ''">Clear</button>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!yamlOutput" @click="copyText(yamlOutput, 'Output disalin!')">Copy Output</button>
      </div>
    </div>
    <div v-if="yamlError" class="tool-alert tool-alert-error">{{ yamlError }}</div>
    <div class="split-editor">
      <div class="editor-pane">
        <div class="pane-header"><span>Input YAML</span><span class="pane-meta">{{ yamlInput.length }} chars</span></div>
        <textarea v-model="yamlInput" class="code-textarea" spellcheck="false" placeholder="Paste YAML di sini, contoh:&#10;service: api-gateway&#10;port: 8080"></textarea>
      </div>
      <div class="editor-pane">
        <div class="pane-header"><span>{{ yamlOutputLabel }}</span><span class="pane-meta">{{ yamlOutput.length }} chars</span></div>
        <JsonCodeView
          v-if="yamlOutputLabel.includes('JSON')"
          :value="yamlOutput"
          highlight="always"
          placeholder="Hasil konversi JSON..."
        />
        <textarea v-else v-model="yamlOutput" class="code-textarea" spellcheck="false" readonly placeholder="Hasil beautify YAML atau JSON..."></textarea>
      </div>
    </div>
  </section>

  <!-- 3. HTML Viewer & Beautifier -->
  <section v-else-if="activeTool === 'html-viewer'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <button type="button" class="tool-btn tool-btn-primary" @click="formatHtml">Beautify HTML</button>
        <button type="button" class="tool-btn" @click="minifyHtml">Minify</button>
        <div class="segmented-control">
          <button type="button" class="seg-btn" :class="{ active: htmlViewMode === 'split' }" @click="htmlViewMode = 'split'">Split</button>
          <button type="button" class="seg-btn" :class="{ active: htmlViewMode === 'code' }" @click="htmlViewMode = 'code'">Code</button>
          <button type="button" class="seg-btn" :class="{ active: htmlViewMode === 'preview' }" @click="htmlViewMode = 'preview'">Preview</button>
        </div>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" @click="htmlInput = ''">Clear</button>
        <button type="button" class="tool-btn" :disabled="!htmlInput" @click="emit('open-fullscreen', { mode: 'html', content: htmlInput, title: 'HTML Live Viewer — Fullscreen' })">⛶ Fullscreen</button>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!htmlInput" @click="copyText(htmlInput, 'Kode HTML disalin!')">Copy HTML</button>
      </div>
    </div>
    <div class="split-editor" :class="{ 'single-pane': htmlViewMode !== 'split' }">
      <div v-if="htmlViewMode !== 'preview'" class="editor-pane">
        <div class="pane-header"><span>HTML Source</span><span class="pane-meta">{{ htmlInput.length }} chars</span></div>
        <textarea v-model="htmlInput" class="code-textarea" spellcheck="false" placeholder="Tulis atau paste kode HTML di sini..."></textarea>
      </div>
      <div v-if="htmlViewMode !== 'code'" class="editor-pane">
        <div class="pane-header">
          <span>Live HTML Viewer (Sandboxed)</span>
          <button type="button" class="mini-link-btn" :disabled="!htmlInput" @click="emit('open-fullscreen', { mode: 'html', content: htmlInput, title: 'HTML Live Viewer — Fullscreen' })">⛶ Fullscreen</button>
        </div>
        <iframe class="html-frame" title="HTML Live Preview" sandbox="allow-scripts" :srcdoc="htmlInput"></iframe>
      </div>
    </div>
  </section>

  <!-- 4. Multi-Format: JSON <-> YAML / TOML / XML / CSV -->
  <section v-else-if="activeTool === 'multi-format'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <label class="toolbar-label">Dari:
          <select v-model="mfFrom" class="tool-select">
            <option value="json">JSON</option><option value="yaml">YAML</option><option value="toml">TOML</option><option value="xml">XML</option><option value="csv">CSV</option>
          </select>
        </label>
        <label class="toolbar-label">Ke:
          <select v-model="mfTo" class="tool-select">
            <option value="json">JSON</option><option value="yaml">YAML</option><option value="toml">TOML</option><option value="xml">XML</option><option value="csv">CSV</option>
          </select>
        </label>
        <button type="button" class="tool-btn tool-btn-primary" @click="runMultiFormat">Convert</button>
        <button type="button" class="tool-btn" @click="swapMultiFormat">⇄ Swap</button>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" @click="mfInput = ''; mfOutput = ''; mfError = ''">Clear</button>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!mfOutput" @click="copyText(mfOutput, 'Hasil konversi disalin!')">Copy Output</button>
      </div>
    </div>
    <div v-if="mfError" class="tool-alert tool-alert-error">{{ mfError }}</div>
    <div class="split-editor">
      <div class="editor-pane">
        <div class="pane-header"><span>Input ({{ mfFrom.toUpperCase() }})</span><span class="pane-meta">{{ mfInput.length }} chars</span></div>
        <JsonCodeEditor
          v-if="mfFrom === 'json'"
          v-model="mfInput"
          highlight="always"
          placeholder="Paste JSON di sini..."
        />
        <textarea v-else v-model="mfInput" class="code-textarea" spellcheck="false" :placeholder="`Paste ${mfFrom.toUpperCase()} di sini...`"></textarea>
      </div>
      <div class="editor-pane">
        <div class="pane-header"><span>Output ({{ mfTo.toUpperCase() }})</span><span class="pane-meta">{{ mfOutput.length }} chars</span></div>
        <JsonCodeView
          v-if="mfTo === 'json'"
          :value="mfOutput"
          highlight="always"
          placeholder="Hasil konversi JSON akan muncul di sini..."
        />
        <textarea v-else v-model="mfOutput" class="code-textarea" spellcheck="false" readonly placeholder="Hasil konversi akan muncul di sini..."></textarea>
      </div>
    </div>
  </section>

  <!-- 5. .env <-> JSON -->
  <section v-else-if="activeTool === 'env-json'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <div class="segmented-control">
          <button type="button" class="seg-btn" :class="{ active: envNestMode === 'flat' }" @click="envNestMode = 'flat'">Flat JSON</button>
          <button type="button" class="seg-btn" :class="{ active: envNestMode === 'nested' }" @click="envNestMode = 'nested'">Nested (by _)</button>
        </div>
        <button type="button" class="tool-btn tool-btn-primary" @click="envToJson">.env → JSON</button>
        <button type="button" class="tool-btn tool-btn-primary" @click="jsonToEnv">JSON → .env</button>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" @click="envInput = ''; envOutput = ''; envError = ''">Clear</button>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!envOutput" @click="copyText(envOutput, 'Output disalin!')">Copy Output</button>
      </div>
    </div>
    <div v-if="envError" class="tool-alert tool-alert-error">{{ envError }}</div>
    <div class="split-editor">
      <div class="editor-pane">
        <div class="pane-header"><span>Input (.env atau JSON)</span></div>
        <JsonCodeEditor v-model="envInput" highlight="auto" placeholder="APP_NAME=MyApp&#10;DB_HOST=localhost&#10;DB_PORT=5432" />
      </div>
      <div class="editor-pane">
        <div class="pane-header"><span>Output</span></div>
        <JsonCodeView :value="envOutput" highlight="auto" placeholder="Hasil konversi..." />
      </div>
    </div>
  </section>

  <!-- 6. CSV <-> Markdown Table -->
  <section v-else-if="activeTool === 'csv-md'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <button type="button" class="tool-btn tool-btn-primary" @click="csvToMd">CSV → Markdown</button>
        <button type="button" class="tool-btn tool-btn-primary" @click="mdToCsv">Markdown → CSV</button>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" @click="csvMdInput = ''; csvMdOutput = ''; csvMdError = ''">Clear</button>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!csvMdOutput" @click="copyText(csvMdOutput, 'Output disalin!')">Copy Output</button>
      </div>
    </div>
    <div v-if="csvMdError" class="tool-alert tool-alert-error">{{ csvMdError }}</div>
    <div class="split-editor">
      <div class="editor-pane">
        <div class="pane-header"><span>Input (CSV atau Markdown Table)</span></div>
        <textarea v-model="csvMdInput" class="code-textarea" spellcheck="false" placeholder="nama,role,status&#10;Alice,Backend,Active&#10;Bob,Frontend,Active"></textarea>
      </div>
      <div class="editor-pane">
        <div class="pane-header"><span>Output</span></div>
        <textarea v-model="csvMdOutput" class="code-textarea" spellcheck="false" readonly placeholder="Hasil tabel..."></textarea>
      </div>
    </div>
  </section>

  <!-- 7. INI <-> JSON -->
  <section v-else-if="activeTool === 'ini-json'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <button type="button" class="tool-btn tool-btn-primary" @click="iniToJson">INI → JSON</button>
        <button type="button" class="tool-btn tool-btn-primary" @click="jsonToIni">JSON → INI</button>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" @click="iniInput = ''; iniOutput = ''; iniError = ''">Clear</button>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!iniOutput" @click="copyText(iniOutput, 'Output disalin!')">Copy Output</button>
      </div>
    </div>
    <div v-if="iniError" class="tool-alert tool-alert-error">{{ iniError }}</div>
    <div class="split-editor">
      <div class="editor-pane">
        <div class="pane-header"><span>Input (INI atau JSON)</span></div>
        <JsonCodeEditor v-model="iniInput" highlight="auto" placeholder="[server]&#10;host = 127.0.0.1&#10;port = 8080" />
      </div>
      <div class="editor-pane">
        <div class="pane-header"><span>Output</span></div>
        <JsonCodeView :value="iniOutput" highlight="auto" placeholder="Hasil konversi..." />
      </div>
    </div>
  </section>

  <!-- 8. Java .properties <-> JSON -->
  <section v-else-if="activeTool === 'props-json'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <button type="button" class="tool-btn tool-btn-primary" @click="propsToJson">.properties → JSON</button>
        <button type="button" class="tool-btn tool-btn-primary" @click="jsonToProps">JSON → .properties</button>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" @click="propsInput = ''; propsOutput = ''; propsError = ''">Clear</button>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!propsOutput" @click="copyText(propsOutput, 'Output disalin!')">Copy Output</button>
      </div>
    </div>
    <div v-if="propsError" class="tool-alert tool-alert-error">{{ propsError }}</div>
    <div class="split-editor">
      <div class="editor-pane">
        <div class="pane-header"><span>Input (.properties atau JSON)</span></div>
        <JsonCodeEditor v-model="propsInput" highlight="auto" placeholder="server.port=8080&#10;spring.application.name=demo" />
      </div>
      <div class="editor-pane">
        <div class="pane-header"><span>Output</span></div>
        <JsonCodeView :value="propsOutput" highlight="auto" placeholder="Hasil konversi..." />
      </div>
    </div>
  </section>

  <!-- 9. JSON -> TS / Go / Rust Struct -->
  <section v-else-if="activeTool === 'json-codegen'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <div class="segmented-control">
          <button type="button" class="seg-btn" :class="{ active: cgLang === 'ts' }" @click="cgLang = 'ts'">TypeScript</button>
          <button type="button" class="seg-btn" :class="{ active: cgLang === 'go' }" @click="cgLang = 'go'">Go Struct</button>
          <button type="button" class="seg-btn" :class="{ active: cgLang === 'rust' }" @click="cgLang = 'rust'">Rust Struct</button>
        </div>
        <input v-model="cgRootName" class="tool-input" style="width:140px" placeholder="RootName" />
        <button type="button" class="tool-btn tool-btn-primary" @click="runCodegen">Generate</button>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" @click="cgInput = ''; cgOutput = ''; cgError = ''">Clear</button>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!cgOutput" @click="copyText(cgOutput, 'Kode struct/interface disalin!')">Copy Code</button>
      </div>
    </div>
    <div v-if="cgError" class="tool-alert tool-alert-error">{{ cgError }}</div>
    <div class="split-editor">
      <div class="editor-pane">
        <div class="pane-header"><span>Contoh JSON</span></div>
        <JsonCodeEditor v-model="cgInput" highlight="always" placeholder='{"id":1,"username":"dev","tags":["go","vue"],"active":true}' />
      </div>
      <div class="editor-pane">
        <div class="pane-header"><span>Generated {{ cgLang.toUpperCase() }}</span></div>
        <textarea v-model="cgOutput" class="code-textarea" spellcheck="false" readonly></textarea>
      </div>
    </div>
  </section>

  <!-- 10. JSON Schema Generator & Validator -->
  <section v-else-if="activeTool === 'json-schema'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <button type="button" class="tool-btn tool-btn-primary" @click="generateJsonSchema">Generate Schema dari JSON</button>
        <button type="button" class="tool-btn tool-btn-emerald" @click="validateAgainstSchema">Validasi JSON vs Schema</button>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" @click="jsData = ''; jsSchema = ''; jsResult = null">Clear</button>
        <button type="button" class="tool-btn" :disabled="!jsSchema" @click="copyText(jsSchema, 'JSON Schema disalin!')">Copy Schema</button>
      </div>
    </div>
    <div v-if="jsResult" class="tool-alert" :class="jsResult.ok ? 'tool-alert-success' : 'tool-alert-error'">
      {{ jsResult.message }}
    </div>
    <div class="split-editor">
      <div class="editor-pane">
        <div class="pane-header"><span>JSON Data</span></div>
        <JsonCodeEditor v-model="jsData" highlight="always" placeholder="Paste JSON data di sini..." />
      </div>
      <div class="editor-pane">
        <div class="pane-header"><span>JSON Schema (Draft 2020-12)</span></div>
        <JsonCodeEditor v-model="jsSchema" highlight="always" placeholder="Schema akan ter-generate di sini atau paste schema untuk validasi..." />
      </div>
    </div>
  </section>

  <!-- 11. Base64 <-> File / Data URL -->
  <section v-else-if="activeTool === 'base64-file'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="segmented-control">
        <button type="button" class="seg-btn" :class="{ active: b64FileMode === 'to-b64' }" @click="b64FileMode = 'to-b64'">File → Base64 / Data URL</button>
        <button type="button" class="seg-btn" :class="{ active: b64FileMode === 'to-file' }" @click="b64FileMode = 'to-file'">Base64 / Data URL → File</button>
      </div>
      <div class="toolbar-group">
        <button v-if="b64FileMode === 'to-b64'" type="button" class="tool-btn tool-btn-emerald" :disabled="!b64FileDataUrl" @click="copyText(b64FileDataUrl, 'Data URL disalin!')">Copy Data URL</button>
        <button v-if="b64FileMode === 'to-b64'" type="button" class="tool-btn" :disabled="!b64FileRaw" @click="copyText(b64FileRaw, 'Raw Base64 disalin!')">Copy Raw</button>
        <button v-if="b64FileMode === 'to-file'" type="button" class="tool-btn tool-btn-emerald" :disabled="!b64DecodeInput.trim()" @click="downloadB64AsFile">Download File</button>
      </div>
    </div>
    <div v-if="b64FileMode === 'to-b64'" class="split-editor">
      <div class="editor-pane">
        <div class="pane-header"><span>Pilih File Lokal (PDF, ZIP, TXT, PNG, dll)</span><span class="pane-meta">{{ b64FileMeta }}</span></div>
        <div class="dropzone-box" style="margin:0.85rem" @click="b64FileInputRef?.click()">
          <input ref="b64FileInputRef" type="file" style="display:none" @change="onAnyFileSelect" />
          <p style="font-weight:700">Klik untuk memilih file apapun</p>
          <span class="pane-meta">100% dibaca di memori browser, tidak pernah di-upload</span>
        </div>
      </div>
      <div class="editor-pane">
        <div class="pane-header"><span>Data URL Output</span><span class="pane-meta">{{ b64FileDataUrl.length }} chars</span></div>
        <textarea :value="b64FileDataUrl" class="code-textarea" readonly placeholder="Data URL akan muncul di sini..."></textarea>
      </div>
    </div>
    <div v-else class="split-editor single-pane">
      <div class="editor-pane">
        <div class="pane-header">
          <span>Paste Base64 atau Data URL</span>
          <div class="pane-actions">
            <input v-model="b64DecodeName" class="tool-input" style="width:190px;padding:0.28rem 0.55rem" placeholder="nama-file.bin" />
            <button type="button" class="mini-link-btn" @click="b64DecodeInput = ''">Clear</button>
          </div>
        </div>
        <textarea v-model="b64DecodeInput" class="code-textarea" spellcheck="false" placeholder="Paste data:application/pdf;base64,... atau string Base64 mentah..."></textarea>
      </div>
    </div>
  </section>

  <!-- 12. SQL INSERT / Tabular -> JSON -->
  <section v-else-if="activeTool === 'sql-json'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <button type="button" class="tool-btn tool-btn-primary" @click="parseSqlToJson">Parse SQL / Tabel → JSON</button>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" @click="sqlInput = ''; sqlOutput = ''; sqlError = ''">Clear</button>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!sqlOutput" @click="copyText(sqlOutput, 'JSON disalin!')">Copy JSON</button>
      </div>
    </div>
    <div v-if="sqlError" class="tool-alert tool-alert-error">{{ sqlError }}</div>
    <div class="split-editor">
      <div class="editor-pane">
        <div class="pane-header"><span>SQL INSERT atau Output Tabel (psql/mysql)</span></div>
        <textarea v-model="sqlInput" class="code-textarea" spellcheck="false" placeholder="INSERT INTO users (id, name, active) VALUES (1, 'Budi', true), (2, 'Siti', false);&#10;&#10;Atau paste hasil tabel | id | name | dari terminal..."></textarea>
      </div>
      <div class="editor-pane">
        <div class="pane-header"><span>JSON Array Output</span></div>
        <JsonCodeView :value="sqlOutput" highlight="always" placeholder="Hasil JSON array akan muncul di sini..." />
      </div>
    </div>
  </section>

  <!-- 13. SQL CRUD Generator -->
  <section v-else-if="activeTool === 'sql-crud'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <label class="toolbar-label">
          Dialect:
          <select v-model="crud.dialect" class="tool-select">
            <option value="postgres">PostgreSQL ($1, $2)</option>
            <option value="mysql">MySQL / MariaDB (?)</option>
            <option value="sqlite">SQLite (?)</option>
            <option value="mssql">SQL Server (@p1, @p2)</option>
            <option value="named">Named (:col)</option>
          </select>
        </label>
        <label class="checkbox-label"><input v-model="crud.returning" type="checkbox" /> RETURNING *</label>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" @click="resetCrud">Clear</button>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!crudAllSql" @click="copyText(crudAllSql, 'Semua query CRUD disalin!')">Copy Semua SQL</button>
      </div>
    </div>

    <div class="info-grid" style="margin-bottom:1rem">
      <div class="info-card">
        <span class="info-label">Nama Tabel</span>
        <input v-model="crud.table" class="tool-input mono" placeholder="contoh: users" />
      </div>
      <div class="info-card">
        <span class="info-label">Primary Key</span>
        <input v-model="crud.pk" class="tool-input mono" placeholder="id" />
      </div>
      <div class="info-card" style="grid-column: 1 / -1">
        <span class="info-label">Daftar Kolom (pisahkan koma atau baris baru)</span>
        <input v-model="crud.columns" class="tool-input mono" placeholder="id, name, email, role, status, created_at" />
      </div>
    </div>

    <!-- Clause Builder (Pilih Preset atau Isi Sendiri) -->
    <div class="info-grid" style="margin-bottom:1rem">
      <div class="info-card">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.4rem">
          <span class="info-label">WHERE Clause</span>
          <select class="tool-select" style="padding:0.2rem 0.45rem;font-size:0.75rem" @change="applyWherePreset($event.target.value)">
            <option value="">Pilih preset...</option>
            <option value="pk">PK = param</option>
            <option value="active">status = 'active'</option>
            <option value="not_deleted">deleted_at IS NULL</option>
            <option value="last7d">created_at &gt;= NOW() - INTERVAL '7 days'</option>
            <option value="clear">Kosongkan</option>
          </select>
        </div>
        <input v-model="crud.where" class="tool-input mono" placeholder="Isi custom WHERE (tanpa kata WHERE)..." />
      </div>

      <div class="info-card">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.4rem">
          <span class="info-label">JOIN Clause (Opsional)</span>
          <select v-model="crud.joinType" class="tool-select" style="padding:0.2rem 0.45rem;font-size:0.75rem">
            <option value="">Tanpa JOIN</option>
            <option value="INNER JOIN">INNER JOIN</option>
            <option value="LEFT JOIN">LEFT JOIN</option>
            <option value="RIGHT JOIN">RIGHT JOIN</option>
          </select>
        </div>
        <input v-model="crud.joinExpr" class="tool-input mono" :disabled="!crud.joinType" placeholder="profiles p ON p.user_id = users.id" />
      </div>

      <div class="info-card">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.4rem">
          <span class="info-label">ORDER BY</span>
          <select class="tool-select" style="padding:0.2rem 0.45rem;font-size:0.75rem" @change="crud.orderBy = $event.target.value">
            <option value="">Pilih preset...</option>
            <option value="id DESC">id DESC</option>
            <option value="id ASC">id ASC</option>
            <option value="created_at DESC">created_at DESC</option>
            <option value="">Kosongkan</option>
          </select>
        </div>
        <input v-model="crud.orderBy" class="tool-input mono" placeholder="contoh: created_at DESC" />
      </div>

      <div class="info-card">
        <span class="info-label">GROUP BY / HAVING / LIMIT / OFFSET</span>
        <div style="display:flex;gap:0.4rem;flex-wrap:wrap">
          <input v-model="crud.groupBy" class="tool-input mono" style="flex:1;min-width:100px" placeholder="GROUP BY" />
          <input v-model="crud.having" class="tool-input mono" style="flex:1;min-width:100px" placeholder="HAVING" />
          <input v-model="crud.limit" class="tool-input mono" style="width:74px" placeholder="LIMIT" />
          <input v-model="crud.offset" class="tool-input mono" style="width:78px" placeholder="OFFSET" />
        </div>
      </div>
    </div>

    <div class="crud-grid">
      <div v-for="q in crudQueries" :key="q.label" class="editor-pane">
        <div class="pane-header">
          <span>{{ q.label }}</span>
          <button type="button" class="mini-link-btn" :disabled="!q.sql" @click="copyText(q.sql, `${q.label} disalin!`)">Copy</button>
        </div>
        <pre class="crud-pre">{{ q.sql || 'Isi nama tabel dan kolom di atas...' }}</pre>
      </div>
    </div>
  </section>

  <!-- 14. cURL <-> Fetch / Python / Go / Node / Java -->
  <section v-else-if="activeTool === 'curl-convert'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <select v-model="curlTarget" class="tool-select">
          <option value="fetch">JavaScript (fetch)</option>
          <option value="node">Node.js (axios)</option>
          <option value="python">Python (requests)</option>
          <option value="go">Go (net/http)</option>
          <option value="java">Java (HttpClient)</option>
        </select>
        <button type="button" class="tool-btn tool-btn-primary" @click="convertCurlToCode">cURL → Code</button>
        <button type="button" class="tool-btn" @click="convertFetchToCurl">fetch() → cURL</button>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" @click="curlInput = ''; curlOutput = ''; curlError = ''">Clear</button>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!curlOutput" @click="copyText(curlOutput, 'Kode disalin!')">Copy Output</button>
      </div>
    </div>
    <div v-if="curlError" class="tool-alert tool-alert-error">{{ curlError }}</div>
    <div class="split-editor">
      <div class="editor-pane">
        <div class="pane-header"><span>Input (cURL atau fetch)</span></div>
        <textarea v-model="curlInput" class="code-textarea" spellcheck="false" placeholder="curl -X POST https://api.example.com/v1/items -H 'Content-Type: application/json' -d '{&quot;name&quot;:&quot;demo&quot;}'"></textarea>
      </div>
      <div class="editor-pane">
        <div class="pane-header"><span>Output Code</span></div>
        <textarea v-model="curlOutput" class="code-textarea" spellcheck="false" readonly></textarea>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, reactive, computed } from 'vue';
import * as yaml from 'js-yaml';
import { html as beautifyHtml } from 'js-beautify';
import * as TOML from 'smol-toml';
import { XMLParser, XMLBuilder } from 'fast-xml-parser';
import JsonTreeNode from './JsonTreeNode.vue';
import JsonCodeView from './JsonCodeView.vue';
import JsonCodeEditor from './JsonCodeEditor.vue';
import { useToolCopy } from './useToolCopy';

defineProps({ activeTool: { type: String, required: true } });
const emit = defineEmits(['open-fullscreen']);
const { copyText, downloadBlob, toastStore } = useToolCopy();

/* ---- CSV helpers ---- */
const parseCsvRows = (text) => {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') inQuotes = false;
      else cell += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell);
      if (row.some((c) => c.trim() !== '')) rows.push(row);
      row = []; cell = '';
    } else cell += ch;
  }
  row.push(cell);
  if (row.some((c) => c.trim() !== '')) rows.push(row);
  return rows;
};

const toCsv = (arr) => {
  const list = Array.isArray(arr) ? arr : [arr];
  const headers = [...new Set(list.flatMap((o) => (o && typeof o === 'object' ? Object.keys(o) : ['value'])))];
  const esc = (v) => {
    const s = v === null || v === undefined ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [headers.join(','), ...list.map((o) => headers.map((h) => esc(o && typeof o === 'object' ? o[h] : o)).join(','))].join('\n');
};

/* ---- 1. JSON ---- */
const jsonInput = ref('');
const jsonOutput = ref('');
const jsonOutputLabel = ref('Output JSON');
const jsonIndent = ref(2);
const jsonError = ref('');
const jsonView = ref('text');
const jsonTreeData = ref(null);

const formatJson = () => {
  jsonError.value = '';
  try {
    const parsed = JSON.parse(jsonInput.value);
    jsonTreeData.value = parsed;
    const space = jsonIndent.value === 'tab' ? '\t' : Number(jsonIndent.value);
    jsonOutput.value = JSON.stringify(parsed, null, space);
    jsonOutputLabel.value = 'Output JSON (Beautified)';
  } catch (e) { jsonError.value = `JSON tidak valid: ${e.message}`; }
};
const minifyJson = () => {
  jsonError.value = '';
  try {
    const parsed = JSON.parse(jsonInput.value);
    jsonTreeData.value = parsed;
    jsonOutput.value = JSON.stringify(parsed);
    jsonOutputLabel.value = 'Output JSON (Minified)';
  } catch (e) { jsonError.value = `JSON tidak valid: ${e.message}`; }
};
const convertJsonToYaml = () => {
  jsonError.value = '';
  try {
    jsonOutput.value = yaml.dump(JSON.parse(jsonInput.value), { indent: 2, lineWidth: -1 });
    jsonOutputLabel.value = 'Output YAML';
    jsonView.value = 'text';
  } catch (e) { jsonError.value = `Gagal konversi: ${e.message}`; }
};
const openJsonTree = () => {
  jsonView.value = 'tree';
  jsonError.value = '';
  if (!jsonInput.value.trim()) { jsonTreeData.value = null; return; }
  try { jsonTreeData.value = JSON.parse(jsonInput.value); }
  catch (e) { jsonError.value = `JSON tidak valid: ${e.message}`; }
};

/* ---- 2. YAML ---- */
const yamlInput = ref('');
const yamlOutput = ref('');
const yamlOutputLabel = ref('Output YAML');
const yamlIndent = ref(2);
const yamlError = ref('');

const formatYaml = () => {
  yamlError.value = '';
  try {
    yamlOutput.value = yaml.dump(yaml.load(yamlInput.value), { indent: Number(yamlIndent.value), lineWidth: -1, noRefs: true });
    yamlOutputLabel.value = 'Output YAML (Beautified)';
  } catch (e) { yamlError.value = `YAML tidak valid: ${e.message}`; }
};
const convertYamlToJson = () => {
  yamlError.value = '';
  try {
    yamlOutput.value = JSON.stringify(yaml.load(yamlInput.value), null, 2);
    yamlOutputLabel.value = 'Output JSON';
  } catch (e) { yamlError.value = `Gagal konversi: ${e.message}`; }
};

/* ---- 3. HTML ---- */
const htmlInput = ref('');
const htmlViewMode = ref('split');
const formatHtml = () => {
  htmlInput.value = beautifyHtml(htmlInput.value, { indent_size: 2, wrap_line_length: 100 });
  toastStore.showToast('HTML berhasil di-beautify!');
};
const minifyHtml = () => {
  htmlInput.value = htmlInput.value.replace(/<!--[\s\S]*?-->/g, '').replace(/>\s+</g, '><').replace(/\s{2,}/g, ' ').trim();
  toastStore.showToast('HTML berhasil di-minify!');
};

/* ---- 4. Multi-Format ---- */
const mfFrom = ref('json');
const mfTo = ref('toml');
const mfInput = ref('');
const mfOutput = ref('');
const mfError = ref('');
const xmlParser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@_' });
const xmlBuilder = new XMLBuilder({ ignoreAttributes: false, attributeNamePrefix: '@_', format: true, indentBy: '  ' });

const runMultiFormat = () => {
  mfError.value = '';
  try {
    let data;
    if (mfFrom.value === 'json') data = JSON.parse(mfInput.value);
    else if (mfFrom.value === 'yaml') data = yaml.load(mfInput.value);
    else if (mfFrom.value === 'toml') data = TOML.parse(mfInput.value);
    else if (mfFrom.value === 'xml') data = xmlParser.parse(mfInput.value);
    else if (mfFrom.value === 'csv') {
      const rows = parseCsvRows(mfInput.value);
      const [headers, ...body] = rows;
      data = body.map((r) => Object.fromEntries(headers.map((h, i) => [h.trim(), r[i] ?? ''])));
    }

    if (mfTo.value === 'json') mfOutput.value = JSON.stringify(data, null, 2);
    else if (mfTo.value === 'yaml') mfOutput.value = yaml.dump(data, { indent: 2, lineWidth: -1 });
    else if (mfTo.value === 'toml') mfOutput.value = TOML.stringify(Array.isArray(data) ? { items: data } : data);
    else if (mfTo.value === 'xml') mfOutput.value = xmlBuilder.build(Array.isArray(data) ? { root: { item: data } } : data);
    else if (mfTo.value === 'csv') mfOutput.value = toCsv(data);
  } catch (e) { mfError.value = `Gagal konversi (${mfFrom.value} → ${mfTo.value}): ${e.message}`; }
};
const swapMultiFormat = () => {
  [mfFrom.value, mfTo.value] = [mfTo.value, mfFrom.value];
  [mfInput.value, mfOutput.value] = [mfOutput.value, mfInput.value];
  mfError.value = '';
};

/* ---- 5. .env <-> JSON ---- */
const envInput = ref('');
const envOutput = ref('');
const envError = ref('');
const envNestMode = ref('flat');

const envToJson = () => {
  envError.value = '';
  try {
    const obj = {};
    envInput.value.split(/\r?\n/).forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) return;
      const idx = trimmed.indexOf('=');
      if (idx === -1) return;
      const key = trimmed.slice(0, idx).trim();
      let val = trimmed.slice(idx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) val = val.slice(1, -1);
      if (envNestMode.value === 'nested') {
        const parts = key.toLowerCase().split('_');
        let cur = obj;
        parts.forEach((p, i) => {
          if (i === parts.length - 1) cur[p] = val;
          else { if (typeof cur[p] !== 'object' || cur[p] === null) cur[p] = {}; cur = cur[p]; }
        });
      } else {
        obj[key] = val;
      }
    });
    envOutput.value = JSON.stringify(obj, null, 2);
  } catch (e) { envError.value = e.message; }
};

const flattenObj = (obj, prefix = '', out = {}) => {
  Object.entries(obj || {}).forEach(([k, v]) => {
    const key = prefix ? `${prefix}_${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) flattenObj(v, key, out);
    else out[key.toUpperCase()] = v === null || v === undefined ? '' : String(v);
  });
  return out;
};

const jsonToEnv = () => {
  envError.value = '';
  try {
    const parsed = JSON.parse(envInput.value);
    const flat = flattenObj(parsed);
    envOutput.value = Object.entries(flat)
      .map(([k, v]) => `${k}=${/[\s#="']/.test(v) ? JSON.stringify(v) : v}`)
      .join('\n');
  } catch (e) { envError.value = `JSON tidak valid: ${e.message}`; }
};

/* ---- 6. CSV <-> Markdown ---- */
const csvMdInput = ref('');
const csvMdOutput = ref('');
const csvMdError = ref('');

const csvToMd = () => {
  csvMdError.value = '';
  const rows = parseCsvRows(csvMdInput.value);
  if (!rows.length) { csvMdError.value = 'Input CSV kosong.'; return; }
  const cols = Math.max(...rows.map((r) => r.length));
  const norm = rows.map((r) => Array.from({ length: cols }, (_, i) => (r[i] ?? '').trim().replace(/\|/g, '\\|')));
  const [head, ...body] = norm;
  const sep = head.map(() => '---');
  csvMdOutput.value = [
    `| ${head.join(' | ')} |`,
    `| ${sep.join(' | ')} |`,
    ...body.map((r) => `| ${r.join(' | ')} |`),
  ].join('\n');
};

const mdToCsv = () => {
  csvMdError.value = '';
  const lines = csvMdInput.value.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.startsWith('|'));
  if (lines.length < 2) { csvMdError.value = 'Format tabel Markdown tidak valid.'; return; }
  const rows = lines
    .filter((l) => !/^\|[\s:-]+(\|[\s:-]+)*\|?$/.test(l))
    .map((l) => l.replace(/^\||\|$/g, '').split('|').map((c) => {
      const s = c.trim();
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    }).join(','));
  csvMdOutput.value = rows.join('\n');
};

/* ---- 7. INI <-> JSON ---- */
const iniInput = ref('');
const iniOutput = ref('');
const iniError = ref('');

const iniToJson = () => {
  iniError.value = '';
  const result = {};
  let section = null;
  iniInput.value.split(/\r?\n/).forEach((line) => {
    const t = line.trim();
    if (!t || t.startsWith(';') || t.startsWith('#')) return;
    const sec = t.match(/^\[([^\]]+)\]$/);
    if (sec) { section = sec[1].trim(); result[section] = result[section] || {}; return; }
    const idx = t.indexOf('=');
    if (idx === -1) return;
    const k = t.slice(0, idx).trim();
    const v = t.slice(idx + 1).trim();
    if (section) result[section][k] = v; else result[k] = v;
  });
  iniOutput.value = JSON.stringify(result, null, 2);
};

const jsonToIni = () => {
  iniError.value = '';
  try {
    const obj = JSON.parse(iniInput.value);
    const lines = [];
    Object.entries(obj).forEach(([k, v]) => {
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        lines.push(`\n[${k}]`);
        Object.entries(v).forEach(([sk, sv]) => lines.push(`${sk} = ${sv}`));
      } else {
        lines.push(`${k} = ${v}`);
      }
    });
    iniOutput.value = lines.join('\n').trim();
  } catch (e) { iniError.value = `JSON tidak valid: ${e.message}`; }
};

/* ---- 8. Java .properties <-> JSON ---- */
const propsInput = ref('');
const propsOutput = ref('');
const propsError = ref('');

const propsToJson = () => {
  propsError.value = '';
  const root = {};
  propsInput.value.split(/\r?\n/).forEach((line) => {
    const t = line.trim();
    if (!t || t.startsWith('#') || t.startsWith('!')) return;
    const m = t.match(/^([^=:]+)[=:](.*)$/);
    if (!m) return;
    const keys = m[1].trim().split('.');
    const val = m[2].trim();
    let cur = root;
    keys.forEach((k, i) => {
      if (i === keys.length - 1) cur[k] = val;
      else { if (typeof cur[k] !== 'object' || cur[k] === null) cur[k] = {}; cur = cur[k]; }
    });
  });
  propsOutput.value = JSON.stringify(root, null, 2);
};

const jsonToProps = () => {
  propsError.value = '';
  try {
    const parsed = JSON.parse(propsInput.value);
    const out = [];
    const walk = (o, p = '') => {
      Object.entries(o || {}).forEach(([k, v]) => {
        const key = p ? `${p}.${k}` : k;
        if (v && typeof v === 'object' && !Array.isArray(v)) walk(v, key);
        else out.push(`${key}=${v ?? ''}`);
      });
    };
    walk(parsed);
    propsOutput.value = out.join('\n');
  } catch (e) { propsError.value = `JSON tidak valid: ${e.message}`; }
};

/* ---- 9. JSON -> TS / Go / Rust ---- */
const cgLang = ref('ts');
const cgRootName = ref('Root');
const cgInput = ref('');
const cgOutput = ref('');
const cgError = ref('');

const pascal = (s) => s.replace(/(^|[^a-zA-Z0-9]+)([a-zA-Z0-9])/g, (_, __, c) => c.toUpperCase()).replace(/[^a-zA-Z0-9]/g, '') || 'Item';

const runCodegen = () => {
  cgError.value = '';
  try {
    const parsed = JSON.parse(cgInput.value);
    const rootObj = Array.isArray(parsed) ? (parsed[0] || {}) : parsed;
    const defs = [];
    const name = pascal(cgRootName.value || 'Root');

    const genTs = (obj, nm) => {
      const fields = Object.entries(obj).map(([k, v]) => {
        let t = 'unknown';
        if (v === null) t = 'null';
        else if (Array.isArray(v)) {
          if (v.length && typeof v[0] === 'object' && v[0] !== null) { const sub = pascal(k); genTs(v[0], sub); t = `${sub}[]`; }
          else t = `${v.length ? typeof v[0] : 'unknown'}[]`;
        } else if (typeof v === 'object') { const sub = pascal(k); genTs(v, sub); t = sub; }
        else t = typeof v;
        return `  ${/^[a-zA-Z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)}: ${t};`;
      });
      defs.push(`export interface ${nm} {\n${fields.join('\n')}\n}`);
    };

    const genGo = (obj, nm) => {
      const fields = Object.entries(obj).map(([k, v]) => {
        let t = 'any';
        if (typeof v === 'string') t = 'string';
        else if (typeof v === 'boolean') t = 'bool';
        else if (typeof v === 'number') t = Number.isInteger(v) ? 'int64' : 'float64';
        else if (Array.isArray(v)) {
          if (v.length && typeof v[0] === 'object' && v[0] !== null) { const sub = pascal(k); genGo(v[0], sub); t = `[]${sub}`; }
          else t = `[]${v.length ? (typeof v[0] === 'number' ? 'float64' : typeof v[0] === 'boolean' ? 'bool' : 'string') : 'any'}`;
        } else if (v && typeof v === 'object') { const sub = pascal(k); genGo(v, sub); t = sub; }
        return `\t${pascal(k)} ${t} \`json:"${k}"\``;
      });
      defs.push(`type ${nm} struct {\n${fields.join('\n')}\n}`);
    };

    const genRust = (obj, nm) => {
      const fields = Object.entries(obj).map(([k, v]) => {
        let t = 'serde_json::Value';
        if (typeof v === 'string') t = 'String';
        else if (typeof v === 'boolean') t = 'bool';
        else if (typeof v === 'number') t = Number.isInteger(v) ? 'i64' : 'f64';
        else if (Array.isArray(v)) {
          if (v.length && typeof v[0] === 'object' && v[0] !== null) { const sub = pascal(k); genRust(v[0], sub); t = `Vec<${sub}>`; }
          else t = `Vec<${v.length ? (typeof v[0] === 'number' ? 'f64' : typeof v[0] === 'boolean' ? 'bool' : 'String') : 'serde_json::Value'}>`;
        } else if (v && typeof v === 'object') { const sub = pascal(k); genRust(v, sub); t = sub; }
        const rustKey = k.replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase();
        const rename = rustKey !== k ? `    #[serde(rename = "${k}")]\n` : '';
        return `${rename}    pub ${rustKey}: ${t},`;
      });
      defs.push(`#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]\npub struct ${nm} {\n${fields.join('\n')}\n}`);
    };

    if (cgLang.value === 'ts') genTs(rootObj, name);
    else if (cgLang.value === 'go') genGo(rootObj, name);
    else genRust(rootObj, name);
    cgOutput.value = defs.reverse().join('\n\n');
  } catch (e) { cgError.value = `JSON tidak valid: ${e.message}`; }
};

/* ---- 10. JSON Schema ---- */
const jsData = ref('');
const jsSchema = ref('');
const jsResult = ref(null);

const inferSchema = (val) => {
  if (val === null) return { type: 'null' };
  if (Array.isArray(val)) return { type: 'array', items: val.length ? inferSchema(val[0]) : {} };
  if (typeof val === 'object') {
    const props = {};
    Object.entries(val).forEach(([k, v]) => { props[k] = inferSchema(v); });
    return { type: 'object', properties: props, required: Object.keys(val) };
  }
  if (typeof val === 'number') return { type: Number.isInteger(val) ? 'integer' : 'number' };
  return { type: typeof val };
};

const generateJsonSchema = () => {
  jsResult.value = null;
  try {
    const parsed = JSON.parse(jsData.value);
    const schema = { $schema: 'https://json-schema.org/draft/2020-12/schema', ...inferSchema(parsed) };
    jsSchema.value = JSON.stringify(schema, null, 2);
    jsResult.value = { ok: true, message: 'JSON Schema berhasil dibuat.' };
  } catch (e) { jsResult.value = { ok: false, message: `JSON tidak valid: ${e.message}` }; }
};

const validateNode = (data, schema, path = '$', errors = []) => {
  if (!schema || typeof schema !== 'object') return errors;
  const actualType = data === null ? 'null' : Array.isArray(data) ? 'array' : typeof data;
  if (schema.type) {
    const ok = schema.type === 'integer' ? Number.isInteger(data) : actualType === schema.type;
    if (!ok) errors.push(`${path}: diharapkan ${schema.type}, ditemukan ${actualType}`);
  }
  if (schema.required && actualType === 'object') {
    schema.required.forEach((req) => { if (!(req in data)) errors.push(`${path}.${req}: field wajib tidak ada`); });
  }
  if (schema.properties && actualType === 'object') {
    Object.entries(schema.properties).forEach(([k, sub]) => { if (k in data) validateNode(data[k], sub, `${path}.${k}`, errors); });
  }
  if (schema.items && actualType === 'array') {
    data.forEach((el, i) => validateNode(el, schema.items, `${path}[${i}]`, errors));
  }
  return errors;
};

const validateAgainstSchema = () => {
  try {
    const data = JSON.parse(jsData.value);
    const schema = JSON.parse(jsSchema.value);
    const errs = validateNode(data, schema);
    jsResult.value = errs.length
      ? { ok: false, message: `Validasi gagal (${errs.length} error): ${errs.slice(0, 5).join(' | ')}` }
      : { ok: true, message: 'Valid! Data JSON sesuai dengan JSON Schema.' };
  } catch (e) { jsResult.value = { ok: false, message: `Error parse JSON/Schema: ${e.message}` }; }
};

/* ---- 11. Base64 <-> File ---- */
const b64FileMode = ref('to-b64');
const b64FileInputRef = ref(null);
const b64FileDataUrl = ref('');
const b64FileRaw = ref('');
const b64FileMeta = ref('');
const b64DecodeInput = ref('');
const b64DecodeName = ref('decoded-file.bin');

const onAnyFileSelect = (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  b64FileMeta.value = `${file.name} (${file.type || 'application/octet-stream'}, ${(file.size / 1024).toFixed(1)} KB)`;
  const reader = new FileReader();
  reader.onload = () => {
    const res = String(reader.result || '');
    b64FileDataUrl.value = res;
    b64FileRaw.value = res.includes(',') ? res.split(',')[1] : res;
  };
  reader.readAsDataURL(file);
};

const downloadB64AsFile = () => {
  try {
    const raw = b64DecodeInput.value.trim();
    const match = raw.match(/^data:([^;]+);base64,([\s\S]*)$/i);
    const mime = match ? match[1] : 'application/octet-stream';
    const b64 = (match ? match[2] : raw).replace(/\s+/g, '');
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    downloadBlob(new Blob([bytes], { type: mime }), b64DecodeName.value || 'decoded-file.bin');
  } catch { toastStore.showToast('String Base64 tidak valid.'); }
};

/* ---- 12. SQL -> JSON ---- */
const sqlInput = ref('');
const sqlOutput = ref('');
const sqlError = ref('');

const parseSqlVal = (raw) => {
  const s = raw.trim();
  if (/^null$/i.test(s)) return null;
  if (/^true$/i.test(s)) return true;
  if (/^false$/i.test(s)) return false;
  if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
  if ((s.startsWith("'") && s.endsWith("'")) || (s.startsWith('"') && s.endsWith('"'))) {
    return s.slice(1, -1).replace(/''/g, "'");
  }
  return s;
};

const parseSqlToJson = () => {
  sqlError.value = '';
  const txt = sqlInput.value.trim();
  if (!txt) return;
  // 1) Try SQL INSERT
  const insMatch = txt.match(/INSERT\s+INTO\s+[`"\w.]+\s*\(([^)]+)\)\s*VALUES\s*([\s\S]+);?$/i);
  if (insMatch) {
    const cols = insMatch[1].split(',').map((c) => c.trim().replace(/^[`"[]|[`"\]]$/g, ''));
    const tuples = [...insMatch[2].matchAll(/\(([^()]+)\)/g)].map((m) => m[1]);
    const rows = tuples.map((t) => {
      const vals = t.match(/(?:'(?:''|[^'])*'|"(?:""|[^"])*"|[^,]+)/g) || [];
      return Object.fromEntries(cols.map((c, i) => [c, parseSqlVal(vals[i] ?? 'NULL')]));
    });
    sqlOutput.value = JSON.stringify(rows, null, 2);
    return;
  }
  // 2) Try Pipe-separated SQL query result table
  const lines = txt.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.includes('|') && !/^[+\-|=\s]+$/.test(l));
  if (lines.length >= 2) {
    const splitPipe = (l) => l.replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
    const headers = splitPipe(lines[0]);
    const rows = lines.slice(1).map((l) => {
      const vals = splitPipe(l);
      return Object.fromEntries(headers.map((h, i) => [h, parseSqlVal(vals[i] ?? '')]));
    });
    sqlOutput.value = JSON.stringify(rows, null, 2);
    return;
  }
  sqlError.value = 'Format tidak dikenali. Gunakan SQL INSERT INTO ... VALUES (...) atau tabel hasil query dengan pemisah "|".';
};

/* ---- 13. SQL CRUD Generator ---- */
const crud = reactive({
  dialect: 'postgres',
  table: '',
  pk: 'id',
  columns: '',
  where: '',
  joinType: '',
  joinExpr: '',
  groupBy: '',
  having: '',
  orderBy: '',
  limit: '',
  offset: '',
  returning: false,
});

const resetCrud = () => {
  crud.table = '';
  crud.pk = 'id';
  crud.columns = '';
  crud.where = '';
  crud.joinType = '';
  crud.joinExpr = '';
  crud.groupBy = '';
  crud.having = '';
  crud.orderBy = '';
  crud.limit = '';
  crud.offset = '';
};

const paramAt = (idx, col) => {
  if (crud.dialect === 'postgres') return `$${idx}`;
  if (crud.dialect === 'mssql') return `@p${idx}`;
  if (crud.dialect === 'named') return `:${col}`;
  return '?';
};

const applyWherePreset = (preset) => {
  const pk = crud.pk.trim() || 'id';
  if (preset === 'pk') crud.where = `${pk} = ${paramAt(1, pk)}`;
  else if (preset === 'active') crud.where = `status = 'active'`;
  else if (preset === 'not_deleted') crud.where = 'deleted_at IS NULL';
  else if (preset === 'last7d') crud.where = "created_at >= NOW() - INTERVAL '7 days'";
  else if (preset === 'clear') crud.where = '';
};

const crudQueries = computed(() => {
  const tbl = crud.table.trim();
  const cols = crud.columns.split(/[,\n]+/).map((c) => c.trim()).filter(Boolean);
  if (!tbl || !cols.length) {
    return ['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'UPSERT'].map((label) => ({ label, sql: '' }));
  }
  const pk = crud.pk.trim() || cols[0];
  const nonPk = cols.filter((c) => c !== pk);
  const insertCols = nonPk.length ? nonPk : cols;
  const ret = crud.returning && (crud.dialect === 'postgres' || crud.dialect === 'sqlite') ? '\nRETURNING *' : '';

  // SELECT
  const selectParts = [`SELECT ${cols.join(', ')}`, `FROM ${tbl}`];
  if (crud.joinType && crud.joinExpr.trim()) selectParts.push(`${crud.joinType} ${crud.joinExpr.trim()}`);
  if (crud.where.trim()) selectParts.push(`WHERE ${crud.where.trim()}`);
  if (crud.groupBy.trim()) selectParts.push(`GROUP BY ${crud.groupBy.trim()}`);
  if (crud.having.trim()) selectParts.push(`HAVING ${crud.having.trim()}`);
  if (crud.orderBy.trim()) selectParts.push(`ORDER BY ${crud.orderBy.trim()}`);
  if (crud.limit.trim()) selectParts.push(`LIMIT ${crud.limit.trim()}`);
  if (crud.offset.trim()) selectParts.push(`OFFSET ${crud.offset.trim()}`);
  const selectSql = `${selectParts.join('\n')};`;

  // INSERT
  const insertVals = insertCols.map((c, i) => paramAt(i + 1, c)).join(', ');
  const insertSql = `INSERT INTO ${tbl} (${insertCols.join(', ')})\nVALUES (${insertVals})${ret};`;

  // UPDATE
  const setLines = insertCols.map((c, i) => `  ${c} = ${paramAt(i + 1, c)}`).join(',\n');
  const updWhere = crud.where.trim() || `${pk} = ${paramAt(insertCols.length + 1, pk)}`;
  const updateSql = `UPDATE ${tbl}\nSET\n${setLines}\nWHERE ${updWhere}${ret};`;

  // DELETE
  const delWhere = crud.where.trim() || `${pk} = ${paramAt(1, pk)}`;
  const deleteSql = `DELETE FROM ${tbl}\nWHERE ${delWhere}${ret};`;

  // UPSERT
  const allVals = cols.map((c, i) => paramAt(i + 1, c)).join(', ');
  let upsertSql;
  if (crud.dialect === 'mysql') {
    const updCols = (nonPk.length ? nonPk : cols).map((c) => `${c} = VALUES(${c})`).join(', ');
    upsertSql = `INSERT INTO ${tbl} (${cols.join(', ')})\nVALUES (${allVals})\nON DUPLICATE KEY UPDATE ${updCols};`;
  } else {
    const updCols = (nonPk.length ? nonPk : cols).map((c) => `${c} = EXCLUDED.${c}`).join(', ');
    upsertSql = `INSERT INTO ${tbl} (${cols.join(', ')})\nVALUES (${allVals})\nON CONFLICT (${pk}) DO UPDATE SET ${updCols}${ret};`;
  }

  return [
    { label: 'SELECT', sql: selectSql },
    { label: 'INSERT', sql: insertSql },
    { label: 'UPDATE', sql: updateSql },
    { label: 'DELETE', sql: deleteSql },
    { label: 'UPSERT', sql: upsertSql },
  ];
});

const crudAllSql = computed(() => crudQueries.value.filter((q) => q.sql).map((q) => `-- ${q.label}\n${q.sql}`).join('\n\n'));

/* ---- 14. cURL <-> Code ---- */
const curlTarget = ref('fetch');
const curlInput = ref('');
const curlOutput = ref('');
const curlError = ref('');

const parseCurl = (cmd) => {
  const tokens = cmd.replace(/\\\r?\n/g, ' ').match(/(?:'[^']*'|"[^"]*"|\S+)/g) || [];
  let method = 'GET';
  let url = '';
  const headers = {};
  let body = '';
  const strip = (s) => s.replace(/^['"]|['"]$/g, '');
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t === '-X' || t === '--request') { method = strip(tokens[++i] || 'GET').toUpperCase(); }
    else if (t === '-H' || t === '--header') {
      const h = strip(tokens[++i] || '');
      const idx = h.indexOf(':');
      if (idx > 0) headers[h.slice(0, idx).trim()] = h.slice(idx + 1).trim();
    } else if (['-d', '--data', '--data-raw', '--data-binary'].includes(t)) {
      body = strip(tokens[++i] || '');
      if (method === 'GET') method = 'POST';
    } else if (/^['"]?https?:\/\//i.test(t)) {
      url = strip(t);
    }
  }
  if (!url) throw new Error('URL tidak ditemukan dalam perintah cURL.');
  return { method, url, headers, body };
};

const convertCurlToCode = () => {
  curlError.value = '';
  try {
    const { method, url, headers, body } = parseCurl(curlInput.value);
    const hdrJson = JSON.stringify(headers, null, 2);
    if (curlTarget.value === 'fetch') {
      curlOutput.value = `const res = await fetch(${JSON.stringify(url)}, {\n  method: ${JSON.stringify(method)},\n  headers: ${hdrJson}${body ? `,\n  body: ${JSON.stringify(body)}` : ''}\n});\nconst data = await res.json();`;
    } else if (curlTarget.value === 'node') {
      curlOutput.value = `import axios from 'axios';\n\nconst { data } = await axios({\n  method: ${JSON.stringify(method)},\n  url: ${JSON.stringify(url)},\n  headers: ${hdrJson}${body ? `,\n  data: ${JSON.stringify(body)}` : ''}\n});`;
    } else if (curlTarget.value === 'python') {
      curlOutput.value = `import requests\n\nres = requests.request(\n    ${JSON.stringify(method)},\n    ${JSON.stringify(url)},\n    headers=${hdrJson}${body ? `,\n    data=${JSON.stringify(body)}` : ''}\n)\nprint(res.text)`;
    } else if (curlTarget.value === 'go') {
      const hdrLines = Object.entries(headers).map(([k, v]) => `\treq.Header.Set(${JSON.stringify(k)}, ${JSON.stringify(v)})`).join('\n');
      curlOutput.value = `req, _ := http.NewRequest(${JSON.stringify(method)}, ${JSON.stringify(url)}, ${body ? `strings.NewReader(${JSON.stringify(body)})` : 'nil'})\n${hdrLines}\nresp, err := http.DefaultClient.Do(req)`;
    } else {
      const hdrLines = Object.entries(headers).map(([k, v]) => `    .header(${JSON.stringify(k)}, ${JSON.stringify(v)})`).join('\n');
      curlOutput.value = `HttpRequest req = HttpRequest.newBuilder()\n    .uri(URI.create(${JSON.stringify(url)}))\n${hdrLines}\n    .method(${JSON.stringify(method)}, ${body ? `HttpRequest.BodyPublishers.ofString(${JSON.stringify(body)})` : 'HttpRequest.BodyPublishers.noBody()'})\n    .build();\nHttpResponse<String> res = HttpClient.newHttpClient().send(req, HttpResponse.BodyHandlers.ofString());`;
    }
  } catch (e) { curlError.value = e.message; }
};

const convertFetchToCurl = () => {
  curlError.value = '';
  const txt = curlInput.value;
  const urlMatch = txt.match(/fetch\s*\(\s*['"`]([^'"`]+)['"`]/);
  if (!urlMatch) { curlError.value = 'Format fetch("https://...") tidak ditemukan.'; return; }
  const methodMatch = txt.match(/method\s*:\s*['"`]([A-Z]+)['"`]/i);
  const bodyMatch = txt.match(/body\s*:\s*(['"`])([\s\S]*?)\1/);
  const parts = [`curl -X ${(methodMatch?.[1] || 'GET').toUpperCase()} '${urlMatch[1]}'`];
  if (bodyMatch?.[2]) parts.push(`-d '${bodyMatch[2]}'`);
  curlOutput.value = parts.join(' \\\n  ');
};
</script>

<style scoped>
.html-frame {
  width: 100%;
  min-height: clamp(420px, 55vh, 640px);
  border: none;
  background: #ffffff;
}
.tree-scroll {
  min-height: clamp(420px, 55vh, 640px);
  max-height: 680px;
  overflow: auto;
  padding: 0.9rem;
}
.crud-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}
.crud-pre {
  margin: 0;
  padding: 0.9rem 1rem;
  font-family: var(--font-mono);
  font-size: 0.85rem;
  line-height: 1.55;
  white-space: pre-wrap;
  word-break: break-word;
  color: var(--text-main);
}
@media (max-width: 900px) {
  .crud-grid {
    grid-template-columns: 1fr;
  }
}
</style>
