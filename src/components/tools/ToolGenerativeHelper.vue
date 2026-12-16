<template>
  <!-- 1. Date & Age Calculator -->
  <section v-if="activeTool === 'date-calc'" class="tool-panel">
    <div class="tool-toolbar">
      <label class="toolbar-label">Tanggal Awal: <input v-model="dcStart" type="date" class="tool-input" /></label>
      <label class="toolbar-label">Tanggal Akhir: <input v-model="dcEnd" type="date" class="tool-input" /></label>
      <label class="toolbar-label">Tambah/Kurang Hari: <input v-model.number="dcDelta" type="number" class="tool-input" style="width:90px" /></label>
    </div>
    <div class="info-grid">
      <div class="info-card"><span class="info-label">Selisih Hari</span><span class="info-value">{{ dcStats.days }} hari</span><span class="info-sub">≈ {{ dcStats.weeks }} minggu</span></div>
      <div class="info-card"><span class="info-label">Rentang / Umur</span><span class="info-value">{{ dcStats.ymd }}</span></div>
      <div class="info-card"><span class="info-label">Tanggal Awal + ({{ dcDelta }} hari)</span><span class="info-value">{{ dcStats.shifted }}</span></div>
    </div>
  </section>

  <!-- 2. Loan & Interest Calculator -->
  <section v-else-if="activeTool === 'loan-calc'" class="tool-panel">
    <div class="tool-toolbar">
      <label class="toolbar-label">Pokok (Rp): <input v-model.number="loan.amount" type="number" class="tool-input" style="width:160px" /></label>
      <label class="toolbar-label">Bunga/Tahun (%): <input v-model.number="loan.rate" type="number" step="0.1" class="tool-input" style="width:90px" /></label>
      <label class="toolbar-label">Tenor (Bulan): <input v-model.number="loan.months" type="number" class="tool-input" style="width:85px" /></label>
      <select v-model="loan.type" class="tool-select"><option value="annuity">Anuitas (Efektif)</option><option value="flat">Bunga Flat</option></select>
    </div>
    <div class="info-grid">
      <div class="info-card"><span class="info-label">Cicilan / Bulan</span><span class="info-value" style="color:var(--accent-cyan)">{{ fmtIdr(loanRes.monthly) }}</span></div>
      <div class="info-card"><span class="info-label">Total Bunga</span><span class="info-value">{{ fmtIdr(loanRes.totalInterest) }}</span></div>
      <div class="info-card"><span class="info-label">Total Pembayaran</span><span class="info-value">{{ fmtIdr(loanRes.totalPaid) }}</span></div>
    </div>
  </section>

  <!-- 3. Currency Converter -->
  <section v-else-if="activeTool === 'currency-conv'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <input v-model.number="fxAmount" type="number" class="tool-input mono" style="width:150px" />
        <select v-model="fxFrom" class="tool-select"><option v-for="c in FX_CURRENCIES" :key="c">{{ c }}</option></select>
        <span>→</span>
        <select v-model="fxTo" class="tool-select"><option v-for="c in FX_CURRENCIES" :key="c">{{ c }}</option></select>
        <button type="button" class="tool-btn tool-btn-primary" :disabled="fxLoading" @click="fetchLiveFx">{{ fxLoading ? 'Mengambil...' : 'Ambil Kurs Live' }}</button>
      </div>
      <span class="pane-meta">{{ fxNote }}</span>
    </div>
    <div class="info-grid">
      <div class="info-card">
        <span class="info-label">Hasil Konversi</span>
        <span class="info-value" style="font-size:1.35rem;color:var(--accent-emerald)">{{ fxConverted }} {{ fxTo }}</span>
        <span class="info-sub">1 {{ fxFrom }} = {{ fxPairRate }} {{ fxTo }}</span>
      </div>
    </div>
  </section>

  <!-- 4. BMI Calculator -->
  <section v-else-if="activeTool === 'bmi-calc'" class="tool-panel">
    <div class="tool-toolbar">
      <label class="toolbar-label">Berat (kg): <input v-model.number="bmiWeight" type="number" class="tool-input" style="width:100px" /></label>
      <label class="toolbar-label">Tinggi (cm): <input v-model.number="bmiHeight" type="number" class="tool-input" style="width:100px" /></label>
    </div>
    <div class="info-grid">
      <div class="info-card"><span class="info-label">Skor BMI</span><span class="info-value" style="font-size:1.5rem;color:var(--accent-cyan)">{{ bmiRes.score }}</span><span class="info-sub">{{ bmiRes.cat }}</span></div>
      <div class="info-card"><span class="info-label">Rentang Berat Ideal</span><span class="info-value">{{ bmiRes.ideal }}</span></div>
    </div>
  </section>

  <!-- 5. Random Data Generator (ID) -->
  <section v-else-if="activeTool === 'random-data'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <label class="toolbar-label">Jumlah Record: <input v-model.number="rndCount" type="number" min="1" max="50" class="tool-input" style="width:80px" /></label>
        <button type="button" class="tool-btn tool-btn-primary" @click="generateRandomData">Generate Data Palsu (ID)</button>
      </div>
      <button type="button" class="tool-btn tool-btn-emerald" :disabled="!rndOut" @click="copyText(rndOut, 'JSON data dummy disalin!')">Copy JSON</button>
    </div>
    <div class="editor-pane">
      <div class="pane-header"><span>Generated Random JSON</span></div>
      <JsonCodeView :value="rndOut" highlight="always" placeholder="Klik Generate untuk membuat nama, email, no HP Indonesia, dan alamat palsu..." />
    </div>
  </section>

  <!-- 6. Mock Data dari JSON Schema -->
  <section v-else-if="activeTool === 'schema-mock'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <label class="toolbar-label">Jumlah Item: <input v-model.number="smCount" type="number" min="1" max="50" class="tool-input" style="width:80px" /></label>
        <button type="button" class="tool-btn tool-btn-primary" @click="generateFromSchema">Generate Mock</button>
      </div>
      <button type="button" class="tool-btn tool-btn-emerald" :disabled="!smOut" @click="copyText(smOut, 'Mock JSON disalin!')">Copy JSON</button>
    </div>
    <div v-if="smErr" class="tool-alert tool-alert-error">{{ smErr }}</div>
    <div class="split-editor">
      <div class="editor-pane">
        <div class="pane-header"><span>JSON Schema Input</span></div>
        <JsonCodeEditor v-model="smIn" highlight="always" placeholder='{"type":"object","properties":{"id":{"type":"integer"},"name":{"type":"string"},"active":{"type":"boolean"}}}' />
      </div>
      <div class="editor-pane">
        <div class="pane-header"><span>Generated Mock Array</span></div>
        <JsonCodeView :value="smOut" highlight="always" placeholder="Hasil mock JSON array akan muncul di sini..." />
      </div>
    </div>
  </section>

  <!-- 7. Dummy JSON API Builder -->
  <section v-else-if="activeTool === 'dummy-api'" class="tool-panel">
    <div class="tool-toolbar">
      <div class="toolbar-group">
        <input v-model="apiEndpoint" class="tool-input mono" style="width:180px" placeholder="users" />
        <label class="toolbar-label">Rows: <input v-model.number="apiRows" type="number" min="1" max="50" class="tool-input" style="width:75px" /></label>
        <button type="button" class="tool-btn tool-btn-primary" @click="buildDummyApi">Generate Static JSON</button>
      </div>
      <div class="toolbar-group">
        <button type="button" class="tool-btn tool-btn-emerald" :disabled="!apiOut" @click="copyText(apiOut)">Copy JSON</button>
        <button type="button" class="tool-btn" :disabled="!apiOut" @click="downloadText(apiOut, `${apiEndpoint || 'mock'}.json`, 'application/json')">Download .json</button>
      </div>
    </div>
    <div class="split-editor">
      <div class="editor-pane">
        <div class="pane-header"><span>Definisi Field (nama:tipe per baris)</span></div>
        <textarea v-model="apiFields" class="code-textarea" spellcheck="false" placeholder="id:uuid&#10;name:name&#10;email:email&#10;phone:phone&#10;age:number&#10;active:boolean"></textarea>
      </div>
      <div class="editor-pane">
        <div class="pane-header"><span>Static API Payload (/api/{{ apiEndpoint || 'items' }}.json)</span></div>
        <JsonCodeView :value="apiOut" highlight="always" placeholder="Klik Generate Static JSON untuk melihat payload API..." />
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, reactive, computed } from 'vue';
import JsonCodeView from './JsonCodeView.vue';
import JsonCodeEditor from './JsonCodeEditor.vue';
import { useToolCopy } from './useToolCopy';

defineProps({ activeTool: { type: String, required: true } });
const { copyText, downloadText } = useToolCopy();

/* ---- 1. Date Calc ---- */
const todayStr = new Date().toISOString().slice(0, 10);
const dcStart = ref(todayStr);
const dcEnd = ref(todayStr);
const dcDelta = ref(30);
const dcStats = computed(() => {
  const a = new Date(dcStart.value);
  const b = new Date(dcEnd.value);
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return { days: 0, weeks: '0', ymd: '—', shifted: '—' };
  const days = Math.round((b - a) / 86400000);
  const absDays = Math.abs(days);
  const y = Math.floor(absDays / 365);
  const m = Math.floor((absDays % 365) / 30);
  const d = (absDays % 365) % 30;
  const shifted = new Date(a.getTime() + (Number(dcDelta.value) || 0) * 86400000).toLocaleDateString('id-ID', { dateStyle: 'full' });
  return { days, weeks: (days / 7).toFixed(1), ymd: `${y} tahun, ${m} bulan, ${d} hari`, shifted };
});

/* ---- 2. Loan Calc ---- */
const loan = reactive({ amount: 100000000, rate: 8, months: 36, type: 'annuity' });
const fmtIdr = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n || 0);
const loanRes = computed(() => {
  const P = Math.max(0, loan.amount || 0);
  const n = Math.max(1, loan.months || 1);
  const r = (loan.rate || 0) / 100 / 12;
  if (loan.type === 'flat') {
    const totalInterest = P * ((loan.rate || 0) / 100) * (n / 12);
    const totalPaid = P + totalInterest;
    return { monthly: totalPaid / n, totalInterest, totalPaid };
  }
  const monthly = r === 0 ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const totalPaid = monthly * n;
  return { monthly, totalInterest: totalPaid - P, totalPaid };
});

/* ---- 3. Currency ---- */
const FX_CURRENCIES = ['USD', 'IDR', 'EUR', 'SGD', 'JPY', 'GBP', 'AUD'];
const fxAmount = ref(100);
const fxFrom = ref('USD');
const fxTo = ref('IDR');
const fxLoading = ref(false);
const fxNote = ref('Kurs estimasi bawaan (klik Ambil Kurs Live untuk update)');
const fxRatesUsd = ref({ USD: 1, IDR: 16200, EUR: 0.92, SGD: 1.34, JPY: 154, GBP: 0.79, AUD: 1.53 });

const fetchLiveFx = async () => {
  fxLoading.value = true;
  try {
    const res = await fetch('https://open.er-api.com/v6/latest/USD');
    const data = await res.json();
    if (data?.rates) {
      fxRatesUsd.value = data.rates;
      fxNote.value = `Kurs live diperbarui (${data.time_last_update_utc?.slice(0, 16) || 'OK'})`;
    }
  } catch { fxNote.value = 'Gagal ambil kurs live (offline/CORS), memakai kurs estimasi.'; }
  finally { fxLoading.value = false; }
};
const fxPairRate = computed(() => {
  const rFrom = fxRatesUsd.value[fxFrom.value] || 1;
  const rTo = fxRatesUsd.value[fxTo.value] || 1;
  return (rTo / rFrom).toFixed(4);
});
const fxConverted = computed(() => {
  const val = (Number(fxAmount.value) || 0) * Number(fxPairRate.value);
  return val.toLocaleString('id-ID', { maximumFractionDigits: 2 });
});

/* ---- 4. BMI ---- */
const bmiWeight = ref(65);
const bmiHeight = ref(170);
const bmiRes = computed(() => {
  const h = (bmiHeight.value || 1) / 100;
  const score = (bmiWeight.value || 0) / (h * h);
  const cat = score < 18.5 ? 'Kurus (Underweight)' : score < 25 ? 'Normal / Ideal' : score < 30 ? 'Berlebih (Overweight)' : 'Obesitas';
  const minW = (18.5 * h * h).toFixed(1);
  const maxW = (24.9 * h * h).toFixed(1);
  return { score: score.toFixed(1), cat, ideal: `${minW} – ${maxW} kg` };
});

/* ---- 5. Random Data (ID) ---- */
const FIRST_NAMES = ['Budi', 'Siti', 'Rizky', 'Ayu', 'Dimas', 'Putri', 'Fajar', 'Nadia', 'Andi', 'Dewi', 'Reza', 'Lestari'];
const LAST_NAMES = ['Santoso', 'Wijaya', 'Pratama', 'Kusuma', 'Saputra', 'Hidayat', 'Nugroho', 'Ramadhan', 'Permata', 'Setiawan'];
const CITIES = ['Jakarta Selatan', 'Bandung', 'Surabaya', 'Yogyakarta', 'Semarang', 'Medan', 'Makassar', 'Denpasar', 'Tangerang'];
const STREETS = ['Jl. Merdeka', 'Jl. Sudirman', 'Jl. Ahmad Yani', 'Jl. Diponegoro', 'Jl. Gatot Subroto', 'Jl. Asia Afrika'];
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randNum = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const rndCount = ref(5);
const rndOut = ref('');
const generateRandomData = () => {
  const n = Math.min(50, Math.max(1, rndCount.value || 5));
  const list = Array.from({ length: n }, (_, i) => {
    const fn = pick(FIRST_NAMES), ln = pick(LAST_NAMES);
    return {
      id: i + 1,
      nama: `${fn} ${ln}`,
      email: `${fn.toLowerCase()}.${ln.toLowerCase()}${randNum(10, 99)}@example.id`,
      telepon: `+628${randNum(11, 59)}${randNum(10000000, 99999999)}`,
      alamat: `${pick(STREETS)} No. ${randNum(1, 180)}, ${pick(CITIES)}`,
    };
  });
  rndOut.value = JSON.stringify(list, null, 2);
};

/* ---- 6. Mock from JSON Schema ---- */
const smIn = ref('');
const smCount = ref(3);
const smOut = ref('');
const smErr = ref('');

const mockFromNode = (schema) => {
  if (!schema || typeof schema !== 'object') return null;
  if (schema.enum?.length) return pick(schema.enum);
  if (schema.type === 'object' || schema.properties) {
    return Object.fromEntries(Object.entries(schema.properties || {}).map(([k, v]) => [k, mockFromNode(v)]));
  }
  if (schema.type === 'array') return Array.from({ length: 2 }, () => mockFromNode(schema.items || { type: 'string' }));
  if (schema.type === 'integer') return randNum(1, 1000);
  if (schema.type === 'number') return Number((Math.random() * 100).toFixed(2));
  if (schema.type === 'boolean') return Math.random() > 0.5;
  if (schema.format === 'email') return `user${randNum(1, 999)}@example.com`;
  if (schema.format === 'date-time') return new Date().toISOString();
  return `sample_${randNum(100, 999)}`;
};
const generateFromSchema = () => {
  smErr.value = '';
  try {
    const schema = JSON.parse(smIn.value);
    const n = Math.min(50, Math.max(1, smCount.value || 3));
    smOut.value = JSON.stringify(Array.from({ length: n }, () => mockFromNode(schema)), null, 2);
  } catch (e) { smErr.value = `Schema JSON tidak valid: ${e.message}`; }
};

/* ---- 7. Dummy JSON API Builder ---- */
const apiEndpoint = ref('users');
const apiRows = ref(5);
const apiFields = ref('id:uuid\nname:name\nemail:email\nphone:phone\nactive:boolean');
const apiOut = ref('');
const buildDummyApi = () => {
  const defs = apiFields.value.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => {
    const [k, t] = l.split(':').map((s) => s.trim());
    return { k, t: (t || 'string').toLowerCase() };
  });
  const data = Array.from({ length: Math.min(50, Math.max(1, apiRows.value || 5)) }, () => {
    const obj = {};
    defs.forEach(({ k, t }) => {
      if (t === 'uuid') obj[k] = crypto.randomUUID();
      else if (t === 'name') obj[k] = `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`;
      else if (t === 'email') obj[k] = `dev${randNum(10, 999)}@example.id`;
      else if (t === 'phone') obj[k] = `+628${randNum(11, 59)}${randNum(10000000, 99999999)}`;
      else if (t === 'number' || t === 'int') obj[k] = randNum(1, 500);
      else if (t === 'boolean' || t === 'bool') obj[k] = Math.random() > 0.5;
      else obj[k] = `val_${randNum(100, 999)}`;
    });
    return obj;
  });
  apiOut.value = JSON.stringify({ endpoint: `/api/${apiEndpoint.value || 'items'}.json`, count: data.length, data }, null, 2);
};
</script>
