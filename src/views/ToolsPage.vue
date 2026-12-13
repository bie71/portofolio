<template>
  <div class="site-wrapper relative min-h-screen selection:bg-cyan-500 selection:text-white">
    <AmbientBackground />
    <HeaderNav />

    <main id="main-content" class="tools-page">
      <div class="container">
        <!-- Page Header -->
        <div class="page-hero">
          <span class="section-tag">Developer Utilities</span>
          <h1 class="page-title">
            Dev <span class="gradient-text">Tools</span> Workspace
          </h1>
          <p class="page-subtitle">
            Kumpulan utility harian yang berjalan 100% lokal di browser — cepat, aman, tanpa data dikirim ke server.
          </p>
        </div>

        <!-- Tool Tabs -->
        <div class="tool-tabs" role="tablist" aria-label="Pilih Developer Tool">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            type="button"
            role="tab"
            class="tool-tab-btn"
            :class="{ active: activeTab === tab.id }"
            :aria-selected="activeTab === tab.id"
            @click="activeTab = tab.id"
          >
            <span class="tab-badge">{{ tab.badge }}</span>
            <span>{{ tab.label }}</span>
          </button>
        </div>

        <!-- ==================== 1. JSON BEAUTIFIER ==================== -->
        <section v-if="activeTab === 'json'" class="tool-panel" aria-label="JSON Beautifier">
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
              <button type="button" class="tool-btn tool-btn-primary" @click="formatJson">
                Beautify
              </button>
              <button type="button" class="tool-btn" @click="minifyJson">
                Minify
              </button>
              <button type="button" class="tool-btn" @click="convertJsonToYaml">
                Convert → YAML
              </button>
            </div>
            <div class="toolbar-group">
              <button type="button" class="tool-btn" @click="loadJsonSample">Sample</button>
              <button type="button" class="tool-btn" @click="clearJson">Clear</button>
              <button
                type="button"
                class="tool-btn tool-btn-emerald"
                :disabled="!jsonOutput"
                @click="copyText(jsonOutput, 'Output JSON disalin!')"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                <span>Copy Output</span>
              </button>
            </div>
          </div>

          <div v-if="jsonError" class="tool-alert tool-alert-error">{{ jsonError }}</div>

          <div class="split-editor">
            <div class="editor-pane">
              <div class="pane-header">
                <span>Input JSON</span>
                <span class="pane-meta">{{ jsonInput.length }} chars</span>
              </div>
              <textarea
                v-model="jsonInput"
                class="code-textarea"
                spellcheck="false"
                placeholder='Paste JSON di sini, contoh: {"name":"Bie77","stack":["Vue","Node"]}'
              ></textarea>
            </div>

            <div class="editor-pane">
              <div class="pane-header">
                <span>{{ jsonOutputLabel }}</span>
                <span class="pane-meta">{{ jsonOutput.length }} chars</span>
              </div>
              <textarea
                v-model="jsonOutput"
                class="code-textarea"
                spellcheck="false"
                readonly
                placeholder="Hasil beautify / minify / YAML akan muncul di sini..."
              ></textarea>
            </div>
          </div>
        </section>

        <!-- ==================== 2. YAML BEAUTIFIER ==================== -->
        <section v-if="activeTab === 'yaml'" class="tool-panel" aria-label="YAML Beautifier">
          <div class="tool-toolbar">
            <div class="toolbar-group">
              <label class="toolbar-label">
                Indent:
                <select v-model="yamlIndent" class="tool-select">
                  <option :value="2">2 Spaces</option>
                  <option :value="4">4 Spaces</option>
                </select>
              </label>
              <button type="button" class="tool-btn tool-btn-primary" @click="formatYaml">
                Beautify YAML
              </button>
              <button type="button" class="tool-btn" @click="convertYamlToJson">
                Convert → JSON
              </button>
            </div>
            <div class="toolbar-group">
              <button type="button" class="tool-btn" @click="loadYamlSample">Sample</button>
              <button type="button" class="tool-btn" @click="clearYaml">Clear</button>
              <button
                type="button"
                class="tool-btn tool-btn-emerald"
                :disabled="!yamlOutput"
                @click="copyText(yamlOutput, 'Output YAML disalin!')"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                <span>Copy Output</span>
              </button>
            </div>
          </div>

          <div v-if="yamlError" class="tool-alert tool-alert-error">{{ yamlError }}</div>

          <div class="split-editor">
            <div class="editor-pane">
              <div class="pane-header">
                <span>Input YAML</span>
                <span class="pane-meta">{{ yamlInput.length }} chars</span>
              </div>
              <textarea
                v-model="yamlInput"
                class="code-textarea"
                spellcheck="false"
                placeholder="Paste YAML di sini..."
              ></textarea>
            </div>

            <div class="editor-pane">
              <div class="pane-header">
                <span>{{ yamlOutputLabel }}</span>
                <span class="pane-meta">{{ yamlOutput.length }} chars</span>
              </div>
              <textarea
                v-model="yamlOutput"
                class="code-textarea"
                spellcheck="false"
                readonly
                placeholder="Hasil beautify YAML atau JSON akan muncul di sini..."
              ></textarea>
            </div>
          </div>
        </section>

        <!-- ==================== 3. HTML BEAUTIFIER & VIEWER ==================== -->
        <section v-if="activeTab === 'html'" class="tool-panel" aria-label="HTML Beautifier dan Live Viewer">
          <div class="tool-toolbar">
            <div class="toolbar-group">
              <button type="button" class="tool-btn tool-btn-primary" @click="formatHtml">
                Beautify HTML
              </button>
              <button type="button" class="tool-btn" @click="minifyHtml">
                Minify
              </button>
              <div class="segmented-control">
                <button
                  type="button"
                  class="seg-btn"
                  :class="{ active: htmlViewMode === 'split' }"
                  @click="htmlViewMode = 'split'"
                >
                  Split
                </button>
                <button
                  type="button"
                  class="seg-btn"
                  :class="{ active: htmlViewMode === 'code' }"
                  @click="htmlViewMode = 'code'"
                >
                  Code
                </button>
                <button
                  type="button"
                  class="seg-btn"
                  :class="{ active: htmlViewMode === 'preview' }"
                  @click="htmlViewMode = 'preview'"
                >
                  Preview
                </button>
              </div>
            </div>
            <div class="toolbar-group">
              <button type="button" class="tool-btn" @click="loadHtmlSample">Sample</button>
              <button type="button" class="tool-btn" @click="clearHtml">Clear</button>
              <button
                type="button"
                class="tool-btn"
                :disabled="!htmlInput"
                @click="openFullscreen('html')"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="15 3 21 3 21 9" />
                  <polyline points="9 21 3 21 3 15" />
                  <line x1="21" y1="3" x2="14" y2="10" />
                  <line x1="3" y1="21" x2="10" y2="14" />
                </svg>
                <span>Fullscreen</span>
              </button>
              <button
                type="button"
                class="tool-btn tool-btn-emerald"
                :disabled="!htmlInput"
                @click="copyText(htmlInput, 'Kode HTML disalin!')"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                <span>Copy HTML</span>
              </button>
            </div>
          </div>

          <div class="split-editor" :class="{ 'single-pane': htmlViewMode !== 'split' }">
            <div v-if="htmlViewMode !== 'preview'" class="editor-pane">
              <div class="pane-header">
                <span>HTML Source</span>
                <span class="pane-meta">{{ htmlInput.length }} chars</span>
              </div>
              <textarea
                v-model="htmlInput"
                class="code-textarea"
                spellcheck="false"
                placeholder="Tulis atau paste kode HTML di sini..."
              ></textarea>
            </div>

            <div v-if="htmlViewMode !== 'code'" class="editor-pane">
              <div class="pane-header">
                <span>Live HTML Viewer (Sandboxed)</span>
                <div class="pane-actions">
                  <span class="pane-meta">Auto-render</span>
                  <button
                    type="button"
                    class="mini-link-btn"
                    title="Buka Preview Fullscreen"
                    @click="openFullscreen('html')"
                  >
                    ⛶ Fullscreen
                  </button>
                </div>
              </div>
              <iframe
                class="html-preview-frame"
                title="HTML Live Preview"
                sandbox="allow-scripts"
                :srcdoc="htmlInput"
              ></iframe>
            </div>
          </div>
        </section>

        <!-- ==================== 4. BASE64 <-> IMAGE ==================== -->
        <section v-if="activeTab === 'base64-image'" class="tool-panel" aria-label="Base64 dan Image Converter">
          <div class="tool-toolbar">
            <div class="segmented-control">
              <button
                type="button"
                class="seg-btn"
                :class="{ active: imgMode === 'img-to-b64' }"
                @click="imgMode = 'img-to-b64'"
              >
                Image → Base64
              </button>
              <button
                type="button"
                class="seg-btn"
                :class="{ active: imgMode === 'b64-to-img' }"
                @click="imgMode = 'b64-to-img'"
              >
                Base64 → Image
              </button>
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
                  <option value="image/bmp">image/bmp</option>
                  <option value="image/avif">image/avif</option>
                </select>
              </label>
              <button
                v-if="imgMode === 'img-to-b64'"
                type="button"
                class="tool-btn"
                :disabled="!imgDataUri"
                @click="openFullscreen('image', imgDataUri, imgFileInfo || 'Image Preview')"
              >
                ⛶ Fullscreen
              </button>
              <button
                v-if="imgMode === 'img-to-b64'"
                type="button"
                class="tool-btn tool-btn-emerald"
                :disabled="!imgDataUri"
                @click="copyText(imgDataUri, 'Data URI Base64 disalin!')"
              >
                Copy Data URI
              </button>
              <button
                v-if="imgMode === 'img-to-b64'"
                type="button"
                class="tool-btn"
                :disabled="!imgRawBase64"
                @click="copyText(imgRawBase64, 'Raw Base64 disalin!')"
              >
                Copy Raw Base64
              </button>
              <button
                v-if="imgMode === 'b64-to-img'"
                type="button"
                class="tool-btn"
                :disabled="!decodedImageSrc"
                @click="openFullscreen('image', decodedImageSrc, `Decoded Image (${decodedImageMime})`)"
              >
                ⛶ Fullscreen
              </button>
              <button
                v-if="imgMode === 'b64-to-img'"
                type="button"
                class="tool-btn"
                :disabled="!decodedImageSrc"
                @click="copyText(decodedImageSrc, 'Data URI lengkap disalin!')"
              >
                Copy Data URI
              </button>
              <button
                v-if="imgMode === 'b64-to-img'"
                type="button"
                class="tool-btn tool-btn-emerald"
                :disabled="!decodedImageSrc"
                @click="downloadDecodedImage"
              >
                Download Image
              </button>
            </div>
          </div>

          <!-- Image -> Base64 -->
          <div v-if="imgMode === 'img-to-b64'" class="split-editor">
            <div class="editor-pane">
              <div class="pane-header">
                <span>Upload / Drop Gambar</span>
                <div class="pane-actions">
                  <span v-if="imgFileInfo" class="pane-meta">{{ imgFileInfo }}</span>
                  <button
                    v-if="imgDataUri"
                    type="button"
                    class="mini-link-btn"
                    @click.stop="openFullscreen('image', imgDataUri, imgFileInfo || 'Image Preview')"
                  >
                    ⛶ Fullscreen
                  </button>
                </div>
              </div>
              <div
                class="dropzone"
                :class="{ dragging: isDraggingImg }"
                @dragover.prevent="isDraggingImg = true"
                @dragleave.prevent="isDraggingImg = false"
                @drop.prevent="onImageDrop"
                @click="triggerFileInput"
              >
                <input
                  ref="fileInputRef"
                  type="file"
                  accept="image/*"
                  class="hidden-input"
                  @change="onImageSelected"
                />
                <template v-if="imgDataUri">
                  <img
                    :src="imgDataUri"
                    alt="Preview gambar"
                    class="preview-image clickable-preview"
                    @load="onUploadedImageLoad"
                  />
                  <span class="dropzone-hint">Klik untuk ganti gambar • atau klik tombol Fullscreen di atas</span>
                </template>
                <template v-else>
                  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" class="dropzone-icon">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <polyline points="21 15 16 10 5 21" />
                  </svg>
                  <p class="dropzone-title">Drop gambar di sini atau klik untuk memilih</p>
                  <span class="dropzone-hint">Mendukung PNG, JPG, WebP, GIF, SVG</span>
                </template>
              </div>
            </div>

            <div class="editor-pane">
              <div class="pane-header">
                <span>Output Base64 (Data URI)</span>
                <span class="pane-meta">{{ imgDataUri.length }} chars</span>
              </div>
              <textarea
                :value="imgDataUri"
                class="code-textarea"
                spellcheck="false"
                readonly
                placeholder="Data URI Base64 akan muncul di sini setelah memilih gambar..."
              ></textarea>
            </div>
          </div>

          <!-- Base64 -> Image -->
          <div v-else class="split-editor">
            <div class="editor-pane">
              <div class="pane-header">
                <span>Paste Base64 / Data URI</span>
                <button type="button" class="mini-link-btn" @click="clearB64Image">Clear</button>
              </div>
              <textarea
                v-model="b64ImageInput"
                class="code-textarea"
                spellcheck="false"
                placeholder="Paste string Base64 (dengan atau tanpa prefix data:image/png;base64,...) di sini..."
              ></textarea>
            </div>

            <div class="editor-pane">
              <div class="pane-header">
                <span>Preview Gambar</span>
                <div class="pane-actions">
                  <span v-if="decodedImageMime" class="pane-meta">{{ decodedImageMime }}</span>
                  <button
                    v-if="decodedImageSrc"
                    type="button"
                    class="mini-link-btn"
                    @click="openFullscreen('image', decodedImageSrc, `Decoded Image (${decodedImageMime})`)"
                  >
                    ⛶ Fullscreen
                  </button>
                </div>
              </div>
              <div class="image-preview-box">
                <template v-if="decodedImageSrc">
                  <img
                    :src="decodedImageSrc"
                    alt="Hasil decode Base64"
                    class="preview-image clickable-preview"
                    title="Klik untuk preview fullscreen"
                    @click="openFullscreen('image', decodedImageSrc, `Decoded Image (${decodedImageMime})`)"
                    @error="onDecodedImageError"
                    @load="onDecodedImageLoad"
                  />
                  <span class="dropzone-hint mt-2">Klik gambar untuk preview fullscreen</span>
                </template>
                <p v-else class="empty-preview-text">
                  Preview gambar hasil decode akan muncul otomatis di sini.
                </p>
                <p v-if="b64ImageError" class="tool-alert tool-alert-error mt-3">{{ b64ImageError }}</p>
              </div>
            </div>
          </div>

          <!-- Header Content-Type, Image Specs & EXIF Metadata Panel -->
          <div v-if="activeImageMeta" class="meta-inspector">
            <div class="meta-inspector-header">
              <div class="meta-title-group">
                <span class="meta-dot-indicator"></span>
                <h3 class="meta-inspector-title">Header Content-Type &amp; Metadata EXIF</h3>
              </div>
              <div class="toolbar-group">
                <button
                  type="button"
                  class="tool-btn"
                  @click="copyText(`Content-Type: ${activeImageMeta.mime}`, 'Header Content-Type disalin!')"
                >
                  Copy Content-Type
                </button>
                <button
                  v-if="activeExifEntries.length"
                  type="button"
                  class="tool-btn"
                  @click="copyText(JSON.stringify(activeExifData, null, 2), 'Metadata EXIF (JSON) disalin!')"
                >
                  Copy EXIF JSON
                </button>
              </div>
            </div>

            <!-- HTTP Header & Basic Specs Grid -->
            <div class="meta-grid">
              <div class="meta-card">
                <span class="meta-label">HTTP Header</span>
                <code class="meta-code">Content-Type: {{ activeImageMeta.mime }}</code>
                <span class="meta-sub">{{ activeImageMeta.prefixStatus }}</span>
              </div>
              <div class="meta-card">
                <span class="meta-label">Data URI Prefix</span>
                <code class="meta-code">data:{{ activeImageMeta.mime }};base64,</code>
                <span class="meta-sub">Ekstensi: .{{ activeImageMeta.ext }}</span>
              </div>
              <div class="meta-card">
                <span class="meta-label">Dimensi &amp; Rasio</span>
                <span class="meta-value">
                  {{ activeImageMeta.width && activeImageMeta.height ? `${activeImageMeta.width} × ${activeImageMeta.height} px` : '—' }}
                </span>
                <span class="meta-sub">{{ activeImageMeta.aspectRatio || 'Menunggu render' }}</span>
              </div>
              <div class="meta-card">
                <span class="meta-label">Ukuran Estimasi</span>
                <span class="meta-value">{{ activeImageMeta.sizeFormatted }}</span>
                <span class="meta-sub">{{ activeImageMeta.byteSize.toLocaleString('id-ID') }} bytes</span>
              </div>
            </div>

            <!-- EXIF Section -->
            <div class="exif-section">
              <div class="exif-header">
                <span class="exif-heading">
                  EXIF Metadata
                  <span v-if="activeExifEntries.length" class="exif-count-badge">{{ activeExifEntries.length }} tags</span>
                </span>
                <span v-if="isParsingExif" class="pane-meta">Membaca EXIF...</span>
              </div>

              <div v-if="activeExifHighlights.length" class="exif-highlights">
                <div v-for="item in activeExifHighlights" :key="item.label" class="exif-pill">
                  <span class="exif-pill-label">{{ item.label }}</span>
                  <span class="exif-pill-val">{{ item.value }}</span>
                </div>
                <a
                  v-if="activeGpsCoords"
                  :href="`https://www.google.com/maps?q=${activeGpsCoords.lat},${activeGpsCoords.lng}`"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="exif-pill exif-gps-link"
                >
                  <span class="exif-pill-label">GPS Koordinat ↗</span>
                  <span class="exif-pill-val">{{ activeGpsCoords.lat.toFixed(5) }}, {{ activeGpsCoords.lng.toFixed(5) }}</span>
                </a>
              </div>

              <details v-if="activeExifEntries.length" class="exif-details">
                <summary class="exif-summary">Lihat semua {{ activeExifEntries.length }} tag EXIF mentah</summary>
                <div class="exif-table-wrap">
                  <table class="exif-table">
                    <tbody>
                      <tr v-for="[key, val] in activeExifEntries" :key="key">
                        <td class="exif-key">{{ key }}</td>
                        <td class="exif-val">{{ formatExifValue(val) }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </details>

              <p v-else-if="!isParsingExif" class="exif-empty">
                Tidak ada metadata EXIF pada gambar ini (umum untuk PNG/SVG/WebP atau gambar yang sudah di-strip metadata-nya).
              </p>
            </div>
          </div>
        </section>

        <!-- ==================== 5. ENCODE / DECODE (HEX, BASE64, URL) ==================== -->
        <section v-if="activeTab === 'encode-decode'" class="tool-panel" aria-label="Encode Decode Hex Base64 URL">
          <div class="tool-toolbar">
            <div class="toolbar-group">
              <div class="segmented-control">
                <button
                  type="button"
                  class="seg-btn"
                  :class="{ active: codecType === 'base64' }"
                  @click="codecType = 'base64'"
                >
                  Base64
                </button>
                <button
                  type="button"
                  class="seg-btn"
                  :class="{ active: codecType === 'hex' }"
                  @click="codecType = 'hex'"
                >
                  Hex
                </button>
                <button
                  type="button"
                  class="seg-btn"
                  :class="{ active: codecType === 'url' }"
                  @click="codecType = 'url'"
                >
                  URL Escape
                </button>
              </div>

              <button type="button" class="tool-btn tool-btn-primary" @click="runEncode">
                Encode →
              </button>
              <button type="button" class="tool-btn tool-btn-primary" @click="runDecode">
                ← Decode
              </button>
              <button type="button" class="tool-btn" @click="swapCodec">
                ⇄ Swap
              </button>
            </div>

            <div class="toolbar-group">
              <label v-if="codecType === 'hex'" class="checkbox-label">
                <input v-model="hexSpaces" type="checkbox" />
                <span>Spasi antar byte</span>
              </label>
              <button type="button" class="tool-btn" @click="clearCodec">Clear</button>
              <button
                type="button"
                class="tool-btn tool-btn-emerald"
                :disabled="!codecOutput"
                @click="copyText(codecOutput, 'Hasil encode/decode disalin!')"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                <span>Copy Output</span>
              </button>
            </div>
          </div>

          <div v-if="codecError" class="tool-alert tool-alert-error">{{ codecError }}</div>

          <div class="split-editor">
            <div class="editor-pane">
              <div class="pane-header">
                <span>Input ({{ codecLabel }})</span>
                <span class="pane-meta">{{ codecInput.length }} chars</span>
              </div>
              <textarea
                v-model="codecInput"
                class="code-textarea"
                spellcheck="false"
                :placeholder="codecPlaceholder"
              ></textarea>
            </div>

            <div class="editor-pane">
              <div class="pane-header">
                <span>Output</span>
                <span class="pane-meta">{{ codecOutput.length }} chars</span>
              </div>
              <textarea
                v-model="codecOutput"
                class="code-textarea"
                spellcheck="false"
                readonly
                placeholder="Hasil encode atau decode akan muncul di sini..."
              ></textarea>
            </div>
          </div>
        </section>
      </div>
    </main>

    <FooterSection />
    <ToastNotification />

    <!-- Fullscreen Preview Overlay (HTML & Image) -->
    <Teleport to="body">
      <div
        v-if="fullscreenMode"
        class="fullscreen-overlay"
        role="dialog"
        aria-modal="true"
        :aria-label="fullscreenTitle"
        @click.self="closeFullscreen"
      >
        <div class="fullscreen-bar">
          <div class="fullscreen-title-wrap">
            <span class="tab-badge">{{ fullscreenMode === 'html' ? '</>' : 'IMG' }}</span>
            <span class="fullscreen-title">{{ fullscreenTitle }}</span>
          </div>
          <div class="toolbar-group">
            <button
              v-if="fullscreenMode === 'html'"
              type="button"
              class="tool-btn tool-btn-emerald"
              @click="copyText(htmlInput, 'Kode HTML disalin!')"
            >
              Copy HTML
            </button>
            <button
              v-if="fullscreenMode === 'image' && fullscreenImageSrc"
              type="button"
              class="tool-btn"
              @click="copyText(fullscreenImageSrc, 'Data URI gambar disalin!')"
            >
              Copy Data URI
            </button>
            <button
              type="button"
              class="tool-btn fullscreen-close-btn"
              @click="closeFullscreen"
            >
              ✕ Tutup (ESC)
            </button>
          </div>
        </div>

        <div class="fullscreen-body">
          <iframe
            v-if="fullscreenMode === 'html'"
            class="fullscreen-iframe"
            title="HTML Fullscreen Preview"
            sandbox="allow-scripts"
            :srcdoc="htmlInput"
          ></iframe>
          <div v-else class="fullscreen-image-stage">
            <img :src="fullscreenImageSrc" :alt="fullscreenTitle" class="fullscreen-img" />
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import * as yaml from 'js-yaml';
import { html as beautifyHtml } from 'js-beautify';
import exifr from 'exifr';
import AmbientBackground from '../components/AmbientBackground.vue';
import HeaderNav from '../components/HeaderNav.vue';
import FooterSection from '../components/FooterSection.vue';
import ToastNotification from '../components/ToastNotification.vue';
import { useThemeStore } from '../stores/theme';
import { useToastStore } from '../stores/toast';

const themeStore = useThemeStore();
const toastStore = useToastStore();

/* ---------------- Fullscreen Preview Modal ---------------- */
const fullscreenMode = ref(null); // 'html' | 'image' | null
const fullscreenImageSrc = ref('');
const fullscreenTitle = ref('');

const openFullscreen = (mode, src = '', title = '') => {
  fullscreenMode.value = mode;
  fullscreenImageSrc.value = src;
  fullscreenTitle.value = title || (mode === 'html' ? 'HTML Live Viewer — Fullscreen' : 'Image Preview — Fullscreen');
  document.body.style.overflow = 'hidden';
};

const closeFullscreen = () => {
  fullscreenMode.value = null;
  document.body.style.overflow = '';
};

const onGlobalKeydown = (e) => {
  if (e.key === 'Escape' && fullscreenMode.value) {
    closeFullscreen();
  }
};

onMounted(() => {
  themeStore.initTheme();
  window.addEventListener('keydown', onGlobalKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', onGlobalKeydown);
  document.body.style.overflow = '';
});

const tabs = [
  { id: 'json', badge: '{}', label: 'JSON Beautifier' },
  { id: 'yaml', badge: 'YML', label: 'YAML Formatter' },
  { id: 'html', badge: '</>', label: 'HTML Viewer' },
  { id: 'base64-image', badge: 'IMG', label: 'Base64 ↔ Image' },
  { id: 'encode-decode', badge: '0x', label: 'Hex / Base64 / URL' },
];

const activeTab = ref('json');

const copyText = async (text, successMsg = 'Berhasil disalin ke clipboard!') => {
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    toastStore.showToast(successMsg);
  } catch {
    toastStore.showToast('Gagal menyalin ke clipboard.');
  }
};

/* ---------------- 1. JSON Beautifier ---------------- */
const jsonInput = ref(
  JSON.stringify(
    {
      project: 'Bie77.dev Tools',
      version: '1.0.0',
      features: ['JSON Beautify', 'YAML Formatter', 'HTML Live Viewer', 'Base64 Image', 'Encode/Decode'],
      author: { name: 'Habibi', location: 'Serang, Indonesia' },
    },
    null,
    0
  )
);
const jsonOutput = ref('');
const jsonOutputLabel = ref('Output JSON');
const jsonIndent = ref(2);
const jsonError = ref('');

const formatJson = () => {
  jsonError.value = '';
  try {
    const parsed = JSON.parse(jsonInput.value);
    const space = jsonIndent.value === 'tab' ? '\t' : Number(jsonIndent.value);
    jsonOutput.value = JSON.stringify(parsed, null, space);
    jsonOutputLabel.value = 'Output JSON (Beautified)';
  } catch (err) {
    jsonError.value = `JSON tidak valid: ${err.message}`;
  }
};

const minifyJson = () => {
  jsonError.value = '';
  try {
    const parsed = JSON.parse(jsonInput.value);
    jsonOutput.value = JSON.stringify(parsed);
    jsonOutputLabel.value = 'Output JSON (Minified)';
  } catch (err) {
    jsonError.value = `JSON tidak valid: ${err.message}`;
  }
};

const convertJsonToYaml = () => {
  jsonError.value = '';
  try {
    const parsed = JSON.parse(jsonInput.value);
    jsonOutput.value = yaml.dump(parsed, { indent: 2, lineWidth: -1 });
    jsonOutputLabel.value = 'Output YAML';
  } catch (err) {
    jsonError.value = `Gagal konversi ke YAML: ${err.message}`;
  }
};

const loadJsonSample = () => {
  jsonInput.value = '{"service":"api-gateway","port":8080,"tls":true,"routes":["/tools","/news"],"limits":{"rpm":120}}';
  formatJson();
};

const clearJson = () => {
  jsonInput.value = '';
  jsonOutput.value = '';
  jsonError.value = '';
};

/* ---------------- 2. YAML Formatter ---------------- */
const yamlInput = ref(`service: bie77-portfolio
deploy:
  platform: github-pages
  cron: "0 */2 * * *"
sources:
  - The Hacker News
  - Ars Technica
  - TechCrunch`);
const yamlOutput = ref('');
const yamlOutputLabel = ref('Output YAML');
const yamlIndent = ref(2);
const yamlError = ref('');

const formatYaml = () => {
  yamlError.value = '';
  try {
    const parsed = yaml.load(yamlInput.value);
    yamlOutput.value = yaml.dump(parsed, { indent: Number(yamlIndent.value), lineWidth: -1, noRefs: true });
    yamlOutputLabel.value = 'Output YAML (Beautified)';
  } catch (err) {
    yamlError.value = `YAML tidak valid: ${err.message}`;
  }
};

const convertYamlToJson = () => {
  yamlError.value = '';
  try {
    const parsed = yaml.load(yamlInput.value);
    yamlOutput.value = JSON.stringify(parsed, null, 2);
    yamlOutputLabel.value = 'Output JSON';
  } catch (err) {
    yamlError.value = `Gagal konversi ke JSON: ${err.message}`;
  }
};

const loadYamlSample = () => {
  yamlInput.value = `name: Deploy Pages\non:\n  push:\n    branches: [main]\n  schedule:\n    - cron: "0 */2 * * *"\njobs:\n  build:\n    runs-on: ubuntu-latest`;
  formatYaml();
};

const clearYaml = () => {
  yamlInput.value = '';
  yamlOutput.value = '';
  yamlError.value = '';
};

/* ---------------- 3. HTML Beautifier & Viewer ---------------- */
const htmlInput = ref(`<!DOCTYPE html>
<html lang="id">
<head>
  <style>
    body { font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; padding: 24px; }
    .card { background: #1e293b; border: 1px solid #38bdf844; border-radius: 12px; padding: 20px; max-width: 420px; }
    .badge { display: inline-block; background: #0284c7; color: #fff; font-size: 12px; padding: 3px 10px; border-radius: 999px; }
    h2 { margin: 12px 0 8px; }
    p { color: #94a3b8; margin: 0; line-height: 1.5; }
  </style>
</head>
<body>
  <div class="card">
    <span class="badge">Live Preview</span>
    <h2>HTML Viewer &amp; Beautifier</h2>
    <p>Edit kode HTML di sebelah kiri untuk melihat perubahan secara langsung.</p>
  </div>
</body>
</html>`);
const htmlViewMode = ref('split');

const formatHtml = () => {
  htmlInput.value = beautifyHtml(htmlInput.value, {
    indent_size: 2,
    wrap_line_length: 100,
    preserve_newlines: true,
    max_preserve_newlines: 2,
  });
  toastStore.showToast('HTML berhasil di-beautify!');
};

const minifyHtml = () => {
  htmlInput.value = htmlInput.value
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/>\s+</g, '><')
    .replace(/\s{2,}/g, ' ')
    .trim();
  toastStore.showToast('HTML berhasil di-minify!');
};

const loadHtmlSample = () => {
  htmlInput.value = `<div style="font-family:sans-serif;padding:20px;background:#090d16;color:#f8fafc"><h1>Halo dari HTML Viewer</h1><p>Klik tombol <strong>Beautify HTML</strong> untuk merapikan kode ini.</p></div>`;
};

const clearHtml = () => {
  htmlInput.value = '';
};

/* ---------------- 4. Base64 <-> Image + Content-Type + EXIF ---------------- */
const imgMode = ref('img-to-b64');
const fileInputRef = ref(null);
const isDraggingImg = ref(false);
const imgDataUri = ref('');
const imgFileInfo = ref('');
const uploadedFileMeta = ref(null);
const uploadedExifData = ref(null);

const b64ImageInput = ref('');
const b64ImageError = ref('');
const b64MimeOverride = ref('auto');
const decodedDims = ref({ width: 0, height: 0 });
const decodedExifData = ref(null);
const isParsingExif = ref(false);

const MIME_EXT_MAP = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif',
  'image/webp': 'webp',
  'image/svg+xml': 'svg',
  'image/bmp': 'bmp',
  'image/avif': 'avif',
};

const formatBytes = (bytes) => {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const computeAspectRatio = (w, h) => {
  if (!w || !h) return '';
  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  const d = gcd(w, h);
  return `${w / d}:${h / d} (${(w / h).toFixed(2)})`;
};

const imgRawBase64 = computed(() => {
  if (!imgDataUri.value) return '';
  const idx = imgDataUri.value.indexOf(',');
  return idx >= 0 ? imgDataUri.value.slice(idx + 1) : imgDataUri.value;
});

const triggerFileInput = () => {
  fileInputRef.value?.click();
};

const parseExifFromInput = async (input) => {
  isParsingExif.value = true;
  try {
    const parsed = await exifr.parse(input, {
      tiff: true,
      exif: true,
      gps: true,
      ifd0: true,
    });
    return parsed && Object.keys(parsed).length ? parsed : null;
  } catch {
    return null;
  } finally {
    isParsingExif.value = false;
  }
};

const readImageFile = async (file) => {
  if (!file || !file.type.startsWith('image/')) {
    toastStore.showToast('Mohon pilih file gambar yang valid.');
    return;
  }
  const sizeKb = (file.size / 1024).toFixed(1);
  imgFileInfo.value = `${file.name} (${file.type}, ${sizeKb} KB)`;
  uploadedFileMeta.value = {
    mime: file.type || 'image/png',
    ext: MIME_EXT_MAP[file.type] || file.name.split('.').pop() || 'png',
    byteSize: file.size,
    sizeFormatted: formatBytes(file.size),
    prefixStatus: 'Dari file upload (Data URI generated)',
    width: 0,
    height: 0,
    aspectRatio: '',
  };
  const reader = new FileReader();
  reader.onload = () => {
    imgDataUri.value = String(reader.result || '');
  };
  reader.readAsDataURL(file);
  uploadedExifData.value = await parseExifFromInput(file);
};

const onUploadedImageLoad = (e) => {
  if (uploadedFileMeta.value && e.target) {
    const w = e.target.naturalWidth || 0;
    const h = e.target.naturalHeight || 0;
    uploadedFileMeta.value = {
      ...uploadedFileMeta.value,
      width: w,
      height: h,
      aspectRatio: computeAspectRatio(w, h),
    };
  }
};

const onImageSelected = (e) => {
  const file = e.target.files?.[0];
  if (file) readImageFile(file);
};

const onImageDrop = (e) => {
  isDraggingImg.value = false;
  const file = e.dataTransfer?.files?.[0];
  if (file) readImageFile(file);
};

const detectMimeFromBase64 = (raw) => {
  const clean = raw.trim();
  if (clean.startsWith('/9j/')) return 'image/jpeg';
  if (clean.startsWith('iVBORw0KGgo')) return 'image/png';
  if (clean.startsWith('R0lGOD')) return 'image/gif';
  if (clean.startsWith('UklGR')) return 'image/webp';
  if (clean.startsWith('Qk')) return 'image/bmp';
  if (clean.startsWith('AAAAIGZ0eXBhdmlm') || clean.startsWith('AAAAHGZ0eXBhdmlm')) return 'image/avif';
  if (clean.startsWith('PHN2Zy') || clean.startsWith('PD94bW')) return 'image/svg+xml';
  return 'image/png';
};

const parsedB64Parts = computed(() => {
  const val = b64ImageInput.value.trim();
  if (!val) return null;
  const match = val.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([\s\S]*)$/i);
  if (match) {
    return {
      hasPrefix: true,
      detectedMime: match[1].toLowerCase(),
      raw: match[2].replace(/\s+/g, ''),
    };
  }
  const clean = val.replace(/\s+/g, '');
  return {
    hasPrefix: false,
    detectedMime: detectMimeFromBase64(clean),
    raw: clean,
  };
});

const decodedImageMime = computed(() => {
  if (!parsedB64Parts.value) return '';
  if (b64MimeOverride.value !== 'auto') return b64MimeOverride.value;
  return parsedB64Parts.value.detectedMime;
});

const decodedImageSrc = computed(() => {
  if (!parsedB64Parts.value || !parsedB64Parts.value.raw) return '';
  return `data:${decodedImageMime.value};base64,${parsedB64Parts.value.raw}`;
});

const clearB64Image = () => {
  b64ImageInput.value = '';
  b64ImageError.value = '';
  decodedDims.value = { width: 0, height: 0 };
  decodedExifData.value = null;
};

const onDecodedImageError = () => {
  b64ImageError.value = 'String Base64 tidak valid atau Content-Type tidak sesuai dengan format gambar.';
  decodedDims.value = { width: 0, height: 0 };
};

const onDecodedImageLoad = (e) => {
  b64ImageError.value = '';
  decodedDims.value = {
    width: e.target?.naturalWidth || 0,
    height: e.target?.naturalHeight || 0,
  };
};

// Parse EXIF whenever Base64 input changes
watch(
  () => parsedB64Parts.value?.raw,
  async (raw) => {
    decodedExifData.value = null;
    if (!raw || raw.length < 32) return;
    try {
      const binary = atob(raw);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      decodedExifData.value = await parseExifFromInput(bytes);
    } catch {
      decodedExifData.value = null;
    }
  }
);

const activeImageMeta = computed(() => {
  if (imgMode.value === 'img-to-b64') {
    return uploadedFileMeta.value;
  }
  if (!parsedB64Parts.value || !parsedB64Parts.value.raw) return null;
  const raw = parsedB64Parts.value.raw;
  const padding = raw.endsWith('==') ? 2 : raw.endsWith('=') ? 1 : 0;
  const byteSize = Math.max(0, Math.floor((raw.length * 3) / 4) - padding);
  const mime = decodedImageMime.value;
  const w = decodedDims.value.width;
  const h = decodedDims.value.height;
  return {
    mime,
    ext: MIME_EXT_MAP[mime] || 'png',
    byteSize,
    sizeFormatted: formatBytes(byteSize),
    prefixStatus:
      b64MimeOverride.value !== 'auto'
        ? 'Override manual'
        : parsedB64Parts.value.hasPrefix
          ? 'Terdeteksi dari header Data URI'
          : 'Auto-detected dari magic bytes Base64',
    width: w,
    height: h,
    aspectRatio: computeAspectRatio(w, h),
  };
});

const activeExifData = computed(() =>
  imgMode.value === 'img-to-b64' ? uploadedExifData.value : decodedExifData.value
);

const activeExifEntries = computed(() => {
  const data = activeExifData.value;
  if (!data || typeof data !== 'object') return [];
  return Object.entries(data).filter(([, v]) => v !== undefined && v !== null && v !== '');
});

const activeGpsCoords = computed(() => {
  const d = activeExifData.value;
  if (d && typeof d.latitude === 'number' && typeof d.longitude === 'number') {
    return { lat: d.latitude, lng: d.longitude };
  }
  return null;
});

const activeExifHighlights = computed(() => {
  const d = activeExifData.value;
  if (!d) return [];
  const list = [];
  const camera = [d.Make, d.Model].filter(Boolean).join(' ').trim();
  if (camera) list.push({ label: 'Kamera', value: camera });
  if (d.LensModel) list.push({ label: 'Lensa', value: d.LensModel });
  if (d.DateTimeOriginal || d.CreateDate) {
    const dt = d.DateTimeOriginal || d.CreateDate;
    list.push({
      label: 'Waktu Foto',
      value: dt instanceof Date ? dt.toLocaleString('id-ID') : String(dt),
    });
  }
  if (d.ISO) list.push({ label: 'ISO', value: `ISO ${d.ISO}` });
  if (d.FNumber) list.push({ label: 'Aperture', value: `f/${d.FNumber}` });
  if (d.ExposureTime) {
    const exp = d.ExposureTime < 1 ? `1/${Math.round(1 / d.ExposureTime)}s` : `${d.ExposureTime}s`;
    list.push({ label: 'Shutter', value: exp });
  }
  if (d.FocalLength) list.push({ label: 'Focal Length', value: `${d.FocalLength}mm` });
  if (d.Software) list.push({ label: 'Software', value: String(d.Software) });
  if (d.Orientation) list.push({ label: 'Orientasi', value: String(d.Orientation) });
  return list;
});

const formatExifValue = (val) => {
  if (val instanceof Date) return val.toLocaleString('id-ID');
  if (val instanceof Uint8Array || ArrayBuffer.isView(val)) {
    return `[Binary ${val.byteLength} bytes]`;
  }
  if (Array.isArray(val)) return val.join(', ');
  if (typeof val === 'object') return JSON.stringify(val);
  return String(val);
};

const downloadDecodedImage = () => {
  if (!decodedImageSrc.value) return;
  const ext = MIME_EXT_MAP[decodedImageMime.value] || 'png';
  const a = document.createElement('a');
  a.href = decodedImageSrc.value;
  a.download = `decoded-image.${ext}`;
  a.click();
  toastStore.showToast(`Gambar diunduh sebagai decoded-image.${ext}`);
};

/* ---------------- 5. Encode / Decode (Base64, Hex, URL) ---------------- */
const codecType = ref('base64');
const codecInput = ref('Halo Bie77! https://bie77.dev/tools?q=hello world');
const codecOutput = ref('');
const codecError = ref('');
const hexSpaces = ref(false);

const codecLabel = computed(() => {
  if (codecType.value === 'base64') return 'Base64';
  if (codecType.value === 'hex') return 'Hexadecimal';
  return 'URL Escape / Unescape';
});

const codecPlaceholder = computed(() => {
  if (codecType.value === 'base64') return 'Masukkan teks atau string Base64...';
  if (codecType.value === 'hex') return 'Masukkan teks atau string Hex (contoh: 48616c6f)...';
  return 'Masukkan URL atau query string untuk escape / unescape...';
});

const encodeUtf8ToBase64 = (str) => {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary);
};

const decodeBase64ToUtf8 = (b64) => {
  const binary = atob(b64.replace(/\s+/g, ''));
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
};

const encodeUtf8ToHex = (str, withSpaces) => {
  const bytes = new TextEncoder().encode(str);
  const parts = Array.from(bytes, (b) => b.toString(16).padStart(2, '0'));
  return parts.join(withSpaces ? ' ' : '');
};

const decodeHexToUtf8 = (hexStr) => {
  const cleaned = hexStr.replace(/^0x/i, '').replace(/[\s:,-]+/g, '');
  if (cleaned.length % 2 !== 0 || !/^[0-9a-fA-F]*$/.test(cleaned)) {
    throw new Error('Format Hex tidak valid (harus berpasangan karakter 0-9 / a-f).');
  }
  const bytes = new Uint8Array(cleaned.length / 2);
  for (let i = 0; i < cleaned.length; i += 2) {
    bytes[i / 2] = parseInt(cleaned.slice(i, i + 2), 16);
  }
  return new TextDecoder().decode(bytes);
};

const runEncode = () => {
  codecError.value = '';
  try {
    if (codecType.value === 'base64') {
      codecOutput.value = encodeUtf8ToBase64(codecInput.value);
    } else if (codecType.value === 'hex') {
      codecOutput.value = encodeUtf8ToHex(codecInput.value, hexSpaces.value);
    } else {
      codecOutput.value = encodeURIComponent(codecInput.value);
    }
  } catch (err) {
    codecError.value = `Gagal encode: ${err.message}`;
  }
};

const runDecode = () => {
  codecError.value = '';
  try {
    if (codecType.value === 'base64') {
      codecOutput.value = decodeBase64ToUtf8(codecInput.value);
    } else if (codecType.value === 'hex') {
      codecOutput.value = decodeHexToUtf8(codecInput.value);
    } else {
      codecOutput.value = decodeURIComponent(codecInput.value);
    }
  } catch (err) {
    codecError.value = `Gagal decode: ${err.message}`;
  }
};

const swapCodec = () => {
  const temp = codecInput.value;
  codecInput.value = codecOutput.value;
  codecOutput.value = temp;
  codecError.value = '';
};

const clearCodec = () => {
  codecInput.value = '';
  codecOutput.value = '';
  codecError.value = '';
};

// Format initial JSON & YAML on load
formatJson();
formatYaml();
</script>

<style scoped>
.site-wrapper {
  background-color: var(--bg-base);
  background-image: var(--bg-gradient);
  background-attachment: fixed;
  color: var(--text-main);
  transition: background-color var(--transition-normal), color var(--transition-normal);
}

.tools-page {
  position: relative;
  z-index: 1;
  padding-top: calc(var(--header-height) + 3.5rem);
  padding-bottom: 5rem;
  min-height: calc(100vh - 160px);
}

.page-hero {
  text-align: center;
  max-width: 720px;
  margin: 0 auto 2.5rem;
}

.page-title {
  font-size: clamp(2rem, 4vw, 3rem);
  font-weight: 800;
  line-height: 1.15;
  margin-top: 0.75rem;
  margin-bottom: 0.75rem;
}

.page-subtitle {
  color: var(--text-muted);
  font-size: 1.05rem;
}

/* Tool Tabs */
.tool-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
  justify-content: center;
  margin-bottom: 1.75rem;
}

.tool-tab-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.65rem 1.1rem;
  border-radius: var(--radius-md);
  background: var(--bg-surface-card);
  border: 1px solid var(--border-subtle);
  color: var(--text-muted);
  font-weight: 600;
  font-size: 0.92rem;
  transition: all var(--transition-fast);
  backdrop-filter: blur(12px);
}

.tool-tab-btn:hover {
  border-color: var(--border-hover);
  color: var(--text-main);
  transform: translateY(-1px);
}

.tool-tab-btn.active {
  background: linear-gradient(135deg, rgba(14, 165, 233, 0.18), rgba(16, 185, 129, 0.12));
  border-color: var(--accent-cyan);
  color: var(--text-main);
  box-shadow: var(--shadow-glow);
}

.tab-badge {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.15rem 0.45rem;
  border-radius: 6px;
  background: var(--bg-surface-elevated);
  color: var(--accent-cyan);
}

/* Tool Panel */
.tool-panel {
  background: var(--bg-surface-card);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: 1.25rem;
  box-shadow: var(--shadow-elevated);
  backdrop-filter: blur(16px);
}

.tool-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding-bottom: 1rem;
  margin-bottom: 1rem;
  border-bottom: 1px solid var(--border-subtle);
}

.toolbar-group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}

.toolbar-label {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.85rem;
  color: var(--text-muted);
}

.tool-select {
  background: var(--bg-input);
  border: 1px solid var(--border-subtle);
  color: var(--text-main);
  border-radius: var(--radius-sm);
  padding: 0.4rem 0.65rem;
  font-size: 0.85rem;
}

.tool-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.48rem 0.9rem;
  border-radius: var(--radius-sm);
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
  color: var(--text-main);
  font-size: 0.86rem;
  font-weight: 600;
  transition: all var(--transition-fast);
}

.tool-btn:hover:not(:disabled) {
  border-color: var(--border-hover);
  color: var(--accent-cyan);
}

.tool-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.tool-btn-primary {
  background: linear-gradient(135deg, #0ea5e9, #0284c7);
  border-color: transparent;
  color: #ffffff;
}

.tool-btn-primary:hover:not(:disabled) {
  filter: brightness(1.08);
  color: #ffffff;
}

.tool-btn-emerald {
  background: rgba(16, 185, 129, 0.14);
  border-color: rgba(16, 185, 129, 0.4);
  color: var(--accent-emerald);
}

.tool-btn-emerald:hover:not(:disabled) {
  background: rgba(16, 185, 129, 0.24);
  color: var(--accent-emerald);
}

.segmented-control {
  display: inline-flex;
  background: var(--bg-input);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  padding: 3px;
  gap: 2px;
}

.seg-btn {
  padding: 0.36rem 0.75rem;
  border-radius: 6px;
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--text-muted);
  transition: all var(--transition-fast);
}

.seg-btn.active {
  background: var(--bg-surface-elevated);
  color: var(--accent-cyan);
}

.checkbox-label {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.85rem;
  color: var(--text-muted);
  cursor: pointer;
}

.tool-alert {
  padding: 0.75rem 1rem;
  border-radius: var(--radius-sm);
  font-size: 0.88rem;
  margin-bottom: 1rem;
}

.tool-alert-error {
  background: rgba(239, 68, 68, 0.12);
  border: 1px solid rgba(239, 68, 68, 0.35);
  color: #f87171;
}

/* Split Editor */
.split-editor {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.split-editor.single-pane {
  grid-template-columns: 1fr;
}

.editor-pane {
  display: flex;
  flex-direction: column;
  background: var(--bg-input);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  overflow: hidden;
}

.pane-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.65rem 0.9rem;
  background: var(--bg-surface-elevated);
  border-bottom: 1px solid var(--border-subtle);
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-muted);
}

.pane-meta {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--text-dim);
}

.code-textarea {
  width: 100%;
  min-height: 380px;
  padding: 1rem;
  font-family: var(--font-mono);
  font-size: 0.86rem;
  line-height: 1.6;
  color: var(--text-main);
  background: transparent;
  resize: vertical;
  outline: none;
}

.html-preview-frame {
  width: 100%;
  min-height: 380px;
  border: none;
  background: #ffffff;
}

/* Dropzone & Image Preview */
.dropzone {
  min-height: 380px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  padding: 1.5rem;
  cursor: pointer;
  border: 2px dashed var(--border-subtle);
  margin: 0.75rem;
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
  text-align: center;
}

.dropzone:hover,
.dropzone.dragging {
  border-color: var(--accent-cyan);
  background: rgba(56, 189, 248, 0.05);
}

.hidden-input {
  display: none;
}

.dropzone-icon {
  color: var(--accent-cyan);
}

.dropzone-title {
  font-weight: 600;
  color: var(--text-main);
}

.dropzone-hint {
  font-size: 0.82rem;
  color: var(--text-muted);
}

.image-preview-box {
  min-height: 380px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 1.25rem;
}

.preview-image {
  max-height: 300px;
  max-width: 100%;
  object-fit: contain;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-subtle);
}

.empty-preview-text {
  color: var(--text-dim);
  font-size: 0.9rem;
  text-align: center;
}

.mini-link-btn {
  font-size: 0.78rem;
  color: var(--accent-cyan);
  font-weight: 600;
}

.mini-link-btn:hover {
  text-decoration: underline;
}

.pane-actions {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
}

.clickable-preview {
  cursor: zoom-in;
  transition: transform var(--transition-fast), box-shadow var(--transition-fast);
}

.clickable-preview:hover {
  transform: scale(1.015);
  box-shadow: var(--shadow-glow);
}

/* Header Content-Type & EXIF Metadata Inspector */
.meta-inspector {
  margin-top: 1.25rem;
  background: var(--bg-input);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  padding: 1.15rem;
}

.meta-inspector-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding-bottom: 0.9rem;
  margin-bottom: 1rem;
  border-bottom: 1px solid var(--border-subtle);
}

.meta-title-group {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
}

.meta-dot-indicator {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--accent-cyan);
  box-shadow: 0 0 8px var(--accent-cyan);
}

.meta-inspector-title {
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--text-main);
}

.meta-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.meta-card {
  display: flex;
  flex-direction: column;
  gap: 0.28rem;
  padding: 0.8rem 0.9rem;
  border-radius: var(--radius-sm);
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
}

.meta-label {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--text-dim);
}

.meta-code {
  font-family: var(--font-mono);
  font-size: 0.8rem;
  color: var(--accent-cyan);
  word-break: break-all;
}

.meta-value {
  font-size: 0.92rem;
  font-weight: 700;
  color: var(--text-main);
}

.meta-sub {
  font-size: 0.74rem;
  color: var(--text-muted);
}

/* EXIF Section */
.exif-section {
  padding-top: 0.9rem;
  border-top: 1px solid var(--border-subtle);
}

.exif-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.75rem;
}

.exif-heading {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.86rem;
  font-weight: 700;
  color: var(--text-main);
}

.exif-count-badge {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  padding: 0.12rem 0.5rem;
  border-radius: var(--radius-full);
  background: rgba(56, 189, 248, 0.14);
  color: var(--accent-cyan);
}

.exif-highlights {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
  margin-bottom: 0.85rem;
}

.exif-pill {
  display: inline-flex;
  flex-direction: column;
  gap: 0.12rem;
  padding: 0.45rem 0.75rem;
  border-radius: var(--radius-sm);
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
}

.exif-pill-label {
  font-size: 0.68rem;
  color: var(--text-dim);
  text-transform: uppercase;
  font-weight: 600;
}

.exif-pill-val {
  font-family: var(--font-mono);
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-main);
}

.exif-gps-link {
  border-color: rgba(16, 185, 129, 0.45);
  background: rgba(16, 185, 129, 0.1);
}

.exif-gps-link .exif-pill-label,
.exif-gps-link .exif-pill-val {
  color: var(--accent-emerald);
}

.exif-details {
  margin-top: 0.5rem;
}

.exif-summary {
  cursor: pointer;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--accent-cyan);
  user-select: none;
  margin-bottom: 0.65rem;
}

.exif-table-wrap {
  max-height: 260px;
  overflow: auto;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
}

.exif-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.8rem;
}

.exif-table tr:nth-child(even) {
  background: rgba(255, 255, 255, 0.02);
}

.exif-table td {
  padding: 0.45rem 0.75rem;
  border-bottom: 1px solid var(--border-subtle);
  vertical-align: top;
}

.exif-key {
  font-family: var(--font-mono);
  font-weight: 600;
  color: var(--text-muted);
  width: 34%;
  white-space: nowrap;
}

.exif-val {
  font-family: var(--font-mono);
  color: var(--text-main);
  word-break: break-word;
}

.exif-empty {
  font-size: 0.83rem;
  color: var(--text-dim);
}

@media (max-width: 1024px) {
  .meta-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 900px) {
  .split-editor {
    grid-template-columns: 1fr;
  }
  .code-textarea,
  .html-preview-frame,
  .dropzone,
  .image-preview-box {
    min-height: 280px;
  }
}

@media (max-width: 600px) {
  .meta-grid {
    grid-template-columns: 1fr;
  }
}
</style>

<style>
/* Fullscreen Preview Modal (Teleported to body) */
.fullscreen-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: rgba(6, 10, 18, 0.94);
  backdrop-filter: blur(12px);
  display: flex;
  flex-direction: column;
}

.fullscreen-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.85rem 1.25rem;
  background: #0f172a;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  color: #f8fafc;
}

.fullscreen-title-wrap {
  display: inline-flex;
  align-items: center;
  gap: 0.65rem;
}

.fullscreen-title {
  font-weight: 700;
  font-size: 0.95rem;
  color: #f8fafc;
}

.fullscreen-bar .tab-badge {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.18rem 0.48rem;
  border-radius: 6px;
  background: #1e293b;
  color: #38bdf8;
}

.fullscreen-bar .toolbar-group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}

.fullscreen-bar .tool-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.45rem 0.9rem;
  border-radius: 8px;
  background: #1e293b;
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: #f8fafc;
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
}

.fullscreen-bar .tool-btn:hover {
  border-color: #38bdf8;
  color: #38bdf8;
}

.fullscreen-bar .tool-btn-emerald {
  background: rgba(16, 185, 129, 0.18);
  border-color: rgba(16, 185, 129, 0.45);
  color: #34d399;
}

.fullscreen-close-btn:hover {
  border-color: #f87171 !important;
  color: #f87171 !important;
}

.fullscreen-body {
  flex: 1;
  min-height: 0;
  display: flex;
}

.fullscreen-iframe {
  width: 100%;
  height: 100%;
  border: none;
  background: #ffffff;
}

.fullscreen-image-stage {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  overflow: auto;
  background-image:
    linear-gradient(45deg, rgba(255, 255, 255, 0.04) 25%, transparent 25%),
    linear-gradient(-45deg, rgba(255, 255, 255, 0.04) 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, rgba(255, 255, 255, 0.04) 75%),
    linear-gradient(-45deg, transparent 75%, rgba(255, 255, 255, 0.04) 75%);
  background-size: 24px 24px;
  background-position: 0 0, 0 12px, 12px -12px, -12px 0;
}

.fullscreen-img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 8px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.65);
}
</style>
