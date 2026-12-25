<template>
  <!-- 1. Merge PDF -->
  <section v-if="activeTool === 'pdf-organize'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="segmented-control">
        <button type="button" class="seg-btn" :class="{ active: orgMode === 'merge' }" @click="orgMode = 'merge'">Merge PDF</button>
        <button type="button" class="seg-btn" :class="{ active: orgMode === 'organize' }" @click="orgMode = 'organize'">Susun Halaman</button>
        <button type="button" class="seg-btn" :class="{ active: orgMode === 'split' }" @click="orgMode = 'split'">Split / Ekstrak</button>
      </div>
      <span class="privacy-badge-local">100% Lokal — file tidak dikirim ke server</span>
    </div>

    <!-- MERGE -->
    <template v-if="orgMode === 'merge'">
      <div class="tool-toolbar">
        <div class="toolbar-group">
          <input type="file" accept="application/pdf" multiple class="tool-input" @change="onMergeFiles" />
          <span class="pane-meta">{{ mergeFiles.length }} file terpilih</span>
        </div>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="mergeFiles.length < 2 || busy" @click="runMerge">Gabung PDF</button>
      </div>
      <div v-if="mergeFiles.length" class="pdf-file-list">
        <div v-for="(f, i) in mergeFiles" :key="f.name + f.size" class="pdf-file-item">
          <span class="mono">{{ i + 1 }}. {{ f.name }}</span>
          <span class="pane-meta">{{ fmtBytes(f.size) }}</span>
          <button type="button" class="tool-btn tool-btn-danger" style="padding:0.2rem 0.6rem" :disabled="busy" @click="mergeFiles.splice(i, 1)">Hapus</button>
        </div>
      </div>
    </template>

    <!-- ORGANIZE -->
    <template v-else-if="orgMode === 'organize'">
      <div class="tool-toolbar">
        <div class="toolbar-group">
          <input type="file" accept="application/pdf" class="tool-input" @change="onOrgFile" />
          <span v-if="pages.length" class="pane-meta">{{ pages.length }} halaman • {{ selectedCount }} dipilih</span>
        </div>
        <div class="toolbar-group">
          <button type="button" class="tool-btn" :disabled="!pages.length || busy" @click="rotateSelected(90)">↻ Putar 90°</button>
          <button type="button" class="tool-btn" :disabled="!pages.length || busy" @click="rotateSelected(-90)">↺ Putar -90°</button>
          <button type="button" class="tool-btn" :disabled="!pages.length || busy" @click="duplicateSelected">Duplikat</button>
          <button type="button" class="tool-btn tool-btn-danger" :disabled="!pages.length || busy" @click="deleteSelected">Hapus Terpilih</button>
          <button type="button" class="tool-btn tool-btn-emerald" :disabled="!pages.length || busy" @click="runOrganize">Simpan PDF</button>
        </div>
      </div>
      <p v-if="pages.length" class="pane-meta" style="margin-bottom:0.6rem">Klik halaman untuk pilih/batal. Drag thumbnail untuk ubah urutan.</p>
      <div v-if="pages.length" class="pdf-page-grid">
        <div
          v-for="(p, i) in pages"
          :key="p.key"
          class="pdf-page-card"
          :class="{ selected: p.selected, dragging: dragIndex === i, 'drag-over': dragOverIndex === i && dragIndex !== i }"
          draggable="true"
          @dragstart="dragIndex = i"
          @dragover.prevent="dragOverIndex = i"
          @dragend="dragIndex = -1; dragOverIndex = -1"
          @drop.prevent="onPageDrop(i)"
          @click="p.selected = !p.selected"
        >
          <img v-if="p.thumb" :src="p.thumb" :alt="`Halaman ${p.num}`" class="pdf-thumb" draggable="false" />
          <div class="pdf-page-label">
            <input type="checkbox" :checked="p.selected" @click.stop="p.selected = !p.selected" />
            <span class="pane-meta">{{ p.num }}{{ p.rotation ? ` (${p.rotation}°)` : '' }}</span>
          </div>
        </div>
      </div>
    </template>

    <!-- SPLIT -->
    <template v-else>
      <div class="tool-toolbar">
        <div class="toolbar-group">
          <input type="file" accept="application/pdf" class="tool-input" @change="onSplitFile" />
          <input v-model="splitRanges" class="tool-input" style="width:220px" placeholder="Rentang, cth: 1-3, 5, 8-10" />
        </div>
        <div class="toolbar-group">
          <button type="button" class="tool-btn" :disabled="!splitDocMeta || busy" @click="runSplit('ranges')">Pisah per Rentang</button>
          <button type="button" class="tool-btn" :disabled="!splitDocMeta || busy" @click="runSplit('pages')">Pisah per Halaman (ZIP)</button>        </div>
      </div>
      <p v-if="splitDocMeta" class="pane-meta">PDF ini punya {{ splitDocMeta }} halaman. Kosongkan rentang = semua halaman.</p>
      <div v-if="splitThumbs.length" class="pdf-page-grid" style="margin-top:0.75rem">
        <div v-for="(t, i) in splitThumbs" :key="i" class="pdf-page-card">
          <img :src="t" :alt="`Halaman ${i + 1}`" class="pdf-thumb" />
          <div class="pdf-page-label"><span class="pane-meta">{{ i + 1 }}</span></div>
        </div>
      </div>
    </template>

    <div v-if="pdfError" class="tool-alert tool-alert-error" style="margin-top:0.85rem">{{ pdfError }}</div>
    <div v-if="busy" class="tool-alert tool-alert-warn" style="margin-top:0.85rem">Memproses... {{ progress }}</div>
    <div v-if="resultMsg" class="tool-alert tool-alert-success" style="margin-top:0.85rem">{{ resultMsg }}</div>
  </section>

  <!-- 2. PDF <-> Gambar -->
  <section v-else-if="activeTool === 'pdf-convert'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="segmented-control">
        <button type="button" class="seg-btn" :class="{ active: convMode === 'pdf-to-img' }" @click="convMode = 'pdf-to-img'">PDF → Gambar</button>
        <button type="button" class="seg-btn" :class="{ active: convMode === 'img-to-pdf' }" @click="convMode = 'img-to-pdf'">Gambar → PDF</button>
      </div>
      <span class="privacy-badge-local">100% Lokal — file tidak dikirim ke server</span>
    </div>

    <template v-if="convMode === 'pdf-to-img'">
      <div class="tool-toolbar">
        <div class="toolbar-group">
          <input type="file" accept="application/pdf" class="tool-input" @change="onPdfToImgFile" />
          <label class="toolbar-label">Format:
            <select v-model="p2iFormat" class="tool-select"><option value="image/png">PNG</option><option value="image/jpeg">JPG</option></select>
          </label>
          <label class="toolbar-label">DPI: <input v-model.number="p2iDpi" type="number" min="72" max="300" step="1" class="tool-input" style="width:80px" /></label>
          <label class="toolbar-label">Halaman: <input v-model="p2iRange" class="tool-input" style="width:140px" placeholder="cth: 1-3, 5 (kosong = semua)" /></label>
        </div>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!p2iDocMeta || busy" @click="runPdfToImg">Konversi &amp; Download</button>
      </div>
      <div v-if="p2iThumbs.length" class="pdf-page-grid">
        <div v-for="(t, i) in p2iThumbs" :key="i" class="pdf-page-card">
          <img :src="t" :alt="`Halaman ${i + 1}`" class="pdf-thumb" />
          <div class="pdf-page-label"><span class="pane-meta">{{ i + 1 }}</span></div>
        </div>
      </div>
    </template>

    <template v-else>
      <div class="tool-toolbar">
        <div class="toolbar-group">
          <input type="file" accept="image/jpeg,image/png,image/webp" multiple class="tool-input" @change="onImgsToPdf" />
          <label class="toolbar-label">Ukuran:
            <select v-model="i2pSize" class="tool-select"><option value="a4">A4</option><option value="letter">Letter</option><option value="auto">Auto-fit gambar</option></select>
          </label>
          <label class="toolbar-label">Orientasi:
            <select v-model="i2pOrient" class="tool-select"><option value="portrait">Portrait</option><option value="landscape">Landscape</option></select>
          </label>
          <label class="toolbar-label">Margin: <input v-model.number="i2pMargin" type="number" min="0" max="72" class="tool-input" style="width:70px" /> pt</label>
        </div>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!i2pFiles.length || busy" @click="runImgsToPdf">Buat PDF</button>
      </div>
      <div v-if="i2pFiles.length" class="pdf-file-list">
        <div v-for="(f, i) in i2pFiles" :key="f.name + f.size" class="pdf-file-item">
          <span class="mono">{{ i + 1 }}. {{ f.name }}</span>
          <span class="pane-meta">{{ fmtBytes(f.size) }}</span>
          <button type="button" class="tool-btn tool-btn-danger" style="padding:0.2rem 0.6rem" @click="i2pFiles.splice(i, 1)">Hapus</button>
        </div>
      </div>
    </template>

    <div v-if="pdfError" class="tool-alert tool-alert-error" style="margin-top:0.85rem">{{ pdfError }}</div>
    <div v-if="busy" class="tool-alert tool-alert-warn" style="margin-top:0.85rem">Memproses... {{ progress }}</div>
    <div v-if="resultMsg" class="tool-alert tool-alert-success" style="margin-top:0.85rem">{{ resultMsg }}</div>
  </section>

  <!-- 3. Watermark, Nomor Halaman, Metadata -->
  <section v-else-if="activeTool === 'pdf-edit'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="segmented-control">
        <button type="button" class="seg-btn" :class="{ active: editMode === 'watermark' }" @click="editMode = 'watermark'">Watermark</button>
        <button type="button" class="seg-btn" :class="{ active: editMode === 'pagenum' }" @click="editMode = 'pagenum'">Nomor Halaman</button>
        <button type="button" class="seg-btn" :class="{ active: editMode === 'metadata' }" @click="editMode = 'metadata'">Metadata</button>
      </div>
      <span class="privacy-badge-local">100% Lokal — file tidak dikirim ke server</span>
    </div>

    <div class="tool-toolbar">
      <div class="toolbar-group">
        <input type="file" accept="application/pdf" class="tool-input" @change="onEditFile" />
        <span v-if="editDoc" class="pane-meta">{{ editDoc.numPages }} halaman</span>
      </div>
    </div>

    <template v-if="editDoc && editMode === 'watermark'">
      <div class="tool-toolbar">
        <div class="toolbar-group">
          <input v-model="wmText" class="tool-input" style="width:180px" placeholder="Teks watermark" />
          <label class="toolbar-label">Ukuran: <input v-model.number="wmSize" type="number" min="8" max="144" class="tool-input" style="width:70px" /></label>
          <label class="toolbar-label">Opacity: <input v-model.number="wmOpacity" type="number" min="0.05" max="1" step="0.05" class="tool-input" style="width:70px" /></label>
          <label class="toolbar-label">Warna: <input v-model="wmColor" type="color" /></label>
          <label class="toolbar-label">Rotasi: <input v-model.number="wmRotation" type="number" min="-90" max="90" step="15" class="tool-input" style="width:70px" />°</label>
        </div>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!wmText.trim() || busy" @click="runWatermark">Terapkan Watermark</button>
      </div>
      <p class="pane-meta">Catatan: font standar Latin-1. Glyph non-Latin (mis. karakter khusus) mungkin tidak tampil.</p>
    </template>

    <template v-else-if="editDoc && editMode === 'pagenum'">
      <div class="tool-toolbar">
        <div class="toolbar-group">
          <label class="toolbar-label">Format:
            <select v-model="pnFormat" class="tool-select">
              <option value="plain">1</option>
              <option value="slash">1 / 10</option>
              <option value="page">Halaman 1 dari 10</option>
            </select>
          </label>
          <label class="toolbar-label">Posisi:
            <select v-model="pnPos" class="tool-select">
              <option value="bottom-center">Bawah Tengah</option>
              <option value="bottom-right">Bawah Kanan</option>
              <option value="bottom-left">Bawah Kiri</option>
              <option value="top-center">Atas Tengah</option>
              <option value="top-right">Atas Kanan</option>
              <option value="top-left">Atas Kiri</option>
            </select>
          </label>
          <label class="toolbar-label">Ukuran font: <input v-model.number="pnFontSize" type="number" min="6" max="36" class="tool-input" style="width:70px" /></label>
          <label class="toolbar-label">Mulai dari halaman: <input v-model.number="pnStart" type="number" min="1" class="tool-input" style="width:70px" /></label>
        </div>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="busy" @click="runPageNumbers">Tambah Nomor Halaman</button>
      </div>
    </template>

    <template v-else-if="editDoc && editMode === 'metadata'">
      <div class="tool-toolbar">
        <div class="toolbar-group">
          <button type="button" class="tool-btn" @click="loadMetadata">Baca Metadata</button>
          <button type="button" class="tool-btn tool-btn-danger" :disabled="busy" @click="clearMetadata">Hapus Metadata</button>
          <button type="button" class="tool-btn tool-btn-emerald" :disabled="busy" @click="saveMetadata">Simpan Metadata</button>
        </div>
      </div>
      <div class="split-editor single-pane" style="margin-top:0.85rem">
        <div class="editor-pane" style="padding:1rem;gap:0.6rem">
          <label class="toolbar-label">Title: <input v-model="md.title" class="tool-input" style="flex:1" /></label>
          <label class="toolbar-label">Author: <input v-model="md.author" class="tool-input" style="flex:1" /></label>
          <label class="toolbar-label">Subject: <input v-model="md.subject" class="tool-input" style="flex:1" /></label>
          <label class="toolbar-label">Keywords: <input v-model="md.keywords" class="tool-input" style="flex:1" /></label>
          <label class="toolbar-label">Creator: <input v-model="md.creator" class="tool-input" style="flex:1" /></label>
          <label class="toolbar-label">Producer: <input v-model="md.producer" class="tool-input" style="flex:1" /></label>
          <p class="pane-meta">Hapus metadata = best-effort pada Info dict. XMP yang tertanam tidak dijamin hilang.</p>
        </div>
      </div>
    </template>

    <div v-if="pdfError" class="tool-alert tool-alert-error" style="margin-top:0.85rem">{{ pdfError }}</div>
    <div v-if="busy" class="tool-alert tool-alert-warn" style="margin-top:0.85rem">Memproses... {{ progress }}</div>
    <div v-if="resultMsg" class="tool-alert tool-alert-success" style="margin-top:0.85rem">{{ resultMsg }}</div>
  </section>

  <!-- 4. Ekstrak Teks -->
  <section v-else-if="activeTool === 'pdf-extract'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <input type="file" accept="application/pdf" class="tool-input" @change="onExtractFile" />
        <button type="button" class="tool-btn tool-btn-primary" :disabled="!extractDocMeta || busy" @click="runExtract">Ekstrak Teks</button>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" :disabled="!extractText" @click="copyText(extractText, 'Teks disalin!')">Copy Semua</button>
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!extractText" @click="downloadTxt">Download .txt</button>
      </div>
    </div>
    <span v-if="extractDocMeta" class="pane-meta">{{ extractDocMeta }} halaman</span>
    <div v-if="extractText" class="split-editor single-pane" style="margin-top:0.85rem">
      <div class="editor-pane">
        <div class="pane-header"><span>Teks Hasil Ekstrak</span><span class="pane-meta">{{ extractText.length }} chars</span></div>
        <textarea :value="extractText" class="code-textarea" readonly placeholder="Teks akan muncul di sini..."></textarea>
      </div>
    </div>
    <p v-if="noTextPages.length" class="tool-alert tool-alert-warn" style="margin-top:0.85rem">
      Halaman tanpa text layer: {{ noTextPages.join(', ') }} — kemungkinan hasil scan, gunakan OCR (fitur server, Phase 2).
    </p>
    <div v-if="pdfError" class="tool-alert tool-alert-error" style="margin-top:0.85rem">{{ pdfError }}</div>
    <div v-if="busy" class="tool-alert tool-alert-warn" style="margin-top:0.85rem">Memproses... {{ progress }}</div>
  </section>

  <!-- 5. Server-only placeholder -->
  <section v-else-if="activeTool === 'pdf-secure'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="segmented-control">
        <button type="button" class="seg-btn">Compress</button>
        <button type="button" class="seg-btn">OCR</button>
        <button type="button" class="seg-btn">Repair</button>
        <button type="button" class="seg-btn">Protect / Unlock</button>
      </div>
      <span class="privacy-badge-local">Butuh server (Rust VPS)</span>
    </div>
    <div class="tool-alert tool-alert-warn">
      Fitur ini berjalan di server (Phase 2) dan <strong>belum tersedia</strong>. Tool PDF lokal lain (merge, split, watermark, konversi gambar, ekstrak teks) sudah bisa dipakai dari kategori ini.
    </div>
  </section>
</template>

<script setup>
import { ref, reactive, computed, onUnmounted } from 'vue';
import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import { zipSync } from 'fflate';
import { useToolCopy } from './useToolCopy';

const props = defineProps({ activeTool: { type: String, required: true } });
const { copyText, downloadBlob } = useToolCopy();

const fmtBytes = (b) => (!b ? '0 B' : b < 1024 ? `${b} B` : b < 1048576 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1048576).toFixed(2)} MB`);

/* ---- pdf.js loader (lazy, sekali) ---- */
let pdfjsLib = null;
const loadPdfjs = async () => {
  if (pdfjsLib) return pdfjsLib;
  const mod = await import('pdfjs-dist');
  pdfjsLib = mod;
  // bundler-safe: worker di-copy ke public/ oleh script postinstall
  pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
  return pdfjsLib;
};

/* ---- shared state ---- */
const busy = ref(false);
const progress = ref('');
const pdfError = ref('');
const resultMsg = ref('');
const setBusy = (p) => { busy.value = !!p; progress.value = typeof p === 'string' ? p : ''; };
const resetStatus = () => { pdfError.value = ''; resultMsg.value = ''; };
const fail = (e) => {
  const msg = String(e?.message || e);
  pdfError.value = msg.includes('encrypted') || msg.includes('password')
    ? 'PDF terenkripsi. Buka dulu passwordnya di luar (fitur unlock server, Phase 2).'
    : msg.includes('Failed to parse') || msg.includes('Invalid') || msg.includes('corrupt')
      ? 'File rusak atau bukan PDF yang valid.'
      : `Gagal: ${msg}`;
  setBusy(false);
};
const downloadResult = (data, name) => {
  const blob = data instanceof Blob ? data : new Blob([data], { type: 'application/pdf' });
  downloadBlob(blob, name);
  resultMsg.value = `Berhasil! File "${name}" (${fmtBytes(blob.size)}) terunduh.`;
};
const parseRange = (rangeStr, total) => {
  const s = (rangeStr || '').trim();
  if (!s) return Array.from({ length: total }, (_, i) => i);
  const out = new Set();
  for (const part of s.split(',')) {
    const t = part.trim();
    if (!t) continue;
    const m = t.match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!m) throw new Error(`Rentang tidak valid: "${t}"`);
    const a = parseInt(m[1], 10), b = m[2] ? parseInt(m[2], 10) : a;
    for (let i = Math.min(a, b); i <= Math.max(a, b); i++) {
      if (i < 1 || i > total) throw new Error(`Halaman ${i} di luar jangkauan (1-${total}).`);
      out.add(i - 1);
    }
  }
  return [...out].sort((x, y) => x - y);
};
const checkLimits = (file, numPages) => {
  if (file.size > 200 * 1024 * 1024) throw new Error(`File > 200 MB. Gunakan mode server (Phase 2).`);
  if (numPages > 2000) throw new Error(`PDF > 2.000 halaman. Gunakan mode server (Phase 2).`);
  if (file.size > 50 * 1024 * 1024) resultMsg.value = 'File besar (> 50 MB) — proses bisa lambat di browser.';
};
const renderThumb = async (doc, pageIndex, scale = 0.4) => {
  const page = await doc.getPage(pageIndex + 1);
  const viewport = page.getViewport({ scale });
  const c = document.createElement('canvas');
  c.width = Math.ceil(viewport.width);
  c.height = Math.ceil(viewport.height);
  await page.render({ canvasContext: c.getContext('2d'), viewport }).promise;
  return c.toDataURL('image/jpeg', 0.7);
};

/* ---- 1a. Merge ---- */
const orgMode = ref('merge');
const mergeFiles = ref([]);
const onMergeFiles = (e) => {
  resetStatus();
  mergeFiles.value.push(...Array.from(e.target.files || []).filter((f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')));
  e.target.value = '';
};
const runMerge = async () => {
  resetStatus();
  setBusy('membaca file...');
  try {
    const out = await PDFDocument.create();
    for (let i = 0; i < mergeFiles.value.length; i++) {
      progress.value = `menggabung ${i + 1}/${mergeFiles.value.length}`;
      const src = await PDFDocument.load(await mergeFiles.value[i].arrayBuffer(), { ignoreEncryption: true });
      const pages = await out.copyPages(src, src.getPageIndices());
      pages.forEach((p) => out.addPage(p));
      await new Promise((r) => requestAnimationFrame(r));
    }
    out.setProducer('Idebox PDF Studio (lokal)');
    downloadResult(await out.save(), 'hasil-merge.pdf');
  } catch (e) { fail(e); }
  setBusy(false);
};

/* ---- 1b. Organize ---- */
const pages = ref([]);
const dragIndex = ref(-1);
const dragOverIndex = ref(-1);
const selectedCount = computed(() => pages.value.filter((p) => p.selected).length);
let orgDoc = null;
let orgFile = null;
let orgKey = 0;
const onOrgFile = async (e) => {
  resetStatus();
  const file = e.target.files?.[0];
  if (!file) return;
  setBusy('memuat halaman...');
  try {
    checkLimits(file);
    const pdfjs = await loadPdfjs();
    orgDoc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
    orgFile = file;
    const thumbs = [];
    for (let i = 0; i < orgDoc.numPages; i++) {
      progress.value = `thumbnail ${i + 1}/${orgDoc.numPages}`;
      thumbs.push(await renderThumb(orgDoc, i, orgDoc.numPages > 60 ? 0.25 : 0.4));
      if (i % 8 === 7) await new Promise((r) => setTimeout(r, 0));
    }
    pages.value = thumbs.map((t, i) => ({ key: ++orgKey, num: i + 1, thumb: t, selected: false, rotation: 0 }));
  } catch (e2) { orgDoc = null; pages.value = []; fail(e2); }
  setBusy(false);
};
const onPageDrop = (to) => {
  const from = dragIndex.value;
  if (from < 0 || from === to) return;
  const arr = pages.value;
  arr.splice(to, 0, arr.splice(from, 1)[0]);
  dragIndex.value = -1;
  dragOverIndex.value = -1;
};
const rotateSelected = (deg) => {
  const sel = pages.value.filter((p) => p.selected);
  if (!sel.length) return pages.value.forEach((p) => { p.rotation = (p.rotation + deg + 360) % 360; });
  sel.forEach((p) => { p.rotation = (p.rotation + deg + 360) % 360; });
};
const deleteSelected = () => {
  if (!selectedCount.value) return;
  pages.value = pages.value.filter((p) => !p.selected);
};
const duplicateSelected = () => {
  const out = [];
  pages.value.forEach((p) => { out.push(p); if (p.selected) out.push({ ...p, key: ++orgKey, selected: false }); });
  pages.value = out;
};
const runOrganize = async () => {
  resetStatus();
  if (!orgFile || !pages.value.length) return;
  setBusy('menyusun PDF...');
  try {
    const out = await PDFDocument.load(await orgFile.arrayBuffer(), { ignoreEncryption: true });
    const fresh = await PDFDocument.create();
    const copied = await fresh.copyPages(out, pages.value.map((p) => p.num - 1));
    pages.value.forEach((p, i) => {
      const page = fresh.addPage(copied[i]);
      if (p.rotation) page.setRotation(degrees((p.rotation + copied[i].getRotation().angle) % 360));
    });
    fresh.setProducer('Idebox PDF Studio (lokal)');
    downloadResult(await fresh.save(), 'hasil-susun.pdf');
  } catch (e) { fail(e); }
  setBusy(false);
};

/* ---- 1c. Split ---- */
const splitRanges = ref('');
const splitDocMeta = ref(0); // numPages only — proxy PDFDocument disimpan plain (reactive ref merusak private field pdf.js)
let splitDoc = null;
const splitThumbs = ref([]);
let splitFile = null;
const onSplitFile = async (e) => {
  resetStatus();
  splitDoc = null; splitDocMeta.value = 0; splitThumbs.value = [];
  const file = e.target.files?.[0];
  if (!file) return;
  setBusy('memuat...');
  try {
    checkLimits(file);
    const pdfjs = await loadPdfjs();
    splitDoc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
    splitDocMeta.value = splitDoc.numPages;
    splitFile = file;
    splitThumbs.value = [];
    const n = Math.min(splitDoc.numPages, 30);
    for (let i = 0; i < n; i++) {
      progress.value = `thumbnail ${i + 1}/${n}`;
      splitThumbs.value.push(await renderThumb(splitDoc, i, 0.3));
    }
  } catch (e2) { splitDoc = null; fail(e2); }
  setBusy(false);
};
const runSplit = async (mode) => {
  resetStatus();
  if (!splitFile) return;
  setBusy('memisah...');
  try {
    const srcBytes = await splitFile.arrayBuffer();
    if (mode === 'pages') {
      const src = await PDFDocument.load(srcBytes, { ignoreEncryption: true });
      const files = [];
      for (let i = 0; i < src.getPageCount(); i++) {
        progress.value = `halaman ${i + 1}/${src.getPageCount()}`;
        const one = await PDFDocument.create();
        const [p] = await one.copyPages(src, [i]);
        one.addPage(p);
        files.push([`halaman-${String(i + 1).padStart(3, '0')}.pdf`, await one.save()]);
        await new Promise((r) => requestAnimationFrame(r));
      }
      const zipped = zipSync(Object.fromEntries(files), { level: 6 });
      downloadResult(new Blob([zipped], { type: 'application/zip' }), 'halaman-split.zip');
    } else {
      const idxs = parseRange(splitRanges.value, splitDoc.numPages);
      if (!idxs.length) throw new Error('Tidak ada halaman pada rentang tersebut.');
      const src = await PDFDocument.load(srcBytes, { ignoreEncryption: true });
      const out = await PDFDocument.create();
      const pagesCp = await out.copyPages(src, idxs);
      pagesCp.forEach((p) => out.addPage(p));
      out.setProducer('Idebox PDF Studio (lokal)');
      downloadResult(await out.save(), `hasil-split-${idxs.length}hal.pdf`);
    }
  } catch (e) { fail(e); }
  setBusy(false);
};

/* ---- 2a. PDF -> Gambar ---- */
const convMode = ref('pdf-to-img');
const p2iFormat = ref('image/png');
const p2iDpi = ref(150);
const p2iRange = ref('');
const p2iDocMeta = ref(0);
let p2iDoc = null;
const p2iThumbs = ref([]);
const onPdfToImgFile = async (e) => {
  resetStatus();
  p2iDoc = null; p2iDocMeta.value = 0; p2iThumbs.value = [];
  const file = e.target.files?.[0];
  if (!file) return;
  setBusy('memuat...');
  try {
    checkLimits(file);
    const pdfjs = await loadPdfjs();
    p2iDoc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
    p2iDocMeta.value = p2iDoc.numPages;
    p2iThumbs.value = [];
    const n = Math.min(p2iDoc.numPages, 30);
    for (let i = 0; i < n; i++) {
      progress.value = `thumbnail ${i + 1}/${n}`;
      p2iThumbs.value.push(await renderThumb(p2iDoc, i, 0.3));
    }
  } catch (e2) { p2iDoc = null; fail(e2); }
  setBusy(false);
};
const runPdfToImg = async () => {
  resetStatus();
  if (!p2iDoc) return;
  if (p2iDpi.value < 72 || p2iDpi.value > 300) { pdfError.value = 'DPI harus 72–300.'; return; }
  setBusy('merender...');
  try {
    const idxs = parseRange(p2iRange.value, p2iDoc.numPages);
    const scale = p2iDpi.value / 72;
    const files = [];
    for (let n = 0; n < idxs.length; n++) {
      progress.value = `render ${n + 1}/${idxs.length}`;
      const page = await p2iDoc.getPage(idxs[n] + 1);
      const viewport = page.getViewport({ scale });
      const c = document.createElement('canvas');
      c.width = Math.ceil(viewport.width);
      c.height = Math.ceil(viewport.height);
      await page.render({ canvasContext: c.getContext('2d'), viewport }).promise;
      const blob = await new Promise((r) => c.toBlob(r, p2iFormat.value, 0.92));
      const ext = p2iFormat.value === 'image/png' ? 'png' : 'jpg';
      files.push([`halaman-${String(idxs[n] + 1).padStart(3, '0')}.${ext}`, new Uint8Array(await blob.arrayBuffer())]);
      await new Promise((r) => setTimeout(r, 0));
    }
    if (files.length === 1) {
      const [[, data]] = files;
      downloadResult(new Blob([data], { type: p2iFormat.value }), files[0][0]);
    } else {
      const zipped = zipSync(Object.fromEntries(files), { level: 6 });
      downloadResult(new Blob([zipped], { type: 'application/zip' }), `pdf-to-gambar-${files.length}file.zip`);
    }
  } catch (e) { fail(e); }
  setBusy(false);
};

/* ---- 2b. Gambar -> PDF ---- */
const i2pFiles = ref([]);
const i2pSize = ref('a4');
const i2pOrient = ref('portrait');
const i2pMargin = ref(24);
const onImgsToPdf = (e) => {
  resetStatus();
  i2pFiles.value.push(...Array.from(e.target.files || []).filter((f) => /^image\/(jpeg|png|webp)$/.test(f.type)));
  e.target.value = '';
};
const runImgsToPdf = async () => {
  resetStatus();
  setBusy('membuat PDF...');
  try {
    const out = await PDFDocument.create();
    const [mw, mh] = i2pSize.value === 'a4' ? [595.28, 841.89] : i2pSize.value === 'letter' ? [612, 792] : [0, 0];
    for (let i = 0; i < i2pFiles.value.length; i++) {
      progress.value = `gambar ${i + 1}/${i2pFiles.value.length}`;
      const f = i2pFiles.value[i];
      let bytes = new Uint8Array(await f.arrayBuffer());
      let img;
      try { img = await out.embedJpg(bytes); } catch { try { img = await out.embedPng(bytes); } catch { img = null; } }
      if (!img) {
        // WebP / fallback: decode via Image element + canvas ke PNG
        const url = URL.createObjectURL(f);
        try {
          const el = await new Promise((res, rej) => {
            const im = new Image();
            im.onload = () => res(im);
            im.onerror = () => rej(new Error(`Gambar tidak bisa dibaca: ${f.name}`));
            im.src = url;
          });
          const c = document.createElement('canvas');
          c.width = el.naturalWidth; c.height = el.naturalHeight;
          c.getContext('2d').drawImage(el, 0, 0);
          const pngBlob = await new Promise((r) => c.toBlob(r, 'image/png'));
          img = await out.embedPng(new Uint8Array(await pngBlob.arrayBuffer()));
        } finally { URL.revokeObjectURL(url); }
      }
      const margin = Math.max(0, i2pMargin.value || 0);
      let pw, ph;
      if (i2pSize.value === 'auto') {
        pw = img.width + margin * 2;
        ph = img.height + margin * 2;
      } else {
        [pw, ph] = i2pOrient.value === 'landscape' ? [mh, mw] : [mw, mh];
      }
      const page = out.addPage([pw, ph]);
      const maxW = pw - margin * 2;
      const maxH = ph - margin * 2;
      const dims = img.scale(1);
      const fit = Math.min(maxW / dims.width, maxH / dims.height, 1);
      const w = dims.width * fit;
      const h = dims.height * fit;
      page.drawImage(img, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h });
      await new Promise((r) => requestAnimationFrame(r));
    }
    out.setProducer('Idebox PDF Studio (lokal)');
    downloadResult(await out.save(), 'hasil-gambar-to-pdf.pdf');
  } catch (e) { fail(e); }
  setBusy(false);
};

/* ---- 3. Edit (watermark / page numbers / metadata) ---- */
const editMode = ref('watermark');
const editDoc = ref(null);
let editFile = null;
const onEditFile = async (e) => {
  resetStatus();
  editDoc.value = null;
  const file = e.target.files?.[0];
  if (!file) return;
  setBusy('memuat...');
  try {
    checkLimits(file);
    const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
    editFile = file;
    editDoc.value = doc;
    resultMsg.value = `PDF siap diedit (${doc.getPageCount()} halaman).`;
  } catch (e2) { editFile = null; fail(e2); }
  setBusy(false);
};
const wmText = ref('');
const wmSize = ref(48);
const wmOpacity = ref(0.2);
const wmColor = ref('#888888');
const wmRotation = ref(-45);
const runWatermark = async () => {
  resetStatus();
  if (!editFile || !wmText.value.trim()) return;
  setBusy('menambahkan watermark...');
  try {
    const doc = await PDFDocument.load(await editFile.arrayBuffer(), { ignoreEncryption: true });
    const font = await doc.embedFont(StandardFonts.HelveticaBold);
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(wmColor.value.slice(i, i + 2), 16) / 255);
    doc.getPages().forEach((page) => {
      const { width, height } = page.getSize();
      const tw = font.widthOfTextAtSize(wmText.value, wmSize.value);
      page.drawText(wmText.value, {
        x: (width - tw) / 2,
        y: height / 2 - wmSize.value / 2,
        size: wmSize.value,
        font,
        color: rgb(r, g, b),
        opacity: Math.min(1, Math.max(0.05, wmOpacity.value)),
        rotate: degrees(wmRotation.value),
      });
    });
    doc.setProducer('Idebox PDF Studio (lokal)');
    downloadResult(await doc.save(), 'hasil-watermark.pdf');
  } catch (e) { fail(e); }
  setBusy(false);
};
const pnFormat = ref('plain');
const pnPos = ref('bottom-center');
const pnFontSize = ref(11);
const pnStart = ref(1);
const runPageNumbers = async () => {
  resetStatus();
  if (!editFile) return;
  setBusy('menambah nomor halaman...');
  try {
    const doc = await PDFDocument.load(await editFile.arrayBuffer(), { ignoreEncryption: true });
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const total = doc.getPageCount();
    const margin = 28;
    doc.getPages().forEach((page, i) => {
      if (i + 1 < pnStart.value) return;
      const seq = i + 2 - pnStart.value;
      const label = pnFormat.value === 'plain' ? `${seq}` : pnFormat.value === 'slash' ? `${seq} / ${total - pnStart.value + 1}` : `Halaman ${seq} dari ${total - pnStart.value + 1}`;
      const { width, height } = page.getSize();
      const tw = font.widthOfTextAtSize(label, pnFontSize.value);
      const pos = pnPos.value;
      const x = pos.endsWith('left') ? margin : pos.endsWith('right') ? width - tw - margin : (width - tw) / 2;
      const y = pos.startsWith('top') ? height - margin - pnFontSize.value : margin;
      page.drawText(label, { x, y, size: pnFontSize.value, font, color: rgb(0.35, 0.35, 0.35) });
    });
    doc.setProducer('Idebox PDF Studio (lokal)');
    downloadResult(await doc.save(), 'hasil-nomor-halaman.pdf');
  } catch (e) { fail(e); }
  setBusy(false);
};
const md = reactive({ title: '', author: '', subject: '', keywords: '', creator: '', producer: '' });
const loadMetadata = () => {
  if (!editDoc.value) return;
  const t = editDoc.value.getTitle() || '';
  md.title = t; md.author = editDoc.value.getAuthor() || '';
  md.subject = editDoc.value.getSubject() || '';
  md.keywords = Array.isArray(editDoc.value.getKeywords()) ? editDoc.value.getKeywords().join(', ') : editDoc.value.getKeywords() || '';
  md.creator = editDoc.value.getCreator() || '';
  md.producer = editDoc.value.getProducer() || '';
  resultMsg.value = 'Metadata dimuat. Ubah lalu klik Simpan Metadata.';
};
const clearMetadata = async () => {
  resetStatus();
  if (!editFile) return;
  setBusy('menghapus metadata...');
  try {
    const doc = await PDFDocument.load(await editFile.arrayBuffer(), { ignoreEncryption: true });
    doc.setTitle(''); doc.setAuthor(''); doc.setSubject(''); doc.setKeywords([]);
    doc.setCreator(''); doc.setProducer('');
    downloadResult(await doc.save(), 'hasil-metadata-bersih.pdf');
  } catch (e) { fail(e); }
  setBusy(false);
};
const saveMetadata = async () => {
  resetStatus();
  if (!editFile) return;
  setBusy('menyimpan metadata...');
  try {
    const doc = await PDFDocument.load(await editFile.arrayBuffer(), { ignoreEncryption: true });
    if (md.title) doc.setTitle(md.title);
    if (md.author) doc.setAuthor(md.author);
    if (md.subject) doc.setSubject(md.subject);
    if (md.keywords) doc.setKeywords(md.keywords.split(',').map((k) => k.trim()).filter(Boolean));
    if (md.creator) doc.setCreator(md.creator);
    if (md.producer) doc.setProducer(md.producer);
    doc.setModificationDate(new Date());
    downloadResult(await doc.save(), 'hasil-metadata.pdf');
  } catch (e) { fail(e); }
  setBusy(false);
};

/* ---- 4. Ekstrak Teks ---- */
const extractDocMeta = ref(0);
let extractDoc = null;
const extractText = ref('');
const noTextPages = ref([]);
const onExtractFile = async (e) => {
  resetStatus();
  extractDoc = null; extractDocMeta.value = 0; extractText.value = ''; noTextPages.value = [];
  const file = e.target.files?.[0];
  if (!file) return;
  setBusy('memuat...');
  try {
    checkLimits(file);
    const pdfjs = await loadPdfjs();
    extractDoc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
    extractDocMeta.value = extractDoc.numPages;
    resultMsg.value = `PDF siap (${extractDocMeta.value} halaman). Klik Ekstrak Teks.`;
  } catch (e2) { extractDoc = null; fail(e2); }
  setBusy(false);
};
const runExtract = async () => {
  resetStatus();
  if (!extractDoc) return;
  setBusy('mengekstrak...');
  try {
    const out = [];
    const noText = [];
    for (let i = 0; i < extractDoc.numPages; i++) {
      progress.value = `halaman ${i + 1}/${extractDoc.numPages}`;
      const page = await extractDoc.getPage(i + 1);
      const tc = await page.getTextContent();
      const text = tc.items.map((it) => it.str).join(' ').trim();
      if (!text) noText.push(i + 1);
      out.push(`===== Halaman ${i + 1} =====\n${text || '(tidak ada text layer)'}`);
      if (i % 5 === 4) await new Promise((r) => setTimeout(r, 0));
    }
    extractText.value = out.join('\n\n');
    noTextPages.value = noText;
    resultMsg.value = `Ekstrak selesai (${extractDocMeta.value} halaman).`;
  } catch (e) { fail(e); }
  setBusy(false);
};
const downloadTxt = () => {
  if (!extractText.value) return;
  downloadBlob(new Blob([extractText.value], { type: 'text/plain;charset=utf-8' }), 'hasil-ekstrak-teks.txt');
  resultMsg.value = 'File .txt terunduh.';
};
</script>

<style scoped>
.privacy-badge-local {
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--accent-emerald);
  background: rgba(16, 185, 129, 0.1);
  border: 1px solid rgba(16, 185, 129, 0.25);
  border-radius: 999px;
  padding: 0.25rem 0.7rem;
  white-space: nowrap;
}
.pdf-file-list {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  margin-top: 0.85rem;
}
.pdf-file-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.55rem 0.85rem;
  background: var(--bg-input);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  font-size: 0.86rem;
}
.pdf-file-item > span:first-child {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.pdf-page-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 0.75rem;
  margin-top: 0.85rem;
}
.pdf-page-card {
  border: 2px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  background: var(--bg-input);
  overflow: hidden;
  cursor: grab;
  transition: border-color var(--transition-fast), transform var(--transition-fast);
  user-select: none;
}
.pdf-page-card:hover { border-color: var(--border-hover); }
.pdf-page-card.selected { border-color: var(--accent-cyan); box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.25); }
.pdf-page-card.dragging { opacity: 0.4; }
.pdf-page-card.drag-over { border-color: var(--accent-emerald); transform: scale(1.03); }
.pdf-thumb {
  width: 100%;
  display: block;
  background: #fff;
  pointer-events: none;
}
.pdf-page-label {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.35rem 0.5rem;
}
@media (max-width: 640px) {
  .pdf-page-grid { grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); }
  .privacy-badge-local { white-space: normal; }
}
</style>
