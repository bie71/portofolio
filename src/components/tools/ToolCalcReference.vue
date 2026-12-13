<template>
  <!-- 1. HTTP Status Codes (ID) -->
  <section v-if="activeTool === 'http-status'" class="tool-panel">
    <div class="tool-toolbar">
      <input v-model="httpQ" class="tool-input" style="flex:1;min-width:220px" placeholder="Cari kode atau deskripsi (contoh: 401, 429, 502, redirect, timeout)..." />
    </div>
    <div class="tool-table-wrap">
      <table class="tool-table">
        <thead><tr><th>Kode</th><th>Nama</th><th>Penjelasan (Indonesia)</th></tr></thead>
        <tbody>
          <tr v-for="s in filteredHttp" :key="s.code">
            <td class="mono"><strong :style="{ color: httpColor(s.code) }">{{ s.code }}</strong></td>
            <td><strong>{{ s.name }}</strong></td>
            <td>{{ s.desc }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>

  <!-- 2. Git Cheatsheet -->
  <section v-else-if="activeTool === 'git-cheat'" class="tool-panel">
    <div class="tool-toolbar">
      <input v-model="gitQ" class="tool-input" style="flex:1" placeholder="Cari perintah Git (rebase, stash, reset, tag, log)..." />
    </div>
    <div class="tool-table-wrap">
      <table class="tool-table">
        <thead><tr><th>Perintah</th><th>Fungsi</th><th>Aksi</th></tr></thead>
        <tbody>
          <tr v-for="g in filteredGit" :key="g.cmd">
            <td class="mono" style="color:var(--accent-cyan)">{{ g.cmd }}</td>
            <td>{{ g.desc }}</td>
            <td><button type="button" class="mini-link-btn" @click="copyText(g.cmd, 'Perintah Git disalin!')">Copy</button></td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>

  <!-- 3. Docker Cheatsheet -->
  <section v-else-if="activeTool === 'docker-cheat'" class="tool-panel">
    <div class="tool-toolbar">
      <input v-model="dockerQ" class="tool-input" style="flex:1" placeholder="Cari perintah Docker / Compose (build, logs, exec, prune)..." />
    </div>
    <div class="tool-table-wrap">
      <table class="tool-table">
        <thead><tr><th>Perintah</th><th>Fungsi</th><th>Aksi</th></tr></thead>
        <tbody>
          <tr v-for="d in filteredDocker" :key="d.cmd">
            <td class="mono" style="color:var(--accent-cyan)">{{ d.cmd }}</td>
            <td>{{ d.desc }}</td>
            <td><button type="button" class="mini-link-btn" @click="copyText(d.cmd, 'Perintah Docker disalin!')">Copy</button></td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>

  <!-- 4. Regex Cheatsheet -->
  <section v-else-if="activeTool === 'regex-cheat'" class="tool-panel">
    <div class="tool-table-wrap">
      <table class="tool-table">
        <thead><tr><th>Token / Pola</th><th>Arti</th><th>Aksi</th></tr></thead>
        <tbody>
          <tr v-for="r in REGEX_CHEAT" :key="r.tok">
            <td class="mono" style="color:var(--accent-amber)"><strong>{{ r.tok }}</strong></td>
            <td>{{ r.desc }}</td>
            <td><button type="button" class="mini-link-btn" @click="copyText(r.tok)">Copy</button></td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>

  <!-- 5. Keyboard Shortcuts -->
  <section v-else-if="activeTool === 'shortcut-ref'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="segmented-control">
        <button type="button" class="seg-btn" :class="{ active: osKey === 'win' }" @click="osKey = 'win'">Windows / Linux</button>
        <button type="button" class="seg-btn" :class="{ active: osKey === 'mac' }" @click="osKey = 'mac'">macOS</button>
      </div>
    </div>
    <div class="tool-table-wrap">
      <table class="tool-table">
        <thead><tr><th>Aplikasi</th><th>Shortcut</th><th>Aksi</th></tr></thead>
        <tbody>
          <tr v-for="(s, i) in SHORTCUTS" :key="i">
            <td><strong>{{ s.app }}</strong></td>
            <td class="mono" style="color:var(--accent-cyan)">{{ osKey === 'mac' ? s.mac : s.win }}</td>
            <td>{{ s.desc }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>

  <!-- 6. Chmod Calculator -->
  <section v-else-if="activeTool === 'chmod-calc'" class="tool-panel">
    <div class="info-grid" style="margin-bottom:1rem">
      <div class="info-card">
        <span class="info-label">Oktal</span>
        <code class="info-value" style="font-size:1.6rem;color:var(--accent-cyan)">{{ chmodOctal }}</code>
        <button type="button" class="mini-link-btn" style="align-self:start" @click="copyText(`chmod ${chmodOctal} file`, 'Perintah chmod disalin!')">Copy chmod {{ chmodOctal }}</button>
      </div>
      <div class="info-card">
        <span class="info-label">Simbolik</span>
        <code class="info-value" style="font-size:1.4rem">{{ chmodSym }}</code>
      </div>
    </div>
    <div class="tool-table-wrap">
      <table class="tool-table">
        <thead><tr><th>Role</th><th>Read (4)</th><th>Write (2)</th><th>Execute (1)</th></tr></thead>
        <tbody>
          <tr v-for="role in ['owner', 'group', 'public']" :key="role">
            <td style="text-transform:capitalize"><strong>{{ role }}</strong></td>
            <td><input v-model="chmod[role].r" type="checkbox" /></td>
            <td><input v-model="chmod[role].w" type="checkbox" /></td>
            <td><input v-model="chmod[role].x" type="checkbox" /></td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>

  <!-- 7. WCAG Color Contrast Checker -->
  <section v-else-if="activeTool === 'wcag-contrast'" class="tool-panel">
    <div class="tool-toolbar">
      <label class="toolbar-label">Teks: <input v-model="wcagFg" type="color" /><input v-model="wcagFg" class="tool-input mono" style="width:100px" /></label>
      <label class="toolbar-label">Background: <input v-model="wcagBg" type="color" /><input v-model="wcagBg" class="tool-input mono" style="width:100px" /></label>
      <button type="button" class="tool-btn" @click="[wcagFg, wcagBg] = [wcagBg, wcagFg]">⇄ Swap</button>
    </div>
    <div :style="{ background: wcagBg, color: wcagFg, padding: '1.5rem', borderRadius: '12px', marginBottom: '1rem', border: '1px solid var(--border-subtle)' }">
      <h3 style="margin:0 0 0.4rem;font-size:1.35rem;font-weight:800">Contoh Heading Besar (Large Text)</h3>
      <p style="margin:0;font-size:0.95rem">Ini adalah contoh teks paragraf normal untuk menguji keterbacaan kontras WCAG AA dan AAA.</p>
    </div>
    <div class="info-grid">
      <div class="info-card"><span class="info-label">Contrast Ratio</span><span class="info-value" style="font-size:1.5rem">{{ wcagRatio.toFixed(2) }} : 1</span></div>
      <div class="info-card"><span class="info-label">WCAG AA Normal (≥ 4.5)</span><span class="info-value" :style="{ color: wcagRatio >= 4.5 ? '#10b981' : '#f87171' }">{{ wcagRatio >= 4.5 ? 'PASS' : 'FAIL' }}</span></div>
      <div class="info-card"><span class="info-label">WCAG AA Large (≥ 3.0)</span><span class="info-value" :style="{ color: wcagRatio >= 3 ? '#10b981' : '#f87171' }">{{ wcagRatio >= 3 ? 'PASS' : 'FAIL' }}</span></div>
      <div class="info-card"><span class="info-label">WCAG AAA Normal (≥ 7.0)</span><span class="info-value" :style="{ color: wcagRatio >= 7 ? '#10b981' : '#f87171' }">{{ wcagRatio >= 7 ? 'PASS' : 'FAIL' }}</span></div>
    </div>
  </section>

  <!-- 8. HEX <-> RGB <-> HSL -->
  <section v-else-if="activeTool === 'color-conv'" class="tool-panel">
    <div class="tool-toolbar">
      <input v-model="clrHex" type="color" style="width:52px;height:40px;cursor:pointer" />
      <input v-model="clrHex" class="tool-input mono" style="width:130px" placeholder="#38bdf8" />
    </div>
    <div :style="{ background: clrHex, height: '84px', borderRadius: '12px', marginBottom: '1rem', border: '1px solid var(--border-subtle)' }"></div>
    <div class="info-grid">
      <div class="info-card"><div style="display:flex;justify-content:space-between"><span class="info-label">HEX</span><button type="button" class="mini-link-btn" @click="copyText(clrFormats.hex)">Copy</button></div><code class="info-value">{{ clrFormats.hex }}</code></div>
      <div class="info-card"><div style="display:flex;justify-content:space-between"><span class="info-label">RGB</span><button type="button" class="mini-link-btn" @click="copyText(clrFormats.rgb)">Copy</button></div><code class="info-value">{{ clrFormats.rgb }}</code></div>
      <div class="info-card"><div style="display:flex;justify-content:space-between"><span class="info-label">HSL</span><button type="button" class="mini-link-btn" @click="copyText(clrFormats.hsl)">Copy</button></div><code class="info-value">{{ clrFormats.hsl }}</code></div>
    </div>
  </section>

  <!-- 9. CSS Gradient Generator -->
  <section v-else-if="activeTool === 'css-gradient'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <select v-model="grd.type" class="tool-select"><option value="linear">Linear</option><option value="radial">Radial</option></select>
        <label v-if="grd.type === 'linear'" class="toolbar-label">Sudut: {{ grd.angle }}°<input v-model.number="grd.angle" type="range" min="0" max="360" /></label>
        <input v-model="grd.c1" type="color" />
        <input v-model="grd.c2" type="color" />
        <input v-model="grd.c3" type="color" />
      </div>
      <button type="button" class="tool-btn tool-btn-emerald" @click="copyText(grdCss, 'CSS Gradient disalin!')">Copy CSS</button>
    </div>
    <div :style="{ background: grdVal, height: '180px', borderRadius: '14px', marginBottom: '1rem', border: '1px solid var(--border-subtle)' }"></div>
    <div class="info-card"><code class="info-value">{{ grdCss }}</code></div>
  </section>

  <!-- 10. CSS Box-Shadow Generator -->
  <section v-else-if="activeTool === 'css-shadow'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <label class="toolbar-label">X: {{ shd.x }}<input v-model.number="shd.x" type="range" min="-50" max="50" /></label>
        <label class="toolbar-label">Y: {{ shd.y }}<input v-model.number="shd.y" type="range" min="-50" max="50" /></label>
        <label class="toolbar-label">Blur: {{ shd.blur }}<input v-model.number="shd.blur" type="range" min="0" max="100" /></label>
        <label class="toolbar-label">Spread: {{ shd.spread }}<input v-model.number="shd.spread" type="range" min="-30" max="40" /></label>
        <label class="toolbar-label">Opacity: {{ shd.alpha }}<input v-model.number="shd.alpha" type="range" min="0" max="1" step="0.05" /></label>
        <input v-model="shd.color" type="color" />
      </div>
      <button type="button" class="tool-btn tool-btn-emerald" @click="copyText(shdCss, 'Box-Shadow CSS disalin!')">Copy CSS</button>
    </div>
    <div class="preview-stage-box">
      <div class="shadow-demo-box" :style="{ boxShadow: shdVal }">Preview Box</div>
    </div>
    <div class="info-card" style="margin-top:1rem"><code class="info-value">{{ shdCss }}</code></div>
  </section>

  <!-- 11. CSS Border-Radius Generator -->
  <section v-else-if="activeTool === 'css-radius'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <label class="toolbar-label">TL: {{ rad.tl }}<input v-model.number="rad.tl" type="range" min="0" max="120" /></label>
        <label class="toolbar-label">TR: {{ rad.tr }}<input v-model.number="rad.tr" type="range" min="0" max="120" /></label>
        <label class="toolbar-label">BR: {{ rad.br }}<input v-model.number="rad.br" type="range" min="0" max="120" /></label>
        <label class="toolbar-label">BL: {{ rad.bl }}<input v-model.number="rad.bl" type="range" min="0" max="120" /></label>
      </div>
      <button type="button" class="tool-btn tool-btn-emerald" @click="copyText(radCss, 'Border-Radius CSS disalin!')">Copy CSS</button>
    </div>
    <div class="preview-stage-box">
      <div class="shadow-demo-box" :style="{ borderRadius: radVal }">Radius</div>
    </div>
    <div class="info-card" style="margin-top:1rem"><code class="info-value">{{ radCss }}</code></div>
  </section>

  <!-- 12. Flexbox / Grid Playground -->
  <section v-else-if="activeTool === 'flex-grid'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <select v-model="fg.display" class="tool-select"><option value="flex">Flexbox</option><option value="grid">CSS Grid</option></select>
        <select v-if="fg.display === 'flex'" v-model="fg.direction" class="tool-select"><option>row</option><option>column</option><option>row-reverse</option></select>
        <select v-if="fg.display === 'flex'" v-model="fg.justify" class="tool-select"><option>flex-start</option><option>center</option><option>space-between</option><option>space-around</option><option>flex-end</option></select>
        <select v-if="fg.display === 'flex'" v-model="fg.align" class="tool-select"><option>stretch</option><option>center</option><option>flex-start</option><option>flex-end</option></select>
        <label v-if="fg.display === 'grid'" class="toolbar-label">Cols: <input v-model.number="fg.cols" type="number" min="1" max="6" class="tool-input" style="width:65px" /></label>
        <label class="toolbar-label">Gap: {{ fg.gap }}px<input v-model.number="fg.gap" type="range" min="0" max="40" /></label>
      </div>
      <button type="button" class="tool-btn tool-btn-emerald" @click="copyText(fgCss, 'CSS Layout disalin!')">Copy CSS</button>
    </div>
    <div class="fg-stage" :style="fgStyleObj">
      <div v-for="n in 6" :key="n" class="fg-item">Item {{ n }}</div>
    </div>
    <div class="info-card" style="margin-top:1rem"><pre class="mono" style="margin:0;white-space:pre-wrap">{{ fgCss }}</pre></div>
  </section>
</template>

<script setup>
import { ref, reactive, computed } from 'vue';
import { useToolCopy } from './useToolCopy';

defineProps({ activeTool: { type: String, required: true } });
const { copyText } = useToolCopy();

/* ---- 1. HTTP Status ---- */
const httpQ = ref('');
const HTTP_CODES = [
  { code: 200, name: 'OK', desc: 'Permintaan berhasil diproses.' },
  { code: 201, name: 'Created', desc: 'Resource baru berhasil dibuat.' },
  { code: 204, name: 'No Content', desc: 'Berhasil, tanpa isi response body.' },
  { code: 301, name: 'Moved Permanently', desc: 'URL dipindahkan secara permanen (SEO redirect).' },
  { code: 302, name: 'Found', desc: 'Redirect sementara ke URL lain.' },
  { code: 304, name: 'Not Modified', desc: 'Konten tidak berubah, browser bisa pakai cache.' },
  { code: 400, name: 'Bad Request', desc: 'Format request/payload dari klien tidak valid.' },
  { code: 401, name: 'Unauthorized', desc: 'Butuh autentikasi (token/login belum valid).' },
  { code: 403, name: 'Forbidden', desc: 'Sudah terautentikasi tapi tidak punya izin akses.' },
  { code: 404, name: 'Not Found', desc: 'Resource atau endpoint tidak ditemukan.' },
  { code: 405, name: 'Method Not Allowed', desc: 'HTTP method (GET/POST/dll) tidak diizinkan.' },
  { code: 409, name: 'Conflict', desc: 'Konflik state resource (misal data duplikat).' },
  { code: 422, name: 'Unprocessable Entity', desc: 'Format valid tapi gagal validasi bisnis/schema.' },
  { code: 429, name: 'Too Many Requests', desc: 'Terkena rate limit; terlalu banyak request.' },
  { code: 500, name: 'Internal Server Error', desc: 'Terjadi error tak terduga di sisi server.' },
  { code: 502, name: 'Bad Gateway', desc: 'Proxy/gateway menerima respon tidak valid dari upstream.' },
  { code: 503, name: 'Service Unavailable', desc: 'Server sedang overload atau maintenance.' },
  { code: 504, name: 'Gateway Timeout', desc: 'Upstream server terlalu lama merespons.' },
];
const filteredHttp = computed(() => {
  const q = httpQ.value.trim().toLowerCase();
  return q ? HTTP_CODES.filter((s) => `${s.code} ${s.name} ${s.desc}`.toLowerCase().includes(q)) : HTTP_CODES;
});
const httpColor = (c) => (c < 300 ? '#10b981' : c < 400 ? '#38bdf8' : c < 500 ? '#f59e0b' : '#f87171');

/* ---- 2. Git ---- */
const gitQ = ref('');
const GIT_CMDS = [
  { cmd: 'git status -sb', desc: 'Cek status branch dan file secara ringkas' },
  { cmd: 'git log --oneline --graph --all -n 15', desc: 'Lihat graf riwayat 15 commit terakhir' },
  { cmd: 'git switch -c feat/nama-fitur', desc: 'Buat dan pindah ke branch baru' },
  { cmd: 'git stash push -u -m "wip"', desc: 'Simpan perubahan sementara (termasuk untracked)' },
  { cmd: 'git stash pop', desc: 'Kembalikan stash terakhir' },
  { cmd: 'git reset --soft HEAD~1', desc: 'Batalkan commit terakhir tapi simpan perubahan di staging' },
  { cmd: 'git rebase -i HEAD~3', desc: 'Interactive rebase (squash/edit 3 commit terakhir)' },
  { cmd: 'git cherry-pick <commit-hash>', desc: 'Ambil satu commit spesifik ke branch saat ini' },
  { cmd: 'git push --force-with-lease', desc: 'Force push aman tanpa menimpa commit orang lain' },
];
const filteredGit = computed(() => {
  const q = gitQ.value.trim().toLowerCase();
  return q ? GIT_CMDS.filter((g) => `${g.cmd} ${g.desc}`.toLowerCase().includes(q)) : GIT_CMDS;
});

/* ---- 3. Docker ---- */
const dockerQ = ref('');
const DOCKER_CMDS = [
  { cmd: 'docker ps -a', desc: 'Daftar semua container (berjalan & berhenti)' },
  { cmd: 'docker logs -f --tail 100 <container>', desc: 'Ikuti log real-time 100 baris terakhir' },
  { cmd: 'docker exec -it <container> sh', desc: 'Masuk shell interaktif ke dalam container' },
  { cmd: 'docker compose up -d --build', desc: 'Build ulang image dan jalankan service di background' },
  { cmd: 'docker compose down -v', desc: 'Hentikan stack dan hapus volume terkait' },
  { cmd: 'docker system prune -af', desc: 'Bersihkan container, image, dan cache yang tidak dipakai' },
  { cmd: 'docker stats --no-stream', desc: 'Pantau penggunaan CPU & RAM container' },
];
const filteredDocker = computed(() => {
  const q = dockerQ.value.trim().toLowerCase();
  return q ? DOCKER_CMDS.filter((d) => `${d.cmd} ${d.desc}`.toLowerCase().includes(q)) : DOCKER_CMDS;
});

/* ---- 4. Regex ---- */
const REGEX_CHEAT = [
  { tok: '\\d / \\D', desc: 'Digit (0–9) / Non-digit' },
  { tok: '\\w / \\W', desc: 'Karakter kata (a-z, A-Z, 0-9, _) / Non-kata' },
  { tok: '\\s / \\S', desc: 'Whitespace (spasi, tab, newline) / Non-whitespace' },
  { tok: '^ dan $', desc: 'Awal baris/string dan Akhir baris/string' },
  { tok: '* / + / ?', desc: '0+ kali / 1+ kali / 0 atau 1 kali (opsional)' },
  { tok: '{n,m}', desc: 'Pengulangan minimal n hingga maksimal m kali' },
  { tok: '(...) / (?:...)', desc: 'Capturing group / Non-capturing group' },
  { tok: '(?=...) / (?!...)', desc: 'Positive lookahead / Negative lookahead' },
  { tok: '^[\\w.-]+@[\\w.-]+\\.[a-z]{2,}$', desc: 'Pola umum validasi email sederhana' },
];

/* ---- 5. Shortcuts ---- */
const osKey = ref('win');
const SHORTCUTS = [
  { app: 'VS Code', win: 'Ctrl + P', mac: '⌘ + P', desc: 'Quick Open File' },
  { app: 'VS Code', win: 'Ctrl + Shift + P', mac: '⌘ + ⇧ + P', desc: 'Command Palette' },
  { app: 'VS Code', win: 'Ctrl + D', mac: '⌘ + D', desc: 'Select next occurrence' },
  { app: 'VS Code', win: 'Alt + ↑ / ↓', mac: '⌥ + ↑ / ↓', desc: 'Pindah baris ke atas/bawah' },
  { app: 'DevTools', win: 'Ctrl + Shift + I', mac: '⌘ + ⌥ + I', desc: 'Buka DevTools' },
  { app: 'DevTools', win: 'Ctrl + Shift + R', mac: '⌘ + ⇧ + R', desc: 'Hard Reload (bypass cache)' },
  { app: 'Terminal', win: 'Ctrl + R', mac: 'Ctrl + R', desc: 'Reverse search riwayat perintah' },
  { app: 'Terminal', win: 'Ctrl + L', mac: '⌘ + K', desc: 'Bersihkan layar terminal' },
];

/* ---- 6. Chmod ---- */
const chmod = reactive({
  owner: { r: true, w: true, x: true },
  group: { r: true, w: false, x: true },
  public: { r: true, w: false, x: true },
});
const roleNum = (o) => (o.r ? 4 : 0) + (o.w ? 2 : 0) + (o.x ? 1 : 0);
const roleSym = (o) => `${o.r ? 'r' : '-'}${o.w ? 'w' : '-'}${o.x ? 'x' : '-'}`;
const chmodOctal = computed(() => `${roleNum(chmod.owner)}${roleNum(chmod.group)}${roleNum(chmod.public)}`);
const chmodSym = computed(() => `${roleSym(chmod.owner)}${roleSym(chmod.group)}${roleSym(chmod.public)}`);

/* ---- 7. WCAG Contrast ---- */
const wcagFg = ref('#f8fafc');
const wcagBg = ref('#0f172a');
const hexToRgbArr = (hex) => {
  const c = hex.replace('#', '');
  const full = c.length === 3 ? c.split('').map((x) => x + x).join('') : c.padEnd(6, '0');
  return [parseInt(full.slice(0, 2), 16) || 0, parseInt(full.slice(2, 4), 16) || 0, parseInt(full.slice(4, 6), 16) || 0];
};
const relLum = (hex) => {
  const [r, g, b] = hexToRgbArr(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const wcagRatio = computed(() => {
  const l1 = relLum(wcagFg.value), l2 = relLum(wcagBg.value);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
});

/* ---- 8. Color Converter ---- */
const clrHex = ref('#38bdf8');
const clrFormats = computed(() => {
  const [r, g, b] = hexToRgbArr(clrHex.value);
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn), d = max - min;
  let h = 0;
  if (d) {
    if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
    else if (max === gn) h = ((bn - rn) / d + 2) * 60;
    else h = ((rn - gn) / d + 4) * 60;
  }
  const l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  return {
    hex: clrHex.value.toUpperCase(),
    rgb: `rgb(${r}, ${g}, ${b})`,
    hsl: `hsl(${Math.round(h)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`,
  };
});

/* ---- 9. Gradient ---- */
const grd = reactive({ type: 'linear', angle: 135, c1: '#0ea5e9', c2: '#8b5cf6', c3: '#10b981' });
const grdVal = computed(() => (grd.type === 'linear' ? `linear-gradient(${grd.angle}deg, ${grd.c1}, ${grd.c2}, ${grd.c3})` : `radial-gradient(circle, ${grd.c1}, ${grd.c2}, ${grd.c3})`));
const grdCss = computed(() => `background: ${grdVal.value};`);

/* ---- 10. Box-Shadow ---- */
const shd = reactive({ x: 0, y: 14, blur: 36, spread: -4, alpha: 0.45, color: '#0ea5e9' });
const shdVal = computed(() => {
  const [r, g, b] = hexToRgbArr(shd.color);
  return `${shd.x}px ${shd.y}px ${shd.blur}px ${shd.spread}px rgba(${r}, ${g}, ${b}, ${shd.alpha})`;
});
const shdCss = computed(() => `box-shadow: ${shdVal.value};`);

/* ---- 11. Border-Radius ---- */
const rad = reactive({ tl: 24, tr: 24, br: 24, bl: 24 });
const radVal = computed(() => `${rad.tl}px ${rad.tr}px ${rad.br}px ${rad.bl}px`);
const radCss = computed(() => `border-radius: ${radVal.value};`);

/* ---- 12. Flexbox / Grid ---- */
const fg = reactive({ display: 'flex', direction: 'row', justify: 'space-between', align: 'center', cols: 3, gap: 12 });
const fgStyleObj = computed(() =>
  fg.display === 'flex'
    ? { display: 'flex', flexDirection: fg.direction, justifyContent: fg.justify, alignItems: fg.align, gap: `${fg.gap}px`, flexWrap: 'wrap' }
    : { display: 'grid', gridTemplateColumns: `repeat(${fg.cols}, minmax(0, 1fr))`, gap: `${fg.gap}px` }
);
const fgCss = computed(() =>
  fg.display === 'flex'
    ? `.container {\n  display: flex;\n  flex-direction: ${fg.direction};\n  justify-content: ${fg.justify};\n  align-items: ${fg.align};\n  gap: ${fg.gap}px;\n}`
    : `.container {\n  display: grid;\n  grid-template-columns: repeat(${fg.cols}, minmax(0, 1fr));\n  gap: ${fg.gap}px;\n}`
);
</script>

<style scoped>
.preview-stage-box {
  min-height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-input);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  padding: 2rem;
}
.shadow-demo-box {
  width: 180px;
  height: 110px;
  background: linear-gradient(135deg, #0ea5e9, #6366f1);
  color: #fff;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 14px;
}
.fg-stage {
  min-height: 200px;
  padding: 1.25rem;
  background: var(--bg-input);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
}
.fg-item {
  padding: 0.9rem 1.25rem;
  border-radius: 10px;
  background: linear-gradient(135deg, rgba(14, 165, 233, 0.22), rgba(139, 92, 246, 0.22));
  border: 1px solid var(--accent-cyan);
  font-weight: 700;
  text-align: center;
}
</style>
