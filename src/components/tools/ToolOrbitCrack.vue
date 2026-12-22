<template>
  <section class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <span class="pane-meta">MD5 brute-force lokal dengan progress &amp; tombol stop (tanpa upload ke server)</span>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn" @click="resetAll">Reset</button>
      </div>
    </div>

    <div class="tool-alert tool-alert-warn orb-note">
      <strong>Referensi <code>desc_orbitreference</code>:</strong>
      <strong>Mode 1</strong> mencoba <code>prefix + suffix</code> dengan suffix N digit (0000…9999), lalu
      <code>md5(candidate)</code> dibandingkan dengan target hash. <strong>Mode 2</strong> mencoba
      <code>ID|prefix+suffix</code> untuk rentang ID tertentu. Semakin besar jumlah digit / rentang ID,
      semakin lama proses (misal 8 digit = 100.000.000 percobaan). Proses berjalan di browser dan bisa
      dihentikan kapan saja.
    </div>

    <div class="info-grid orb-grid">
      <div class="info-card">
        <span class="info-label">Mode</span>
        <select v-model="mode" class="tool-select" style="width: 100%" :disabled="running">
          <option value="1">1 — MSISDN saja (prefix + suffix)</option>
          <option value="2">2 — ID | MSISDN</option>
        </select>
      </div>
      <div class="info-card">
        <span class="info-label">Target Hash MD5 (32 hex)</span>
        <input v-model="targetHash" class="tool-input mono" style="width: 100%" spellcheck="false" :disabled="running" placeholder="md5 hex..." />
      </div>
      <div class="info-card">
        <span class="info-label">Prefix Nomor HP</span>
        <input v-model="prefix" class="tool-input mono" style="width: 100%" spellcheck="false" :disabled="running" placeholder="628 / 62812 / 628123" />
      </div>
      <div class="info-card">
        <span class="info-label">Jumlah Digit Suffix</span>
        <input v-model.number="suffixDigits" type="number" min="1" max="12" class="tool-input mono" style="width: 100%" :disabled="running" />
      </div>
      <template v-if="mode === '2'">
        <div class="info-card">
          <span class="info-label">Start ID</span>
          <input v-model.number="startId" type="number" min="0" class="tool-input mono" style="width: 100%" :disabled="running" />
        </div>
        <div class="info-card">
          <span class="info-label">End ID</span>
          <input v-model.number="endId" type="number" min="0" class="tool-input mono" style="width: 100%" :disabled="running" />
        </div>
      </template>
    </div>

    <div class="info-grid orb-stats">
      <div class="info-card">
        <span class="info-label">Total Iterasi</span>
        <span class="info-value">{{ formatNum(estimate.total) }}</span>
      </div>
      <div class="info-card">
        <span class="info-label">Kecepatan</span>
        <span class="info-value">{{ formatNum(stat.speed) }} hash/detik</span>
      </div>
      <div class="info-card">
        <span class="info-label">Sudah Diproses</span>
        <span class="info-value">{{ formatNum(stat.processed) }}</span>
      </div>
      <div class="info-card">
        <span class="info-label">Waktu Berjalan</span>
        <span class="info-value">{{ (stat.elapsedMs / 1000).toFixed(2) }} detik</span>
      </div>
    </div>

    <div v-if="err" class="tool-alert tool-alert-error">{{ err }}</div>
    <div v-if="estimate.warning" class="tool-alert tool-alert-warn">{{ estimate.warning }}</div>

    <div class="orb-progress-wrap">
      <div class="orb-progress-track">
        <div class="orb-progress-fill" :style="{ width: `${progressPct}%` }"></div>
      </div>
      <span class="orb-progress-label">{{ progressPct.toFixed(2) }}%</span>
    </div>

    <div class="tool-toolbar orb-actions">
      <div class="toolbar-group">
        <button type="button" class="tool-btn tool-btn-primary" :disabled="running" @click="startCrack">
          {{ running ? 'Berjalan...' : 'Mulai Brute-force' }}
        </button>
        <button type="button" class="tool-btn" :disabled="!running" @click="stopCrack">Stop</button>
      </div>
      <span class="pane-meta">{{ statusText }}</span>
    </div>

    <div v-if="found" class="info-card orb-found">
      <div class="orb-found-head">
        <span class="info-label">Hasil Ditemukan</span>
        <div class="toolbar-group">
          <button type="button" class="mini-link-btn" @click="copyText(found, 'Hasil disalin!')">Copy</button>
        </div>
      </div>
      <code class="info-value orb-found-value">{{ found }}</code>
      <template v-if="mode === '2' && foundParts">
        <span class="info-sub">ID: <strong>{{ foundParts.id }}</strong> · MSISDN: <strong>{{ foundParts.msisdn }}</strong></span>
      </template>
      <span class="info-sub">Terverifikasi MD5 cocok dengan target hash.</span>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, reactive, onBeforeUnmount } from 'vue';
import SparkMD5 from 'spark-md5';
import { useToolCopy } from './useToolCopy';

const { copyText, toastStore } = useToolCopy();

const mode = ref('1');
const targetHash = ref('');
const prefix = ref('62812');
const suffixDigits = ref(4);
const startId = ref(1);
const endId = ref(100);

const running = ref(false);
const found = ref('');
const statusText = ref('Idle');
const err = ref('');
const stat = reactive({ processed: 0, total: 0, elapsedMs: 0, speed: 0 });

let cancelRequested = false;
let runSeq = 0;

const digits = computed(() => {
  const n = Math.floor(Number(suffixDigits.value) || 0);
  return Math.min(12, Math.max(0, n));
});

const estimate = computed(() => {
  const d = digits.value;
  if (!d) return { total: 0, warning: 'Jumlah digit suffix minimal 1.' };
  const perId = 10 ** d;
  let total = perId;
  if (mode.value === '2') {
    const s = Math.floor(Number(startId.value) || 0);
    const e = Math.floor(Number(endId.value) || 0);
    const count = e >= s ? e - s + 1 : 0;
    total = perId * count;
  }
  let warning = '';
  if (total > 9e15) {
    warning = 'Total iterasi melebihi batas aman Number JavaScript. Perkecil digit atau rentang ID.';
  } else if (total >= 1e9) {
    warning = `Total ${total.toLocaleString('id-ID')} iterasi bisa memakan waktu sangat lama di browser. Gunakan tombol Stop jika perlu.`;
  } else if (total >= 1e7) {
    warning = `Total ${total.toLocaleString('id-ID')} iterasi — perkiraan puluhan detik hingga beberapa menit tergantung perangkat.`;
  }
  return { total, warning };
});

const progressPct = computed(() => {
  if (!stat.total) return 0;
  return Math.min(100, (stat.processed / stat.total) * 100);
});

const foundParts = computed(() => {
  if (mode.value !== '2' || !found.value) return null;
  const idx = found.value.indexOf('|');
  if (idx === -1) return null;
  return { id: found.value.slice(0, idx), msisdn: found.value.slice(idx + 1) };
});

function formatNum(n) {
  const v = Number(n) || 0;
  return v.toLocaleString('id-ID', { maximumFractionDigits: 0 });
}

function candidateAt(index, d, sId) {
  const perId = 10 ** d;
  const pfx = prefix.value;
  if (mode.value === '1') {
    return pfx + String(index).padStart(d, '0');
  }
  const id = sId + Math.floor(index / perId);
  const suffix = index % perId;
  return `${id}|${pfx}${String(suffix).padStart(d, '0')}`;
}

async function startCrack() {
  err.value = '';
  found.value = '';
  const hash = targetHash.value.trim().toLowerCase();
  if (!/^[0-9a-f]{32}$/.test(hash)) {
    err.value = 'Target hash MD5 harus 32 karakter hex (0-9a-f).';
    return;
  }
  const d = digits.value;
  if (d < 1) {
    err.value = 'Jumlah digit suffix minimal 1.';
    return;
  }
  if (estimate.value.total > 9e15) {
    err.value = estimate.value.warning;
    return;
  }
  if (mode.value === '2') {
    const s = Math.floor(Number(startId.value) || 0);
    const e = Math.floor(Number(endId.value) || 0);
    if (e < s) {
      err.value = 'End ID harus lebih besar atau sama dengan Start ID.';
      return;
    }
  }
  if (!prefix.value) {
    err.value = 'Prefix tidak boleh kosong.';
    return;
  }

  const total = estimate.value.total;
  const sId = Math.floor(Number(startId.value) || 0);
  const seq = ++runSeq;
  cancelRequested = false;
  running.value = true;
  found.value = '';
  stat.processed = 0;
  stat.total = total;
  stat.elapsedMs = 0;
  stat.speed = 0;
  statusText.value = 'Berjalan...';

  const startedAt = performance.now();
  const chunkSize = total > 5000000 ? 20000 : total > 500000 ? 10000 : 4000;
  let i = 0;
  let lastUi = startedAt;

  try {
    while (i < total) {
      if (cancelRequested || seq !== runSeq) break;
      const end = Math.min(i + chunkSize, total);
      let hit = '';
      for (; i < end; i++) {
        const candidate = candidateAt(i, d, sId);
        if (SparkMD5.hash(candidate) === hash) {
          hit = candidate;
          i++;
          break;
        }
      }
      if (hit) {
        found.value = hit;
        stat.processed = i;
        statusText.value = 'Ditemukan!';
        break;
      }
      const now = performance.now();
      if (now - lastUi > 80 || i >= total) {
        stat.processed = i;
        stat.elapsedMs = now - startedAt;
        stat.speed = stat.elapsedMs > 0 ? (i / stat.elapsedMs) * 1000 : 0;
        statusText.value = `Berjalan... (${((i / total) * 100).toFixed(2)}%)`;
        lastUi = now;
        // beri kesempatan UI merender & tombol Stop merespons
        await new Promise((r) => setTimeout(r, 0));
      }
    }
    const endedAt = performance.now();
    stat.processed = i;
    stat.elapsedMs = endedAt - startedAt;
    stat.speed = stat.elapsedMs > 0 ? (i / stat.elapsedMs) * 1000 : 0;
    if (found.value) {
      toastStore.showToast(`Hash ditemukan: ${found.value}`);
    } else if (cancelRequested) {
      statusText.value = 'Dihentikan oleh pengguna';
    } else {
      statusText.value = 'Selesai — hash tidak ditemukan';
    }
  } catch (e) {
    err.value = `Brute-force error: ${e.message}`;
    statusText.value = 'Error';
  } finally {
    if (seq === runSeq) running.value = false;
  }
}

function stopCrack() {
  cancelRequested = true;
  statusText.value = 'Menghentikan...';
}

function resetAll() {
  runSeq++;
  cancelRequested = true;
  running.value = false;
  err.value = '';
  found.value = '';
  targetHash.value = '';
  stat.processed = 0;
  stat.total = 0;
  stat.elapsedMs = 0;
  stat.speed = 0;
  statusText.value = 'Idle';
}

onBeforeUnmount(() => {
  runSeq++;
  cancelRequested = true;
});
</script>

<style scoped>
.orb-note {
  font-size: 0.82rem;
  line-height: 1.6;
}
.orb-note code {
  font-family: var(--font-mono);
  font-size: 0.78rem;
  word-break: break-all;
}
.orb-grid {
  margin-bottom: 0.9rem;
}
.orb-stats {
  margin-bottom: 0.9rem;
}
.orb-progress-wrap {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.85rem;
}
.orb-progress-track {
  flex: 1;
  height: 10px;
  border-radius: 999px;
  background: rgba(148, 163, 184, 0.18);
  overflow: hidden;
}
.orb-progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #38bdf8, #10b981);
  transition: width 0.12s linear;
}
.orb-progress-label {
  font-family: var(--font-mono);
  font-size: 0.78rem;
  color: var(--text-muted);
  min-width: 58px;
  text-align: right;
}
.orb-actions {
  border-bottom: none;
  padding-bottom: 0;
  margin-bottom: 0.75rem;
}
.orb-found {
  border-color: rgba(16, 185, 129, 0.45);
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}
.orb-found-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}
.orb-found-value {
  font-size: 0.95rem;
  color: var(--accent-emerald);
  word-break: break-all;
}
</style>
