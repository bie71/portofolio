<template>
  <!-- 1. Timestamp <-> Tanggal (Epoch <-> Lokal + Signature Presets) -->
  <section v-if="activeTool === 'timestamp-tool'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group" style="flex:1">
        <input v-model="tsInput" class="tool-input mono" style="flex:1;min-width:220px" placeholder="Epoch Unix (detik/ms) atau ISO 8601..." />
        <button type="button" class="tool-btn tool-btn-primary" @click="setTsOffset(0)">Sekarang</button>
        <button type="button" class="tool-btn" @click="setTsOffset(300)">+5m</button>
        <button type="button" class="tool-btn" @click="setTsOffset(900)">+15m</button>
        <button type="button" class="tool-btn" @click="setTsOffset(3600)">+1j</button>
        <button type="button" class="tool-btn" @click="setTsOffset(86400)">+24j</button>
      </div>
    </div>

    <!-- Local Date-Time Picker -> Epoch -->
    <div class="info-card" style="margin-bottom:1rem">
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.75rem">
        <label class="toolbar-label" style="margin:0">
          <strong>Tanggal &amp; Waktu Lokal → Epoch Unix:</strong>
          <input v-model="tsLocalPicker" type="datetime-local" step="1" class="tool-input mono" @input="syncFromLocalPicker" />
        </label>
        <span class="pane-meta">Ubah tanggal lokal untuk langsung mendapat Epoch (detik/ms) siap pakai untuk signature API/JWT</span>
      </div>
    </div>

    <div v-if="tsInfo.error" class="tool-alert tool-alert-error">{{ tsInfo.error }}</div>
    <div v-else-if="tsInfo.ok" class="info-grid">
      <div class="info-card"><div style="display:flex;justify-content:space-between"><span class="info-label">Unix Epoch (Detik)</span><button type="button" class="mini-link-btn" @click="copyText(tsInfo.unixSec, 'Epoch detik disalin!')">Copy</button></div><code class="info-value" style="color:var(--accent-cyan)">{{ tsInfo.unixSec }}</code></div>
      <div class="info-card"><div style="display:flex;justify-content:space-between"><span class="info-label">Unix Epoch (Milidetik)</span><button type="button" class="mini-link-btn" @click="copyText(tsInfo.unixMs, 'Epoch ms disalin!')">Copy</button></div><code class="info-value" style="color:var(--accent-cyan)">{{ tsInfo.unixMs }}</code></div>
      <div class="info-card"><div style="display:flex;justify-content:space-between"><span class="info-label">ISO 8601 (UTC)</span><button type="button" class="mini-link-btn" @click="copyText(tsInfo.iso)">Copy</button></div><code class="info-value">{{ tsInfo.iso }}</code></div>
      <div class="info-card"><div style="display:flex;justify-content:space-between"><span class="info-label">ISO 8601 (Lokal)</span><button type="button" class="mini-link-btn" @click="copyText(tsInfo.isoLocal)">Copy</button></div><code class="info-value">{{ tsInfo.isoLocal }}</code></div>
      <div class="info-card"><span class="info-label">Waktu Lokal Browser</span><span class="info-value">{{ tsInfo.localReadable }}</span></div>
      <div class="info-card"><span class="info-label">WIB (Asia/Jakarta)</span><span class="info-value">{{ tsInfo.wib }}</span></div>
      <div class="info-card"><span class="info-label">WITA / WIT</span><span class="info-value">{{ tsInfo.wita }}</span><span class="info-sub">WIT: {{ tsInfo.wit }}</span></div>
      <div class="info-card"><span class="info-label">RFC 2822 &amp; Relatif</span><span class="info-value">{{ tsInfo.relative }}</span><span class="info-sub">{{ tsInfo.rfc }}</span></div>
    </div>
  </section>

  <!-- 2. Timezone Converter -->
  <section v-else-if="activeTool === 'timezone-conv'" class="tool-panel">
    <div class="tool-toolbar">
      <label class="toolbar-label">Pilih Waktu Lokal:
        <input v-model="tzDateTime" type="datetime-local" class="tool-input" />
      </label>
      <button type="button" class="tool-btn tool-btn-primary" @click="resetTzNow">Waktu Sekarang</button>
    </div>
    <div class="info-grid">
      <div v-for="z in tzRows" :key="z.zone" class="info-card">
        <span class="info-label">{{ z.label }}</span>
        <span class="info-value">{{ z.formatted }}</span>
        <span class="info-sub">{{ z.zone }}</span>
      </div>
    </div>
  </section>

  <!-- 3. Number Base Converter -->
  <section v-else-if="activeTool === 'number-base'" class="tool-panel">
    <div class="tool-toolbar">
      <select v-model.number="nbBase" class="tool-select">
        <option :value="10">Decimal (10)</option>
        <option :value="16">Hexadecimal (16)</option>
        <option :value="2">Binary (2)</option>
        <option :value="8">Octal (8)</option>
      </select>
      <input v-model="nbInput" class="tool-input mono" style="flex:1;min-width:220px" placeholder="Masukkan angka (mendukung BigInt)..." />
    </div>
    <div v-if="nbResult.error" class="tool-alert tool-alert-error">{{ nbResult.error }}</div>
    <div v-else-if="nbResult.ok" class="info-grid">
      <div v-for="row in nbResult.rows" :key="row.label" class="info-card">
        <div style="display:flex;justify-content:space-between">
          <span class="info-label">{{ row.label }}</span>
          <button type="button" class="mini-link-btn" @click="copyText(row.val)">Copy</button>
        </div>
        <code class="info-value">{{ row.val }}</code>
      </div>
    </div>
  </section>

  <!-- 4. Byte Size Converter -->
  <section v-else-if="activeTool === 'byte-conv'" class="tool-panel">
    <div class="tool-toolbar">
      <input v-model.number="byteVal" type="number" class="tool-input mono" style="width:180px" />
      <select v-model="byteUnit" class="tool-select">
        <option value="B">Byte (B)</option><option value="KB">KB (1000)</option><option value="MB">MB (1000²)</option><option value="GB">GB (1000³)</option>
        <option value="KiB">KiB (1024)</option><option value="MiB">MiB (1024²)</option><option value="GiB">GiB (1024³)</option>
      </select>
    </div>
    <div class="info-grid">
      <div v-for="r in byteRows" :key="r.label" class="info-card">
        <span class="info-label">{{ r.label }}</span>
        <code class="info-value">{{ r.val }}</code>
      </div>
    </div>
  </section>

  <!-- 5. Unit Converter -->
  <section v-else-if="activeTool === 'unit-conv'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="segmented-control">
        <button type="button" class="seg-btn" :class="{ active: unitCat === 'length' }" @click="unitCat = 'length'">Panjang</button>
        <button type="button" class="seg-btn" :class="{ active: unitCat === 'weight' }" @click="unitCat = 'weight'">Berat</button>
        <button type="button" class="seg-btn" :class="{ active: unitCat === 'temp' }" @click="unitCat = 'temp'">Suhu</button>
      </div>
      <input v-model.number="unitVal" type="number" class="tool-input mono" style="width:150px" />
      <select v-model="unitFrom" class="tool-select">
        <option v-for="u in unitOptions" :key="u" :value="u">{{ u }}</option>
      </select>
    </div>
    <div class="info-grid">
      <div v-for="r in unitRows" :key="r.unit" class="info-card">
        <span class="info-label">{{ r.unit }}</span>
        <code class="info-value">{{ r.val }}</code>
      </div>
    </div>
  </section>

  <!-- 6. CSV Column Splitter / Merger -->
  <section v-else-if="activeTool === 'csv-columns'" class="tool-panel">
    <div class="tool-toolbar">
      <input v-model="csvColSelect" class="tool-input mono" style="flex:1;min-width:220px" placeholder="Indeks/nama kolom yang dipilih (contoh: 0,2 atau nama,email)" />
      <button type="button" class="tool-btn tool-btn-primary" @click="filterCsvColumns">Ekstrak Kolom</button>
      <button type="button" class="tool-btn tool-btn-emerald" :disabled="!csvColOut" @click="copyText(csvColOut)">Copy CSV</button>
    </div>
    <div class="split-editor">
      <div class="editor-pane"><div class="pane-header"><span>Input CSV</span></div><textarea v-model="csvColIn" class="code-textarea" spellcheck="false" placeholder="id,nama,email,kota&#10;1,Andi,andi@mail.com,Jakarta"></textarea></div>
      <div class="editor-pane"><div class="pane-header"><span>Output CSV</span></div><textarea v-model="csvColOut" class="code-textarea" readonly></textarea></div>
    </div>
  </section>

  <!-- 7. Data Table Viewer (Upload CSV/JSON/SQL/XLS/XLSX + Fullscreen) -->
  <section v-else-if="activeTool === 'table-export'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <button type="button" class="tool-btn tool-btn-primary" @click="tblFileRef?.click()">Upload File (CSV / JSON / SQL / XLS / XLSX)</button>
        <input
          ref="tblFileRef"
          type="file"
          accept=".csv,.tsv,.json,.sql,.xlsx,.xls,.txt"
          style="display:none"
          @change="onTableFileSelect"
        />
        <button type="button" class="tool-btn" @click="parseTableExport">Parse Teks</button>
        <select v-if="tblSheetNames.length > 1" v-model="tblActiveSheet" class="tool-select" @change="loadWorkbookSheet">
          <option v-for="s in tblSheetNames" :key="s" :value="s">Sheet: {{ s }}</option>
        </select>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" :disabled="!tableExportRows.length" @click="openTableFullscreen">⛶ Fullscreen Table</button>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!tableExportRows.length" @click="exportAsExcel">Download .XLSX</button>
        <button type="button" class="tool-btn" :disabled="!tableExportRows.length" @click="exportAsCsv">Download .CSV</button>
        <button type="button" class="tool-btn" :disabled="!tableExportRows.length" @click="copyText(JSON.stringify(sortedTableRows, null, 2), 'JSON tabel disalin!')">Copy JSON</button>
        <button type="button" class="tool-btn" @click="clearTableData">Clear</button>
      </div>
    </div>

    <div v-if="tblError" class="tool-alert tool-alert-error">{{ tblError }}</div>

    <div class="editor-pane" style="margin-bottom:1rem" @dragover.prevent @drop.prevent="onTableFileDrop">
      <div class="pane-header">
        <span>Paste JSON / CSV / TSV / SQL INSERT — atau Drop file (.csv, .json, .sql, .xls, .xlsx) ke sini</span>
        <span class="pane-meta">{{ tblFileName || '100% lokal di memori' }}</span>
      </div>
      <textarea
        v-model="tableExportIn"
        class="code-textarea compact"
        style="min-height:140px"
        spellcheck="false"
        placeholder='Paste JSON array, CSV, atau SQL INSERT INTO ... VALUES (...) atau klik Upload File di atas...'
      ></textarea>
    </div>

    <template v-if="tableExportRows.length">
      <div class="tool-toolbar" style="padding-bottom:0.75rem;margin-bottom:0.75rem">
        <input v-model="tblSearch" type="search" class="tool-input" style="flex:1;min-width:220px" placeholder="Filter / cari di semua kolom..." />
        <span class="pane-meta">
          Menampilkan <strong>{{ sortedTableRows.length }}</strong> dari <strong>{{ tableExportRows.length }}</strong> baris • <strong>{{ tableExportHeaders.length }}</strong> kolom
        </span>
      </div>

      <div class="tool-table-wrap" style="max-height:460px;overflow:auto">
        <table class="tool-table">
          <thead>
            <tr>
              <th style="width:48px">#</th>
              <th
                v-for="h in tableExportHeaders"
                :key="h"
                style="cursor:pointer;user-select:none;white-space:nowrap"
                @click="toggleTableSort(h)"
              >
                {{ h }}
                <span v-if="tblSortKey === h" style="color:var(--accent-cyan)">{{ tblSortDir === 'asc' ? ' ▲' : ' ▼' }}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(r, i) in sortedTableRows.slice(0, 500)" :key="i">
              <td class="pane-meta">{{ i + 1 }}</td>
              <td v-for="h in tableExportHeaders" :key="h">{{ r[h] }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-if="sortedTableRows.length > 500" class="pane-meta" style="margin-top:0.5rem">
        Menampilkan 500 baris pertama di mode inline (ekspor tetap menyertakan seluruh {{ sortedTableRows.length }} baris).
      </p>
    </template>

    <!-- Fullscreen Interactive Table Modal -->
    <Teleport to="body">
      <div v-if="tblFullscreen" class="fullscreen-overlay" role="dialog" aria-modal="true" aria-label="Fullscreen Table Viewer">
        <div class="fullscreen-bar">
          <div class="fullscreen-title-wrap">
            <span class="tab-badge">TBL</span>
            <span class="fullscreen-title">{{ tblFileName || 'Data Table Viewer' }} ({{ sortedTableRows.length }} baris × {{ tableExportHeaders.length }} kolom)</span>
          </div>
          <div class="toolbar-group">
            <input v-model="tblSearch" type="search" class="tool-input" style="width:240px;background:#1e293b;color:#f8fafc;border-color:rgba(255,255,255,0.16)" placeholder="Cari di tabel..." />
            <button type="button" class="tool-btn tool-btn-emerald" @click="exportAsExcel">Download .XLSX</button>
            <button type="button" class="tool-btn" @click="exportAsCsv">Download .CSV</button>
            <button type="button" class="tool-btn fullscreen-close-btn" @click="closeTableFullscreen">✕ Tutup (ESC)</button>
          </div>
        </div>
        <div class="tbl-fs-body">
          <table class="tool-table tbl-fs-table">
            <thead>
              <tr>
                <th style="width:56px">#</th>
                <th
                  v-for="h in tableExportHeaders"
                  :key="h"
                  style="cursor:pointer;user-select:none;white-space:nowrap"
                  @click="toggleTableSort(h)"
                >
                  {{ h }}
                  <span v-if="tblSortKey === h" style="color:#38bdf8">{{ tblSortDir === 'asc' ? ' ▲' : ' ▼' }}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(r, i) in sortedTableRows.slice(0, 2000)" :key="i">
                <td class="pane-meta">{{ i + 1 }}</td>
                <td v-for="h in tableExportHeaders" :key="h">{{ r[h] }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </Teleport>
  </section>

  <!-- 8. Markdown Table Generator -->
  <section v-else-if="activeTool === 'md-table-gen'" class="tool-panel">
    <div class="tool-toolbar">
      <select v-model="mdTblAlign" class="tool-select">
        <option value="left">Rata Kiri</option><option value="center">Rata Tengah</option><option value="right">Rata Kanan</option>
      </select>
      <button type="button" class="tool-btn tool-btn-primary" @click="buildMdTable">Generate Table</button>
      <button type="button" class="tool-btn tool-btn-emerald" :disabled="!mdTblOut" @click="copyText(mdTblOut, 'Markdown Table disalin!')">Copy Markdown</button>
    </div>
    <div class="split-editor">
      <div class="editor-pane"><div class="pane-header"><span>Input (Tab atau Koma per kolom)</span></div><textarea v-model="mdTblIn" class="code-textarea" spellcheck="false" placeholder="Fitur,Status,Prioritas&#10;Auth,Done,High&#10;Export,Progress,Medium"></textarea></div>
      <div class="editor-pane"><div class="pane-header"><span>Markdown Table</span></div><textarea v-model="mdTblOut" class="code-textarea" readonly></textarea></div>
    </div>
  </section>

  <!-- 9. Markdown Live Preview (marked + DOMPurify) -->
  <section v-else-if="activeTool === 'md-preview'" class="tool-panel">
    <div class="tool-toolbar">
      <span class="pane-meta">Dirender lokal dengan marked + sanitasi DOMPurify</span>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" @click="mdIn = ''">Clear</button>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!mdHtml" @click="copyText(mdHtml, 'HTML hasil render disalin!')">Copy HTML</button>
      </div>
    </div>
    <div class="split-editor">
      <div class="editor-pane"><div class="pane-header"><span>Markdown</span></div><textarea v-model="mdIn" class="code-textarea" spellcheck="false" placeholder="# Judul&#10;&#10;Tulis **Markdown** di sini..."></textarea></div>
      <div class="editor-pane">
        <div class="pane-header"><span>Live Preview (Sanitized)</span></div>
        <div class="md-preview-body" v-html="mdHtml"></div>
      </div>
    </div>
  </section>

  <!-- 10. CSS Minifier + Prefixer Checker -->
  <section v-else-if="activeTool === 'css-tool'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <button type="button" class="tool-btn tool-btn-primary" @click="minifyCss">Minify CSS</button>
        <button type="button" class="tool-btn" @click="beautifyCss">Beautify CSS</button>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" @click="cssIn = ''; cssOut = ''">Clear</button>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!cssOut" @click="copyText(cssOut)">Copy CSS</button>
      </div>
    </div>
    <div v-if="cssPrefixWarnings.length" class="tool-alert tool-alert-warn">
      <strong>Vendor Prefix Check:</strong> {{ cssPrefixWarnings.join(' • ') }}
    </div>
    <div class="split-editor">
      <div class="editor-pane"><div class="pane-header"><span>Input CSS</span></div><textarea v-model="cssIn" class="code-textarea" spellcheck="false" placeholder=".glass { backdrop-filter: blur(12px); user-select: none; }"></textarea></div>
      <div class="editor-pane"><div class="pane-header"><span>Output CSS</span></div><textarea v-model="cssOut" class="code-textarea" readonly></textarea></div>
    </div>
  </section>

  <!-- 11. SVG Optimizer -->
  <section v-else-if="activeTool === 'svg-opt'" class="tool-panel">
    <div class="tool-toolbar">
      <button type="button" class="tool-btn tool-btn-primary" @click="optimizeSvg">Optimize SVG</button>
      <div class="toolbar-group">
        <span v-if="svgSaved" class="pane-meta">{{ svgSaved }}</span>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!svgOut" @click="copyText(svgOut, 'SVG optimized disalin!')">Copy SVG</button>
      </div>
    </div>
    <div class="split-editor">
      <div class="editor-pane"><div class="pane-header"><span>Input SVG</span></div><textarea v-model="svgIn" class="code-textarea" spellcheck="false" placeholder='<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">...</svg>'></textarea></div>
      <div class="editor-pane">
        <div class="pane-header"><span>Optimized SVG &amp; Preview</span></div>
        <textarea v-model="svgOut" class="code-textarea compact" readonly></textarea>
        <div v-if="svgSafePreview" class="svg-preview-box" v-html="svgSafePreview"></div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { css as jsBeautifyCss } from 'js-beautify';
import * as XLSX from 'xlsx';
import { useToolCopy } from './useToolCopy';

defineProps({ activeTool: { type: String, required: true } });
const { copyText, downloadBlob, downloadText, toastStore } = useToolCopy();

/* ---- 1. Timestamp (Bidirectional Epoch <-> Local) ---- */
const toLocalInputSec = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 19);
const formatIsoWithOffset = (d) => {
  const offMin = -d.getTimezoneOffset();
  const sign = offMin >= 0 ? '+' : '-';
  const hh = String(Math.floor(Math.abs(offMin) / 60)).padStart(2, '0');
  const mm = String(Math.abs(offMin) % 60).padStart(2, '0');
  return `${toLocalInputSec(d)}${sign}${hh}:${mm}`;
};

const tsInput = ref(String(Math.floor(Date.now() / 1000)));
const tsLocalPicker = ref(toLocalInputSec(new Date()));

const setTsOffset = (deltaSec) => {
  const d = new Date(Date.now() + deltaSec * 1000);
  tsInput.value = String(Math.floor(d.getTime() / 1000));
  tsLocalPicker.value = toLocalInputSec(d);
};

const syncFromLocalPicker = () => {
  const d = new Date(tsLocalPicker.value);
  if (!Number.isNaN(d.getTime())) {
    tsInput.value = String(Math.floor(d.getTime() / 1000));
  }
};

const tsInfo = computed(() => {
  const raw = tsInput.value.trim();
  if (!raw) return {};
  let d;
  if (/^-?\d+$/.test(raw)) {
    const n = Number(raw);
    d = new Date(raw.length >= 16 ? n / 1000 : raw.length >= 13 ? n : n * 1000);
  } else {
    d = new Date(raw);
  }
  if (Number.isNaN(d.getTime())) return { error: 'Timestamp atau format tanggal tidak valid.' };
  const fmt = (tz) => new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'medium', timeZone: tz }).format(d);
  const diffSec = Math.round((d.getTime() - Date.now()) / 1000);
  const abs = Math.abs(diffSec);
  const rel = abs < 60 ? `${abs} detik` : abs < 3600 ? `${Math.floor(abs / 60)} menit` : abs < 86400 ? `${Math.floor(abs / 3600)} jam` : `${Math.floor(abs / 86400)} hari`;
  return {
    ok: true,
    unixSec: String(Math.floor(d.getTime() / 1000)),
    unixMs: String(d.getTime()),
    iso: d.toISOString(),
    isoLocal: formatIsoWithOffset(d),
    localReadable: new Intl.DateTimeFormat('id-ID', { dateStyle: 'full', timeStyle: 'medium' }).format(d),
    rfc: d.toUTCString(),
    wib: fmt('Asia/Jakarta'),
    wita: fmt('Asia/Makassar'),
    wit: fmt('Asia/Jayapura'),
    relative: diffSec >= 0 ? `${rel} dari sekarang` : `${rel} yang lalu`,
  };
});

watch(tsInput, () => {
  if (tsInfo.value.ok) {
    const d = new Date(Number(tsInfo.value.unixMs));
    if (!Number.isNaN(d.getTime())) tsLocalPicker.value = toLocalInputSec(d);
  }
});

/* ---- 2. Timezone ---- */
const toLocalInput = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
const tzDateTime = ref(toLocalInput(new Date()));
const resetTzNow = () => { tzDateTime.value = toLocalInput(new Date()); };
const ZONES = [
  { label: 'UTC', zone: 'UTC' },
  { label: 'WIB (Jakarta)', zone: 'Asia/Jakarta' },
  { label: 'WITA (Makassar / Bali)', zone: 'Asia/Makassar' },
  { label: 'WIT (Jayapura)', zone: 'Asia/Jayapura' },
  { label: 'Singapore', zone: 'Asia/Singapore' },
  { label: 'Tokyo (JST)', zone: 'Asia/Tokyo' },
  { label: 'London (GMT/BST)', zone: 'Europe/London' },
  { label: 'New York (EST/EDT)', zone: 'America/New_York' },
  { label: 'San Francisco (PST/PDT)', zone: 'America/Los_Angeles' },
];
const tzRows = computed(() => {
  const d = new Date(tzDateTime.value);
  if (Number.isNaN(d.getTime())) return [];
  return ZONES.map((z) => ({
    ...z,
    formatted: new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: z.zone }).format(d),
  }));
});

/* ---- 3. Number Base ---- */
const nbBase = ref(10);
const nbInput = ref('');
const nbResult = computed(() => {
  const raw = nbInput.value.trim().replace(/^0[bxo]/i, '');
  if (!raw) return {};
  try {
    let val = 0n;
    const base = BigInt(nbBase.value);
    for (const ch of raw.toLowerCase()) {
      const digit = parseInt(ch, nbBase.value);
      if (Number.isNaN(digit)) throw new Error(`Karakter '${ch}' tidak valid untuk basis ${nbBase.value}`);
      val = val * base + BigInt(digit);
    }
    return {
      ok: true,
      rows: [
        { label: 'Decimal (10)', val: val.toString(10) },
        { label: 'Hexadecimal (16)', val: '0x' + val.toString(16).toUpperCase() },
        { label: 'Binary (2)', val: '0b' + val.toString(2) },
        { label: 'Octal (8)', val: '0o' + val.toString(8) },
      ],
    };
  } catch (e) { return { error: e.message }; }
});

/* ---- 4. Byte Converter ---- */
const byteVal = ref(1);
const byteUnit = ref('MB');
const BYTE_FACTORS = { B: 1, KB: 1e3, MB: 1e6, GB: 1e9, TB: 1e12, KiB: 1024, MiB: 1024 ** 2, GiB: 1024 ** 3, TiB: 1024 ** 4 };
const byteRows = computed(() => {
  const bytes = (Number(byteVal.value) || 0) * (BYTE_FACTORS[byteUnit.value] || 1);
  return [
    { label: 'Bits', val: (bytes * 8).toLocaleString('id-ID') },
    ...Object.entries(BYTE_FACTORS).map(([k, f]) => ({ label: k, val: (bytes / f).toPrecision(6).replace(/\.?0+$/, '') })),
  ];
});

/* ---- 5. Unit Converter ---- */
const unitCat = ref('length');
const unitVal = ref(1);
const unitFrom = ref('m');
const UNIT_MAP = {
  length: { mm: 0.001, cm: 0.01, m: 1, km: 1000, inch: 0.0254, ft: 0.3048, mile: 1609.344 },
  weight: { mg: 0.001, g: 1, kg: 1000, ton: 1e6, oz: 28.3495, lb: 453.592 },
  temp: { C: 1, F: 1, K: 1 },
};
const unitOptions = computed(() => Object.keys(UNIT_MAP[unitCat.value]));
watch(unitCat, () => { unitFrom.value = unitOptions.value[0]; });
const unitRows = computed(() => {
  const v = Number(unitVal.value) || 0;
  if (unitCat.value === 'temp') {
    const c = unitFrom.value === 'C' ? v : unitFrom.value === 'F' ? ((v - 32) * 5) / 9 : v - 273.15;
    return [
      { unit: 'Celsius (°C)', val: c.toFixed(2) },
      { unit: 'Fahrenheit (°F)', val: ((c * 9) / 5 + 32).toFixed(2) },
      { unit: 'Kelvin (K)', val: (c + 273.15).toFixed(2) },
    ];
  }
  const map = UNIT_MAP[unitCat.value];
  const base = v * (map[unitFrom.value] || 1);
  return Object.entries(map).map(([u, f]) => ({ unit: u, val: (base / f).toPrecision(6).replace(/\.?0+$/, '') }));
});

/* ---- 6. CSV Columns ---- */
const csvColIn = ref('');
const csvColSelect = ref('0,1');
const csvColOut = ref('');
const filterCsvColumns = () => {
  const lines = csvColIn.value.trim().split(/\r?\n/).filter(Boolean);
  if (!lines.length) return;
  const rows = lines.map((l) => l.split(','));
  const headers = rows[0].map((h) => h.trim());
  const idxs = csvColSelect.value.split(',').map((s) => s.trim()).map((s) => (/^\d+$/.test(s) ? Number(s) : headers.indexOf(s))).filter((i) => i >= 0);
  csvColOut.value = rows.map((r) => idxs.map((i) => r[i] ?? '').join(',')).join('\n');
};

/* ---- 7. Data Table Viewer (Upload CSV/JSON/SQL/XLS/XLSX + Fullscreen) ---- */
const tblFileRef = ref(null);
const tblFileName = ref('');
const tblError = ref('');
const tableExportIn = ref('');
const tableExportHeaders = ref([]);
const tableExportRows = ref([]);
const tblSearch = ref('');
const tblSortKey = ref('');
const tblSortDir = ref('asc');
const tblFullscreen = ref(false);
const tblSheetNames = ref([]);
const tblActiveSheet = ref('');
let tblWorkbook = null;

const openTableFullscreen = () => {
  tblFullscreen.value = true;
  document.body.style.overflow = 'hidden';
};
const closeTableFullscreen = () => {
  tblFullscreen.value = false;
  document.body.style.overflow = '';
};
const onTblEsc = (e) => {
  if (e.key === 'Escape' && tblFullscreen.value) closeTableFullscreen();
};
onMounted(() => window.addEventListener('keydown', onTblEsc));
onUnmounted(() => {
  window.removeEventListener('keydown', onTblEsc);
  document.body.style.overflow = '';
});

const clearTableData = () => {
  tableExportIn.value = '';
  tableExportHeaders.value = [];
  tableExportRows.value = [];
  tblFileName.value = '';
  tblError.value = '';
  tblSearch.value = '';
  tblSortKey.value = '';
  tblSheetNames.value = [];
  tblActiveSheet.value = '';
  tblWorkbook = null;
};

const setTableFromObjects = (arr) => {
  if (!Array.isArray(arr) || !arr.length) {
    tblError.value = 'Data kosong atau tidak memiliki baris untuk ditampilkan.';
    return;
  }
  const normalized = arr.map((item) => (item && typeof item === 'object' && !Array.isArray(item) ? item : { value: item }));
  const headers = [...new Set(normalized.flatMap((o) => Object.keys(o)))];
  tableExportHeaders.value = headers;
  tableExportRows.value = normalized.map((o) =>
    Object.fromEntries(headers.map((h) => [h, o[h] !== null && typeof o[h] === 'object' ? JSON.stringify(o[h]) : (o[h] ?? '')]))
  );
  tblError.value = '';
};

const parseDelimited = (text, delimiter = ',') => {
  const rows = [];
  let row = [], cell = '', inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') inQuotes = false;
      else cell += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === delimiter) { row.push(cell); cell = ''; }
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

const parseSqlText = (txt) => {
  const insMatch = txt.match(/INSERT\s+INTO\s+[`"\w.]+\s*\(([^)]+)\)\s*VALUES\s*([\s\S]+);?$/i);
  if (insMatch) {
    const cols = insMatch[1].split(',').map((c) => c.trim().replace(/^[`"[]|[`"\]]$/g, ''));
    const tuples = [...insMatch[2].matchAll(/\(([^()]+)\)/g)].map((m) => m[1]);
    return tuples.map((t) => {
      const vals = t.match(/(?:'(?:''|[^'])*'|"(?:""|[^"])*"|[^,]+)/g) || [];
      return Object.fromEntries(cols.map((c, i) => [c, (vals[i] ?? '').trim().replace(/^['"]|['"]$/g, '')]));
    });
  }
  const pipeLines = txt.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.includes('|') && !/^[+\-|=\s]+$/.test(l));
  if (pipeLines.length >= 2) {
    const splitPipe = (l) => l.replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
    const headers = splitPipe(pipeLines[0]);
    return pipeLines.slice(1).map((l) => {
      const vals = splitPipe(l);
      return Object.fromEntries(headers.map((h, i) => [h, vals[i] ?? '']));
    });
  }
  return null;
};

const parseTableExport = () => {
  tblError.value = '';
  const raw = tableExportIn.value.trim();
  if (!raw) return;

  // 1) JSON
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) { setTableFromObjects(parsed); return; }
    if (parsed && typeof parsed === 'object') {
      const firstArr = Object.values(parsed).find((v) => Array.isArray(v) && v.length);
      setTableFromObjects(firstArr || [parsed]);
      return;
    }
  } catch { /* try next format */ }

  // 2) SQL INSERT or Pipe Table
  const sqlRows = parseSqlText(raw);
  if (sqlRows?.length) { setTableFromObjects(sqlRows); return; }

  // 3) CSV / TSV
  const firstLine = raw.split(/\r?\n/)[0] || '';
  const delim = firstLine.includes('\t') ? '\t' : firstLine.includes(';') && !firstLine.includes(',') ? ';' : ',';
  const rows = parseDelimited(raw, delim);
  if (rows.length >= 2) {
    const headers = rows[0].map((h, idx) => h.trim() || `Col_${idx + 1}`);
    const objs = rows.slice(1).map((r) => Object.fromEntries(headers.map((h, i) => [h, (r[i] ?? '').trim()])));
    setTableFromObjects(objs);
    return;
  }

  tblError.value = 'Format tidak dikenali. Gunakan JSON, CSV/TSV, SQL INSERT, atau upload file XLS/XLSX.';
};

const loadWorkbookSheet = () => {
  if (!tblWorkbook || !tblActiveSheet.value) return;
  const sheet = tblWorkbook.Sheets[tblActiveSheet.value];
  const json = XLSX.utils.sheet_to_json(sheet, { defval: '' });
  setTableFromObjects(json);
};

const handleTableFile = async (file) => {
  if (!file) return;
  tblError.value = '';
  tblFileName.value = `${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
  tblSheetNames.value = [];
  tblWorkbook = null;
  const ext = file.name.split('.').pop()?.toLowerCase() || '';

  try {
    if (['xlsx', 'xls', 'ods'].includes(ext)) {
      const buf = await file.arrayBuffer();
      tblWorkbook = XLSX.read(buf, { type: 'array' });
      tblSheetNames.value = tblWorkbook.SheetNames || [];
      tblActiveSheet.value = tblSheetNames.value[0] || '';
      loadWorkbookSheet();
      tableExportIn.value = '';
      toastStore.showToast(`Workbook ${file.name} dimuat (${tableExportRows.value.length} baris).`);
    } else {
      tableExportIn.value = await file.text();
      parseTableExport();
      toastStore.showToast(`File ${file.name} dimuat (${tableExportRows.value.length} baris).`);
    }
  } catch (e) {
    tblError.value = `Gagal membaca file: ${e.message}`;
  }
};

const onTableFileSelect = (e) => {
  handleTableFile(e.target.files?.[0]);
  e.target.value = '';
};
const onTableFileDrop = (e) => handleTableFile(e.dataTransfer?.files?.[0]);

const toggleTableSort = (key) => {
  if (tblSortKey.value === key) tblSortDir.value = tblSortDir.value === 'asc' ? 'desc' : 'asc';
  else { tblSortKey.value = key; tblSortDir.value = 'asc'; }
};

const sortedTableRows = computed(() => {
  const q = tblSearch.value.trim().toLowerCase();
  let list = q
    ? tableExportRows.value.filter((r) => tableExportHeaders.value.some((h) => String(r[h] ?? '').toLowerCase().includes(q)))
    : [...tableExportRows.value];
  if (tblSortKey.value) {
    const k = tblSortKey.value;
    const dir = tblSortDir.value === 'asc' ? 1 : -1;
    list.sort((a, b) => {
      const va = a[k] ?? '', vb = b[k] ?? '';
      const na = Number(va), nb = Number(vb);
      if (va !== '' && vb !== '' && !Number.isNaN(na) && !Number.isNaN(nb)) return (na - nb) * dir;
      return String(va).localeCompare(String(vb)) * dir;
    });
  }
  return list;
});

const exportAsCsv = () => {
  const esc = (v) => {
    const s = String(v ?? '');
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = [
    tableExportHeaders.value.map(esc).join(','),
    ...sortedTableRows.value.map((r) => tableExportHeaders.value.map((h) => esc(r[h])).join(',')),
  ].join('\n');
  downloadText(csv, 'export.csv', 'text/csv;charset=utf-8');
};

const exportAsExcel = () => {
  const ws = XLSX.utils.json_to_sheet(sortedTableRows.value, { header: tableExportHeaders.value });
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Data');
  const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  downloadBlob(new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'export.xlsx');
};

/* ---- 8. Markdown Table Generator ---- */
const mdTblIn = ref('');
const mdTblAlign = ref('left');
const mdTblOut = ref('');
const buildMdTable = () => {
  const lines = mdTblIn.value.trim().split(/\r?\n/).filter(Boolean);
  if (!lines.length) return;
  const sepChar = lines[0].includes('\t') ? '\t' : ',';
  const rows = lines.map((l) => l.split(sepChar).map((c) => c.trim()));
  const cols = Math.max(...rows.map((r) => r.length));
  const alignTok = mdTblAlign.value === 'center' ? ':---:' : mdTblAlign.value === 'right' ? '---:' : '---';
  const pad = (r) => Array.from({ length: cols }, (_, i) => r[i] ?? '');
  const head = pad(rows[0]);
  mdTblOut.value = [`| ${head.join(' | ')} |`, `| ${head.map(() => alignTok).join(' | ')} |`, ...rows.slice(1).map((r) => `| ${pad(r).join(' | ')} |`)].join('\n');
};

/* ---- 9. Markdown Preview ---- */
const mdIn = ref('');
const mdHtml = computed(() => (mdIn.value ? DOMPurify.sanitize(marked.parse(mdIn.value)) : ''));

/* ---- 10. CSS Minifier & Prefixer Check ---- */
const cssIn = ref('');
const cssOut = ref('');
const minifyCss = () => {
  cssOut.value = cssIn.value.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/\s*([{}:;,])\s*/g, '$1').replace(/;}/g, '}').trim();
};
const beautifyCss = () => { cssOut.value = jsBeautifyCss(cssIn.value, { indent_size: 2 }); };
const cssPrefixWarnings = computed(() => {
  const s = cssIn.value;
  const checks = [
    ['backdrop-filter', '-webkit-backdrop-filter'],
    ['user-select', '-webkit-user-select'],
    ['mask-image', '-webkit-mask-image'],
    ['appearance', '-webkit-appearance'],
    ['background-clip: text', '-webkit-background-clip: text'],
  ];
  return checks.filter(([prop, pref]) => s.includes(prop) && !s.includes(pref)).map(([prop, pref]) => `Tambahkan ${pref} untuk ${prop}`);
});

/* ---- 11. SVG Optimizer ---- */
const svgIn = ref('');
const svgOut = ref('');
const svgSaved = ref('');
const optimizeSvg = () => {
  const raw = svgIn.value;
  const opt = raw
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<\?xml[\s\S]*?\?>/gi, '')
    .replace(/<!DOCTYPE[\s\S]*?>/gi, '')
    .replace(/<metadata[\s\S]*?<\/metadata>/gi, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/>\s+</g, '><')
    .trim();
  svgOut.value = opt;
  const diff = raw.length - opt.length;
  svgSaved.value = raw.length ? `Hemat ${diff} bytes (${((diff / raw.length) * 100).toFixed(1)}%)` : '';
};
const svgSafePreview = computed(() => (svgOut.value ? DOMPurify.sanitize(svgOut.value, { USE_PROFILES: { svg: true } }) : ''));
</script>

<style scoped>
.md-preview-body {
  padding: 1.15rem;
  min-height: 360px;
  max-height: 600px;
  overflow: auto;
  line-height: 1.7;
}
.md-preview-body :deep(h1),
.md-preview-body :deep(h2),
.md-preview-body :deep(h3) { font-weight: 800; margin: 0.8em 0 0.4em; }
.md-preview-body :deep(code) { font-family: var(--font-mono); background: var(--bg-surface-elevated); padding: 0.15rem 0.4rem; border-radius: 4px; }
.md-preview-body :deep(pre) { background: var(--bg-surface-elevated); padding: 0.85rem; border-radius: 8px; overflow: auto; }
.svg-preview-box {
  padding: 1rem;
  border-top: 1px solid var(--border-subtle);
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 140px;
}
.svg-preview-box :deep(svg) { max-width: 240px; max-height: 180px; }
</style>

<style>
.tbl-fs-body {
  flex: 1;
  overflow: auto;
  background: #0b1120;
  padding: 0;
}
.tbl-fs-table thead th {
  position: sticky;
  top: 0;
  z-index: 2;
  background: #162036;
  color: #cbd5e1;
}
.tbl-fs-table td {
  color: #f8fafc;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}
</style>
