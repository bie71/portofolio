<template>
  <!-- 1. Base64 <-> Image + Content-Type + EXIF + Fullscreen -->
  <section v-if="activeTool === 'base64-image'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="segmented-control">
        <button type="button" class="seg-btn" :class="{ active: imgMode === 'img-to-b64' }" @click="imgMode = 'img-to-b64'">Image → Base64</button>
        <button type="button" class="seg-btn" :class="{ active: imgMode === 'b64-to-img' }" @click="imgMode = 'b64-to-img'">Base64 → Image</button>
      </div>
      <div class="toolbar-group">
        <label v-if="imgMode === 'b64-to-img'" class="toolbar-label">
          Content-Type:
          <select v-model="b64MimeOverride" class="tool-select">
            <option value="auto">Auto ({{ decodedImageMime || 'detect' }})</option>
            <option value="image/png">image/png</option>
            <option value="image/jpeg">image/jpeg</option>
            <option value="image/webp">image/webp</option>
            <option value="image/gif">image/gif</option>
            <option value="image/svg+xml">image/svg+xml</option>
            <option value="image/avif">image/avif</option>
          </select>
        </label>
        <button v-if="imgMode === 'img-to-b64'" type="button" class="tool-btn" :disabled="!imgDataUri" @click="emit('open-fullscreen', { mode: 'image', content: imgDataUri, title: imgFileInfo || 'Image Preview' })">⛶ Fullscreen</button>
        <button v-if="imgMode === 'img-to-b64'" type="button" class="tool-btn tool-btn-emerald" :disabled="!imgDataUri" @click="copyText(imgDataUri, 'Data URI disalin!')">Copy Data URI</button>
        <button v-if="imgMode === 'img-to-b64'" type="button" class="tool-btn" :disabled="!imgRawBase64" @click="copyText(imgRawBase64, 'Raw Base64 disalin!')">Copy Raw</button>
        <button v-if="imgMode === 'b64-to-img'" type="button" class="tool-btn" :disabled="!decodedImageSrc" @click="emit('open-fullscreen', { mode: 'image', content: decodedImageSrc, title: `Decoded (${decodedImageMime})` })">⛶ Fullscreen</button>
        <button v-if="imgMode === 'b64-to-img'" type="button" class="tool-btn" :disabled="!decodedImageSrc" @click="copyText(decodedImageSrc, 'Data URI disalin!')">Copy Data URI</button>
        <button v-if="imgMode === 'b64-to-img'" type="button" class="tool-btn tool-btn-emerald" :disabled="!decodedImageSrc" @click="downloadDecodedImage">Download</button>
      </div>
    </div>

    <div v-if="imgMode === 'img-to-b64'" class="split-editor">
      <div class="editor-pane">
        <div class="pane-header"><span>Upload / Drop Gambar</span><span class="pane-meta">{{ imgFileInfo }}</span></div>
        <div class="dropzone-box" style="margin:0.85rem" @click="b64ImgFileRef?.click()" @dragover.prevent @drop.prevent="onB64Drop">
          <input ref="b64ImgFileRef" type="file" accept="image/*" style="display:none" @change="onB64FileChange" />
          <img v-if="imgDataUri" :src="imgDataUri" alt="Preview" class="preview-img" @load="onUpImgLoad" />
          <p v-else style="font-weight:600">Klik atau drop gambar di sini</p>
        </div>
      </div>
      <div class="editor-pane">
        <div class="pane-header"><span>Base64 Data URI</span><span class="pane-meta">{{ imgDataUri.length }} chars</span></div>
        <textarea :value="imgDataUri" class="code-textarea" readonly placeholder="Data URI Base64 akan muncul di sini..."></textarea>
      </div>
    </div>

    <div v-else class="split-editor">
      <div class="editor-pane">
        <div class="pane-header"><span>Paste Base64 / Data URI</span><button type="button" class="mini-link-btn" @click="b64ImageInput = ''; b64ImageError = ''; decodedExifData = null">Clear</button></div>
        <textarea v-model="b64ImageInput" class="code-textarea" spellcheck="false" placeholder="Paste Base64 atau data:image/...;base64,..."></textarea>
      </div>
      <div class="editor-pane">
        <div class="pane-header"><span>Preview Gambar</span><span class="pane-meta">{{ decodedImageMime }}</span></div>
        <div class="media-preview-stage">
          <img v-if="decodedImageSrc" :src="decodedImageSrc" alt="Decoded" class="preview-img clickable" @click="emit('open-fullscreen', { mode: 'image', content: decodedImageSrc, title: `Decoded (${decodedImageMime})` })" @error="b64ImageError = 'Base64 atau Content-Type tidak valid.'" @load="onDecImgLoad" />
          <span v-else class="pane-meta">Preview gambar akan muncul di sini.</span>
          <p v-if="b64ImageError" class="tool-alert tool-alert-error" style="margin-top:0.75rem">{{ b64ImageError }}</p>
        </div>
      </div>
    </div>

    <!-- Header Content-Type & EXIF Info -->
    <div v-if="activeImgMeta" style="margin-top:1rem">
      <div class="info-grid" style="margin-bottom:0.85rem">
        <div class="info-card">
          <div style="display:flex;justify-content:space-between"><span class="info-label">HTTP Header</span><button type="button" class="mini-link-btn" @click="copyText(`Content-Type: ${activeImgMeta.mime}`)">Copy</button></div>
          <code class="info-value" style="color:var(--accent-cyan)">Content-Type: {{ activeImgMeta.mime }}</code>
        </div>
        <div class="info-card"><span class="info-label">Dimensi</span><span class="info-value">{{ activeImgMeta.width ? `${activeImgMeta.width} × ${activeImgMeta.height} px` : '—' }}</span></div>
        <div class="info-card"><span class="info-label">Ukuran Estimasi</span><span class="info-value">{{ activeImgMeta.size }}</span></div>
        <div class="info-card"><span class="info-label">EXIF Tags</span><span class="info-value">{{ activeExifEntries.length ? `${activeExifEntries.length} tags` : 'Tidak ada EXIF' }}</span></div>
      </div>
      <div v-if="activeExifEntries.length" class="tool-table-wrap" style="max-height:220px;overflow:auto">
        <table class="tool-table">
          <thead><tr><th>EXIF Tag</th><th>Value</th></tr></thead>
          <tbody>
            <tr v-for="[k, v] in activeExifEntries" :key="k"><td class="mono">{{ k }}</td><td class="mono">{{ fmtExif(v) }}</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>

  <!-- 2. Image Compress / Resize / Convert -->
  <section v-else-if="activeTool === 'img-compress'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <input type="file" accept="image/*" class="tool-input" @change="onCompSelect" />
        <select v-model="compFormat" class="tool-select">
          <option value="image/webp">WebP</option><option value="image/jpeg">JPEG</option><option value="image/png">PNG</option>
        </select>
        <label class="toolbar-label">Quality: <strong>{{ Math.round(compQuality * 100) }}%</strong><input v-model.number="compQuality" type="range" min="0.1" max="1" step="0.05" /></label>
        <label class="toolbar-label">Max Width: <input v-model.number="compMaxW" type="number" class="tool-input" style="width:95px" placeholder="Original" /></label>
        <button type="button" class="tool-btn tool-btn-primary" :disabled="!compSrcImg" @click="runCompress">Proses</button>
      </div>
      <button type="button" class="tool-btn tool-btn-emerald" :disabled="!compOutBlob" @click="downloadCompressed">Download Hasil</button>
    </div>
    <div v-if="compStats" class="tool-alert tool-alert-success">{{ compStats }}</div>
    <div class="split-editor">
      <div class="editor-pane"><div class="pane-header"><span>Original</span></div><div class="media-preview-stage"><img v-if="compSrcUrl" :src="compSrcUrl" class="preview-img" /></div></div>
      <div class="editor-pane"><div class="pane-header"><span>Hasil Compress / Convert</span></div><div class="media-preview-stage"><img v-if="compOutUrl" :src="compOutUrl" class="preview-img" /></div></div>
    </div>
  </section>

  <!-- 3. Image Crop, Rotate & Flip -->
  <section v-else-if="activeTool === 'img-crop-rot'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <input type="file" accept="image/*" class="tool-input" @change="onCrSelect" />
        <button type="button" class="tool-btn" :disabled="!crImg" @click="crAngle = (crAngle + 90) % 360; renderCr()">↻ Rotate 90°</button>
        <button type="button" class="tool-btn" :disabled="!crImg" @click="crFlipH = !crFlipH; renderCr()">⇄ Flip H</button>
        <button type="button" class="tool-btn" :disabled="!crImg" @click="crFlipV = !crFlipV; renderCr()">⇅ Flip V</button>
        <label class="toolbar-label">Crop Ratio:
          <select v-model="crAspect" class="tool-select" @change="renderCr">
            <option value="free">Full (No Crop)</option><option value="1:1">1:1 Square</option><option value="16:9">16:9</option><option value="4:3">4:3</option>
          </select>
        </label>
      </div>
      <button type="button" class="tool-btn tool-btn-emerald" :disabled="!crImg" @click="downloadCr">Download PNG</button>
    </div>
    <div class="media-preview-stage" style="background:var(--bg-input);border-radius:var(--radius-md);border:1px solid var(--border-subtle)">
      <canvas ref="crCanvasRef" style="max-width:100%;max-height:460px;border-radius:8px"></canvas>
    </div>
  </section>

  <!-- 4. Favicon & Manifest Generator -->
  <section v-else-if="activeTool === 'favicon-gen'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <input type="file" accept="image/*" class="tool-input" @change="onFavSelect" />
        <input v-model="favAppName" class="tool-input" placeholder="Nama Aplikasi (manifest)" />
      </div>
      <button type="button" class="tool-btn tool-btn-emerald" @click="copyText(favManifestJson, 'site.webmanifest disalin!')">Copy Manifest</button>
    </div>
    <div v-if="favIcons.length" class="info-grid" style="margin-bottom:1rem">
      <div v-for="ic in favIcons" :key="ic.size" class="info-card" style="align-items:center">
        <img :src="ic.url" :width="Math.min(ic.size, 64)" :height="Math.min(ic.size, 64)" style="border-radius:8px;border:1px solid var(--border-subtle)" />
        <span class="info-value">{{ ic.size }}×{{ ic.size }}px</span>
        <a :href="ic.url" :download="`icon-${ic.size}x${ic.size}.png`" class="mini-link-btn">Download PNG</a>
      </div>
    </div>
    <div class="editor-pane">
      <div class="pane-header"><span>site.webmanifest</span></div>
      <JsonCodeView :value="favManifestJson" compact highlight="always" />
    </div>
  </section>

  <!-- 5. Color Picker (5 Dominant Colors) -->
  <section v-else-if="activeTool === 'img-palette'" class="tool-panel">
    <div class="tool-toolbar">
      <input type="file" accept="image/*" class="tool-input" @change="onPaletteSelect" />
      <span class="pane-meta">Ekstrak 5 warna dominan langsung di Canvas</span>
    </div>
    <div v-if="paletteColors.length" class="info-grid" style="margin-bottom:1rem">
      <div v-for="c in paletteColors" :key="c.hex" class="info-card" style="cursor:pointer" @click="copyText(c.hex, `${c.hex} disalin!`)">
        <div :style="{ background: c.hex, height: '54px', borderRadius: '8px', border: '1px solid var(--border-subtle)' }"></div>
        <code class="info-value">{{ c.hex }}</code>
        <span class="info-sub">{{ c.rgb }} • Klik untuk copy</span>
      </div>
    </div>
    <div v-if="palettePreview" class="media-preview-stage"><img :src="palettePreview" class="preview-img" /></div>
  </section>

  <!-- 6. EXIF Viewer & Stripper -->
  <section v-else-if="activeTool === 'exif-stripper'" class="tool-panel">
    <div class="tool-toolbar">
      <input type="file" accept="image/*" class="tool-input" @change="onStripSelect" />
      <button type="button" class="tool-btn tool-btn-emerald" :disabled="!stripImgEl" @click="stripAndDownload">Hapus Semua EXIF &amp; Download Bersih</button>
    </div>
    <div v-if="stripExifList.length" class="tool-table-wrap" style="max-height:360px;overflow:auto">
      <table class="tool-table">
        <thead><tr><th>EXIF / GPS Tag</th><th>Value</th></tr></thead>
        <tbody>
          <tr v-for="[k, v] in stripExifList" :key="k"><td class="mono">{{ k }}</td><td class="mono">{{ fmtExif(v) }}</td></tr>
        </tbody>
      </table>
    </div>
    <p v-else-if="stripImgEl" class="tool-alert tool-alert-success">Gambar ini tidak memiliki metadata EXIF/GPS (sudah bersih).</p>
  </section>

  <!-- 7. Placeholder Image Generator -->
  <section v-else-if="activeTool === 'placeholder-img'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <label class="toolbar-label">W: <input v-model.number="ph.w" type="number" class="tool-input" style="width:85px" /></label>
        <label class="toolbar-label">H: <input v-model.number="ph.h" type="number" class="tool-input" style="width:85px" /></label>
        <label class="toolbar-label">BG: <input v-model="ph.bg" type="color" /></label>
        <label class="toolbar-label">Text: <input v-model="ph.fg" type="color" /></label>
        <input v-model="ph.text" class="tool-input" placeholder="Teks kustom (opsional)" />
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn tool-btn-emerald" @click="downloadPlaceholderPng">Download PNG</button>
        <button type="button" class="tool-btn" @click="copyText(phSvg, 'SVG Placeholder disalin!')">Copy SVG</button>
      </div>
    </div>
    <div class="media-preview-stage" style="background:var(--bg-input);border-radius:var(--radius-md);border:1px solid var(--border-subtle)">
      <img :src="phSvgDataUrl" alt="Placeholder" class="preview-img" />
    </div>
  </section>

  <!-- 8. QR Code Generator -->
  <section v-else-if="activeTool === 'qr-gen'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="segmented-control">
        <button type="button" class="seg-btn" :class="{ active: qrType === 'text' }" @click="qrType = 'text'">Text / URL</button>
        <button type="button" class="seg-btn" :class="{ active: qrType === 'wifi' }" @click="qrType = 'wifi'">WiFi</button>
        <button type="button" class="seg-btn" :class="{ active: qrType === 'vcard' }" @click="qrType = 'vcard'">vCard</button>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!qrPngUrl" @click="downloadQrPng">Download PNG</button>
        <button type="button" class="tool-btn" :disabled="!qrSvgStr" @click="copyText(qrSvgStr, 'QR SVG disalin!')">Copy SVG</button>
      </div>
    </div>
    <div class="split-editor">
      <div class="editor-pane" style="padding:1rem;gap:0.7rem">
        <template v-if="qrType === 'text'">
          <textarea v-model="qrText" class="code-textarea compact" placeholder="Masukkan URL atau teks untuk QR Code..."></textarea>
        </template>
        <template v-else-if="qrType === 'wifi'">
          <input v-model="qrWifi.ssid" class="tool-input" placeholder="Nama WiFi (SSID)" />
          <input v-model="qrWifi.pass" type="password" class="tool-input" placeholder="Password WiFi" />
          <select v-model="qrWifi.enc" class="tool-select"><option value="WPA">WPA/WPA2</option><option value="WEP">WEP</option><option value="nopass">Open (Tanpa Password)</option></select>
        </template>
        <template v-else>
          <input v-model="qrVcard.name" class="tool-input" placeholder="Nama Lengkap" />
          <input v-model="qrVcard.phone" class="tool-input" placeholder="Nomor Telepon" />
          <input v-model="qrVcard.email" class="tool-input" placeholder="Email" />
          <input v-model="qrVcard.org" class="tool-input" placeholder="Perusahaan / Organisasi" />
        </template>
      </div>
      <div class="editor-pane">
        <div class="pane-header"><span>Preview QR Code</span></div>
        <div class="media-preview-stage">
          <img v-if="qrPngUrl" :src="qrPngUrl" alt="QR Code" style="width:260px;height:260px;border-radius:10px;background:#fff;padding:8px" />
          <span v-else class="pane-meta">Isi data di kiri untuk membuat QR Code.</span>
        </div>
      </div>
    </div>
  </section>

  <!-- 9. QR Code Reader -->
  <section v-else-if="activeTool === 'qr-reader'" class="tool-panel">
    <div class="tool-toolbar">
      <input type="file" accept="image/*" class="tool-input" @change="onQrScanFile" />
      <button type="button" class="tool-btn tool-btn-emerald" :disabled="!qrScanResult" @click="copyText(qrScanResult, 'Hasil QR disalin!')">Copy Hasil</button>
    </div>
    <div v-if="qrScanErr" class="tool-alert tool-alert-error">{{ qrScanErr }}</div>
    <div v-if="qrScanResult" class="tool-alert tool-alert-success">
      <strong>Hasil Decode:</strong> <span class="mono">{{ qrScanResult }}</span>
    </div>
    <div class="media-preview-stage" style="background:var(--bg-input);border-radius:var(--radius-md);border:1px solid var(--border-subtle)">
      <img v-if="qrScanPreview" :src="qrScanPreview" class="preview-img" />
      <span v-else class="pane-meta">Pilih file gambar yang mengandung QR Code (100% lokal via jsQR).</span>
    </div>
  </section>

  <!-- 10. Audio Trimmer & WAV Converter -->
  <section v-else-if="activeTool === 'audio-tool'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <input type="file" accept="audio/*" class="tool-input" @change="onAudioFile" />
        <label class="toolbar-label">Start (s): <input v-model.number="audioStart" type="number" min="0" step="0.1" class="tool-input" style="width:85px" /></label>
        <label class="toolbar-label">End (s): <input v-model.number="audioEnd" type="number" min="0" step="0.1" class="tool-input" style="width:85px" /></label>
      </div>
      <button type="button" class="tool-btn tool-btn-emerald" :disabled="!audioBuffer" @click="exportTrimmedWav">Trim &amp; Export WAV</button>
    </div>
    <div v-if="audioMeta" class="info-grid">
      <div class="info-card"><span class="info-label">Durasi Total</span><span class="info-value">{{ audioMeta.duration }}s</span></div>
      <div class="info-card"><span class="info-label">Sample Rate</span><span class="info-value">{{ audioMeta.sampleRate }} Hz</span></div>
      <div class="info-card"><span class="info-label">Channels</span><span class="info-value">{{ audioMeta.channels }}</span></div>
    </div>
  </section>

  <!-- 11. GIF Frame Splitter -->
  <section v-else-if="activeTool === 'gif-frames'" class="tool-panel">
    <div class="tool-toolbar">
      <input type="file" accept="image/gif" class="tool-input" @change="onGifSelect" />
      <span class="pane-meta">Ekstrak frame GIF menggunakan Web ImageDecoder (Chrome/Edge) atau Canvas</span>
    </div>
    <div v-if="gifErr" class="tool-alert tool-alert-warn">{{ gifErr }}</div>
    <div v-if="gifFrames.length" class="info-grid">
      <div v-for="(f, i) in gifFrames" :key="i" class="info-card" style="align-items:center">
        <img :src="f" style="max-height:140px;border-radius:6px;border:1px solid var(--border-subtle)" />
        <span class="info-sub">Frame #{{ i + 1 }}</span>
        <a :href="f" :download="`frame-${i + 1}.png`" class="mini-link-btn">Download PNG</a>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue';
import exifr from 'exifr';
import QRCode from 'qrcode';
import jsQR from 'jsqr';
import JsonCodeView from './JsonCodeView.vue';
import { useToolCopy } from './useToolCopy';

defineProps({ activeTool: { type: String, required: true } });
const emit = defineEmits(['open-fullscreen']);
const { copyText, downloadBlob, toastStore } = useToolCopy();

const fmtBytes = (b) => (!b ? '0 B' : b < 1024 ? `${b} B` : b < 1048576 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1048576).toFixed(2)} MB`);
const fmtExif = (v) => (v instanceof Date ? v.toLocaleString('id-ID') : ArrayBuffer.isView(v) ? `[Binary ${v.byteLength}B]` : typeof v === 'object' ? JSON.stringify(v) : String(v));

/* ---- 1. Base64 <-> Image ---- */
const imgMode = ref('img-to-b64');
const b64ImgFileRef = ref(null);
const imgDataUri = ref('');
const imgFileInfo = ref('');
const upMeta = ref(null);
const upExif = ref(null);
const b64ImageInput = ref('');
const b64ImageError = ref('');
const b64MimeOverride = ref('auto');
const decDims = ref({ w: 0, h: 0 });
const decodedExifData = ref(null);

const imgRawBase64 = computed(() => (imgDataUri.value.includes(',') ? imgDataUri.value.split(',')[1] : imgDataUri.value));
const detectMime = (raw) => {
  const c = raw.trim();
  if (c.startsWith('/9j/')) return 'image/jpeg';
  if (c.startsWith('iVBORw0KGgo')) return 'image/png';
  if (c.startsWith('R0lGOD')) return 'image/gif';
  if (c.startsWith('UklGR')) return 'image/webp';
  if (c.startsWith('PHN2Zy') || c.startsWith('PD94bW')) return 'image/svg+xml';
  return 'image/png';
};
const loadImgForB64 = async (file) => {
  if (!file || !file.type.startsWith('image/')) return;
  imgFileInfo.value = `${file.name} (${file.type}, ${fmtBytes(file.size)})`;
  upMeta.value = { mime: file.type, size: fmtBytes(file.size), width: 0, height: 0 };
  const r = new FileReader();
  r.onload = () => { imgDataUri.value = String(r.result || ''); };
  r.readAsDataURL(file);
  try { upExif.value = await exifr.parse(file, { tiff: true, exif: true, gps: true }); } catch { upExif.value = null; }
};
const onB64FileChange = (e) => loadImgForB64(e.target.files?.[0]);
const onB64Drop = (e) => loadImgForB64(e.dataTransfer?.files?.[0]);
const onUpImgLoad = (e) => { if (upMeta.value) upMeta.value = { ...upMeta.value, width: e.target.naturalWidth, height: e.target.naturalHeight }; };

const parsedB64 = computed(() => {
  const v = b64ImageInput.value.trim();
  if (!v) return null;
  const m = v.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([\s\S]*)$/i);
  if (m) return { mime: m[1].toLowerCase(), raw: m[2].replace(/\s+/g, '') };
  const clean = v.replace(/\s+/g, '');
  return { mime: detectMime(clean), raw: clean };
});
const decodedImageMime = computed(() => (!parsedB64.value ? '' : b64MimeOverride.value !== 'auto' ? b64MimeOverride.value : parsedB64.value.mime));
const decodedImageSrc = computed(() => (!parsedB64.value?.raw ? '' : `data:${decodedImageMime.value};base64,${parsedB64.value.raw}`));
const onDecImgLoad = (e) => { b64ImageError.value = ''; decDims.value = { w: e.target.naturalWidth, h: e.target.naturalHeight }; };

watch(() => parsedB64.value?.raw, async (raw) => {
  decodedExifData.value = null;
  if (!raw || raw.length < 32) return;
  try {
    const bin = atob(raw);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    decodedExifData.value = await exifr.parse(bytes, { tiff: true, exif: true, gps: true });
  } catch { decodedExifData.value = null; }
});

const activeImgMeta = computed(() => {
  if (imgMode.value === 'img-to-b64') return upMeta.value;
  if (!parsedB64.value?.raw) return null;
  const byteSize = Math.floor((parsedB64.value.raw.length * 3) / 4);
  return { mime: decodedImageMime.value, size: fmtBytes(byteSize), width: decDims.value.w, height: decDims.value.h };
});
const activeExifEntries = computed(() => {
  const d = imgMode.value === 'img-to-b64' ? upExif.value : decodedExifData.value;
  return d ? Object.entries(d).filter(([, v]) => v !== undefined && v !== null) : [];
});
const downloadDecodedImage = () => {
  if (!decodedImageSrc.value) return;
  const ext = decodedImageMime.value.split('/')[1]?.replace('+xml', '') || 'png';
  const a = document.createElement('a');
  a.href = decodedImageSrc.value;
  a.download = `decoded.${ext}`;
  a.click();
};

/* ---- 2. Compress / Resize ---- */
const compSrcImg = ref(null);
const compSrcUrl = ref('');
const compOrigSize = ref(0);
const compFormat = ref('image/webp');
const compQuality = ref(0.8);
const compMaxW = ref(0);
const compOutBlob = ref(null);
const compOutUrl = ref('');
const compStats = ref('');

const onCompSelect = (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  compOrigSize.value = file.size;
  compSrcUrl.value = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => { compSrcImg.value = img; };
  img.src = compSrcUrl.value;
};
const runCompress = () => {
  const img = compSrcImg.value;
  if (!img) return;
  let w = img.naturalWidth, h = img.naturalHeight;
  if (compMaxW.value > 0 && w > compMaxW.value) { h = Math.round((h * compMaxW.value) / w); w = compMaxW.value; }
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  c.getContext('2d').drawImage(img, 0, 0, w, h);
  c.toBlob((blob) => {
    if (!blob) return;
    compOutBlob.value = blob;
    compOutUrl.value = URL.createObjectURL(blob);
    const saved = (((compOrigSize.value - blob.size) / compOrigSize.value) * 100).toFixed(1);
    compStats.value = `${fmtBytes(compOrigSize.value)} → ${fmtBytes(blob.size)} (${saved}% lebih kecil) • ${w}×${h}px`;
  }, compFormat.value, compQuality.value);
};
const downloadCompressed = () => {
  if (!compOutBlob.value) return;
  downloadBlob(compOutBlob.value, `compressed.${compFormat.value.split('/')[1]}`);
};

/* ---- 3. Crop & Rotate ---- */
const crCanvasRef = ref(null);
const crImg = ref(null);
const crAngle = ref(0);
const crFlipH = ref(false);
const crFlipV = ref(false);
const crAspect = ref('free');

const onCrSelect = (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const img = new Image();
  img.onload = () => { crImg.value = img; crAngle.value = 0; crFlipH.value = false; crFlipV.value = false; renderCr(); };
  img.src = URL.createObjectURL(file);
};
const renderCr = () => {
  const img = crImg.value;
  const canvas = crCanvasRef.value;
  if (!img || !canvas) return;
  const rot90 = crAngle.value % 180 !== 0;
  let cw = rot90 ? img.naturalHeight : img.naturalWidth;
  let ch = rot90 ? img.naturalWidth : img.naturalHeight;
  if (crAspect.value !== 'free') {
    const [rw, rh] = crAspect.value.split(':').map(Number);
    const target = rw / rh;
    if (cw / ch > target) cw = Math.round(ch * target); else ch = Math.round(cw / target);
  }
  canvas.width = cw; canvas.height = ch;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, cw, ch);
  ctx.save();
  ctx.translate(cw / 2, ch / 2);
  ctx.rotate((crAngle.value * Math.PI) / 180);
  ctx.scale(crFlipH.value ? -1 : 1, crFlipV.value ? -1 : 1);
  ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
  ctx.restore();
};
const downloadCr = () => { crCanvasRef.value?.toBlob((b) => b && downloadBlob(b, 'edited.png')); };

/* ---- 4. Favicon Generator ---- */
const favAppName = ref('My App');
const favIcons = ref([]);
const favManifestJson = computed(() => JSON.stringify({
  name: favAppName.value || 'My App',
  short_name: favAppName.value || 'App',
  icons: [192, 512].map((s) => ({ src: `/icon-${s}x${s}.png`, sizes: `${s}x${s}`, type: 'image/png' })),
  theme_color: '#090d16',
  background_color: '#090d16',
  display: 'standalone',
}, null, 2));

const onFavSelect = (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const img = new Image();
  img.onload = () => {
    favIcons.value = [16, 32, 180, 192, 512].map((size) => {
      const c = document.createElement('canvas');
      c.width = size; c.height = size;
      c.getContext('2d').drawImage(img, 0, 0, size, size);
      return { size, url: c.toDataURL('image/png') };
    });
  };
  img.src = URL.createObjectURL(file);
};

/* ---- 5. 5 Dominant Colors ---- */
const paletteColors = ref([]);
const palettePreview = ref('');
const onPaletteSelect = (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const url = URL.createObjectURL(file);
  palettePreview.value = url;
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, 64, 64);
    const data = ctx.getImageData(0, 0, 64, 64).data;
    const buckets = new Map();
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 128) continue;
      const r = Math.round(data[i] / 32) * 32;
      const g = Math.round(data[i + 1] / 32) * 32;
      const b = Math.round(data[i + 2] / 32) * 32;
      const key = `${Math.min(255, r)},${Math.min(255, g)},${Math.min(255, b)}`;
      buckets.set(key, (buckets.get(key) || 0) + 1);
    }
    paletteColors.value = [...buckets.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([k]) => {
        const [r, g, b] = k.split(',').map(Number);
        const hex = '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('').toUpperCase();
        return { hex, rgb: `rgb(${r}, ${g}, ${b})` };
      });
  };
  img.src = url;
};

/* ---- 6. EXIF Stripper ---- */
const stripImgEl = ref(null);
const stripExifList = ref([]);
const onStripSelect = async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const d = await exifr.parse(file, { tiff: true, exif: true, gps: true });
    stripExifList.value = d ? Object.entries(d) : [];
  } catch { stripExifList.value = []; }
  const img = new Image();
  img.onload = () => { stripImgEl.value = img; };
  img.src = URL.createObjectURL(file);
};
const stripAndDownload = () => {
  const img = stripImgEl.value;
  if (!img) return;
  const c = document.createElement('canvas');
  c.width = img.naturalWidth; c.height = img.naturalHeight;
  c.getContext('2d').drawImage(img, 0, 0);
  c.toBlob((b) => b && downloadBlob(b, 'clean-no-exif.jpg'), 'image/jpeg', 0.94);
};

/* ---- 7. Placeholder Image ---- */
const ph = reactive({ w: 800, h: 450, bg: '#1e293b', fg: '#94a3b8', text: '' });
const phSvg = computed(() => {
  const w = Math.max(16, ph.w || 600), h = Math.max(16, ph.h || 400);
  const label = (ph.text || `${w} × ${h}`).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="100%" height="100%" fill="${ph.bg}"/><text x="50%" y="50%" fill="${ph.fg}" font-family="sans-serif" font-size="${Math.max(14, Math.round(Math.min(w, h) / 10))}" font-weight="700" dominant-baseline="middle" text-anchor="middle">${label}</text></svg>`;
});
const phSvgDataUrl = computed(() => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(phSvg.value)}`);
const downloadPlaceholderPng = () => {
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas');
    c.width = ph.w; c.height = ph.h;
    c.getContext('2d').drawImage(img, 0, 0);
    c.toBlob((b) => b && downloadBlob(b, `placeholder-${ph.w}x${ph.h}.png`));
  };
  img.src = phSvgDataUrl.value;
};

/* ---- 8. QR Generator ---- */
const qrType = ref('text');
const qrText = ref('');
const qrWifi = reactive({ ssid: '', pass: '', enc: 'WPA' });
const qrVcard = reactive({ name: '', phone: '', email: '', org: '' });
const qrPngUrl = ref('');
const qrSvgStr = ref('');

const qrPayload = computed(() => {
  if (qrType.value === 'text') return qrText.value.trim();
  if (qrType.value === 'wifi') return qrWifi.ssid ? `WIFI:T:${qrWifi.enc};S:${qrWifi.ssid};P:${qrWifi.pass};;` : '';
  return qrVcard.name ? `BEGIN:VCARD\nVERSION:3.0\nFN:${qrVcard.name}\nORG:${qrVcard.org}\nTEL:${qrVcard.phone}\nEMAIL:${qrVcard.email}\nEND:VCARD` : '';
});

watch(qrPayload, async (val) => {
  if (!val) { qrPngUrl.value = ''; qrSvgStr.value = ''; return; }
  qrPngUrl.value = await QRCode.toDataURL(val, { width: 400, margin: 2 });
  qrSvgStr.value = await QRCode.toString(val, { type: 'svg', margin: 2 });
});
const downloadQrPng = () => {
  const a = document.createElement('a');
  a.href = qrPngUrl.value;
  a.download = 'qrcode.png';
  a.click();
};

/* ---- 9. QR Reader ---- */
const qrScanResult = ref('');
const qrScanErr = ref('');
const qrScanPreview = ref('');
const onQrScanFile = (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  qrScanResult.value = ''; qrScanErr.value = '';
  const url = URL.createObjectURL(file);
  qrScanPreview.value = url;
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas');
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const imgData = ctx.getImageData(0, 0, c.width, c.height);
    const code = jsQR(imgData.data, c.width, c.height);
    if (code?.data) qrScanResult.value = code.data;
    else qrScanErr.value = 'QR Code tidak terdeteksi pada gambar tersebut.';
  };
  img.src = url;
};

/* ---- 10. Audio Trimmer -> WAV ---- */
const audioBuffer = ref(null);
const audioMeta = ref(null);
const audioStart = ref(0);
const audioEnd = ref(5);

const onAudioFile = async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const ctx = new AudioContext();
    const buf = await ctx.decodeAudioData(await file.arrayBuffer());
    audioBuffer.value = buf;
    audioStart.value = 0;
    audioEnd.value = Number(buf.duration.toFixed(1));
    audioMeta.value = { duration: buf.duration.toFixed(2), sampleRate: buf.sampleRate, channels: buf.numberOfChannels };
    ctx.close();
  } catch { toastStore.showToast('Format audio tidak didukung browser.'); }
};

const encodeWav = (buf, startSec, endSec) => {
  const sr = buf.sampleRate;
  const s0 = Math.max(0, Math.floor(startSec * sr));
  const s1 = Math.min(buf.length, Math.floor(endSec * sr));
  const len = Math.max(1, s1 - s0);
  const ch = buf.numberOfChannels;
  const dataBytes = len * ch * 2;
  const ab = new ArrayBuffer(44 + dataBytes);
  const v = new DataView(ab);
  const ws = (off, s) => { for (let i = 0; i < s.length; i++) v.setUint8(off + i, s.charCodeAt(i)); };
  ws(0, 'RIFF'); v.setUint32(4, 36 + dataBytes, true); ws(8, 'WAVE'); ws(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, ch, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr * ch * 2, true); v.setUint16(32, ch * 2, true); v.setUint16(34, 16, true);
  ws(36, 'data'); v.setUint32(40, dataBytes, true);
  let off = 44;
  for (let i = s0; i < s1; i++) {
    for (let c = 0; c < ch; c++) {
      const sample = Math.max(-1, Math.min(1, buf.getChannelData(c)[i]));
      v.setInt16(off, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      off += 2;
    }
  }
  return new Blob([ab], { type: 'audio/wav' });
};
const exportTrimmedWav = () => {
  if (!audioBuffer.value) return;
  downloadBlob(encodeWav(audioBuffer.value, audioStart.value, audioEnd.value), 'trimmed.wav');
};

/* ---- 11. GIF Frame Splitter ---- */
const gifFrames = ref([]);
const gifErr = ref('');
const onGifSelect = async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  gifFrames.value = []; gifErr.value = '';
  if (typeof ImageDecoder === 'undefined') {
    gifErr.value = 'Browser ini belum mendukung Web ImageDecoder API (gunakan Chrome/Edge terbaru).';
    return;
  }
  try {
    const decoder = new ImageDecoder({ data: await file.arrayBuffer(), type: 'image/gif' });
    await decoder.tracks.ready;
    const count = Math.min(decoder.tracks.selectedTrack.frameCount, 40);
    const out = [];
    for (let i = 0; i < count; i++) {
      const { image } = await decoder.decode({ frameIndex: i });
      const c = document.createElement('canvas');
      c.width = image.displayWidth; c.height = image.displayHeight;
      c.getContext('2d').drawImage(image, 0, 0);
      out.push(c.toDataURL('image/png'));
      image.close();
    }
    gifFrames.value = out;
  } catch (err) { gifErr.value = `Gagal ekstrak frame GIF: ${err.message}`; }
};
</script>

<style scoped>
.media-preview-stage {
  min-height: 300px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 1.25rem;
}
.preview-img {
  max-height: 400px;
  max-width: 100%;
  object-fit: contain;
  border-radius: 8px;
  border: 1px solid var(--border-subtle);
}
.clickable { cursor: zoom-in; }
</style>
