<template>
  <section v-if="store.sectionVisibility.contact" id="contact" class="section contact-section">
    <div class="container">
      <div
        v-if="hasText(contact.tag) || hasText(contact.title) || hasText(contact.subtitle)"
        class="section-header"
      >
        <span v-if="hasText(contact.tag)" class="section-tag">{{ contact.tag }}</span>
        <h2 v-if="hasText(contact.title)" class="section-title">{{ contact.title }}</h2>
        <p v-if="hasText(contact.subtitle)" class="section-subtitle">
          {{ contact.subtitle }}
        </p>
      </div>

      <div class="contact-layout">
        <!-- Left: Direct Info Cards -->
        <div v-if="hasInfoCol" class="contact-info-col">
          <div class="contact-info-card">
            <h3 v-if="hasText(contact.infoTitle)" class="info-card-title">{{ contact.infoTitle }}</h3>
            <p v-if="hasText(contact.infoDesc)" class="info-card-desc">
              {{ contact.infoDesc }}
            </p>

            <div v-if="hasText(contact.email) || hasText(contact.location) || hasText(contact.availability)" class="contact-channels">
              <!-- Email Channel -->
              <div v-if="hasText(contact.email)" class="channel-row">
                <div class="channel-icon-box">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                </div>
                <div class="channel-details">
                  <span class="channel-label">Email Resmi</span>
                  <a :href="`mailto:${contact.email}`" class="channel-value">
                    {{ contact.email }}
                  </a>
                </div>
                <button
                  id="copy-email-trigger"
                  type="button"
                  class="copy-email-btn"
                  aria-label="Salin email"
                  title="Salin ke clipboard"
                  @click="copyEmail"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                  </svg>
                </button>
              </div>

              <!-- Location Channel -->
              <div v-if="hasText(contact.location)" class="channel-row">
                <div class="channel-icon-box">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                </div>
                <div class="channel-details">
                  <span class="channel-label">Lokasi Domisili</span>
                  <span class="channel-value">{{ contact.location }}</span>
                </div>
              </div>

              <!-- Availability Channel -->
              <div v-if="hasText(contact.availability)" class="channel-row">
                <div class="channel-icon-box">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 14 14" />
                  </svg>
                </div>
                <div class="channel-details">
                  <span class="channel-label">Status Ketersediaan</span>
                  <span class="channel-value text-emerald-400 font-semibold">
                    {{ contact.availability }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Social Profiles -->
            <div v-if="store.validSocials.length > 0" class="social-links-block">
              <span class="social-title">Profil &amp; Komunitas</span>
              <div class="social-buttons-row">
                <a
                  v-for="social in store.validSocials"
                  :key="social.id || social.label"
                  :href="social.url"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="social-btn"
                  :title="social.label"
                >
                  <svg v-if="social.icon === 'github'" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path
                      d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.1-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"
                    />
                  </svg>
                  <svg v-else-if="social.icon === 'linkedin'" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path
                      d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76c.94 0 1.7-.76 1.7-1.7 0-.93-.76-1.7-1.7-1.7-.93 0-1.7.77-1.7 1.7 0 .94.77 1.7 1.7 1.7m1.4 9.74v-8.37H5.06v8.37h2.8z"
                    />
                  </svg>
                  <svg v-else-if="social.icon === 'instagram'" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path
                      d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"
                    />
                  </svg>
                  <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                    <polyline points="15 3 21 3 21 9" />
                    <line x1="10" y1="14" x2="21" y2="3" />
                  </svg>
                  <span>{{ social.label }}</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        <!-- Right: Interactive Contact Form -->
        <div v-if="hasFormCol" class="contact-form-col">
          <form
            id="contact-form"
            class="contact-form-card"
            novalidate
            @submit.prevent="submitForm"
          >
            <h3 v-if="hasText(contact.formTitle)" class="form-card-title">{{ contact.formTitle }}</h3>
            <p v-if="hasText(contact.description)" class="form-card-subtitle">
              {{ contact.description }}
            </p>

            <!-- Anti-spam Honeypot (tersembunyi dari pengguna nyata) -->
            <div class="hp-field" aria-hidden="true">
              <label for="contact-website">Website</label>
              <input
                id="contact-website"
                v-model="form.website"
                type="text"
                name="website"
                tabindex="-1"
                autocomplete="off"
              />
            </div>

            <div v-if="hasField('nama') || hasField('email')" class="form-group-row">
              <!-- Name Input -->
              <div v-if="hasField('nama')" class="form-group" :class="{ 'has-error': errors.nama }">
                <label for="contact-name" class="form-label">
                  {{ fieldMeta.nama.label }}
                  <span v-if="fieldMeta.nama.required" class="required-star">*</span>
                </label>
                <input
                  id="contact-name"
                  v-model="form.nama"
                  type="text"
                  name="nama"
                  class="form-input"
                  :placeholder="fieldMeta.nama.placeholder"
                  autocomplete="name"
                  :required="fieldMeta.nama.required"
                />
                <span v-if="errors.nama" class="form-error">{{ errors.nama }}</span>
              </div>

              <!-- Email Input -->
              <div v-if="hasField('email')" class="form-group" :class="{ 'has-error': errors.email }">
                <label for="contact-email" class="form-label">
                  {{ fieldMeta.email.label }}
                  <span v-if="fieldMeta.email.required" class="required-star">*</span>
                </label>
                <input
                  id="contact-email"
                  v-model="form.email"
                  type="email"
                  name="email"
                  class="form-input"
                  :placeholder="fieldMeta.email.placeholder"
                  autocomplete="email"
                  :required="fieldMeta.email.required"
                />
                <span v-if="errors.email" class="form-error">{{ errors.email }}</span>
              </div>
            </div>

            <!-- Phone Input -->
            <div v-if="hasField('telepon')" class="form-group" :class="{ 'has-error': errors.telepon }">
              <label for="contact-phone" class="form-label">
                {{ fieldMeta.telepon.label }}
                <span v-if="fieldMeta.telepon.required" class="required-star">*</span>
                <span v-else class="text-xs opacity-60 ml-1">(Opsional)</span>
              </label>
              <input
                id="contact-phone"
                v-model="form.telepon"
                type="tel"
                name="telepon"
                class="form-input"
                :placeholder="fieldMeta.telepon.placeholder"
                autocomplete="tel"
                :required="fieldMeta.telepon.required"
              />
              <span v-if="errors.telepon" class="form-error">{{ errors.telepon }}</span>
            </div>

            <!-- Message Textarea -->
            <div v-if="hasField('pesan')" class="form-group" :class="{ 'has-error': errors.pesan }">
              <label for="contact-message" class="form-label">
                {{ fieldMeta.pesan.label }}
                <span v-if="fieldMeta.pesan.required" class="required-star">*</span>
              </label>
              <textarea
                id="contact-message"
                v-model="form.pesan"
                name="pesan"
                rows="4"
                class="form-input form-textarea"
                :placeholder="fieldMeta.pesan.placeholder"
                :required="fieldMeta.pesan.required"
              ></textarea>
              <span v-if="errors.pesan" class="form-error">{{ errors.pesan }}</span>
            </div>

            <!-- Submit Button & Feedback -->
            <div class="form-actions">
              <button
                type="submit"
                class="btn btn-primary submit-btn"
                :disabled="isLoading"
              >
                <span v-if="isLoading" class="spinner" aria-hidden="true"></span>
                <span>{{ isLoading ? 'Mengirim Pesan...' : (contact.submitText || 'Kirim Pesan Sekarang') }}</span>
                <svg
                  v-if="!isLoading"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, reactive, ref } from 'vue';
import { hasText, useSiteStore } from '../stores/site';
import { useToastStore } from '../stores/toast';
import { API_BASE } from '../config/api';

const store = useSiteStore();
const toast = useToastStore();

const contact = computed(() => store.data.contact || {});

const hasInfoCol = computed(
  () =>
    hasText(contact.value.infoTitle) ||
    hasText(contact.value.infoDesc) ||
    hasText(contact.value.email) ||
    hasText(contact.value.location) ||
    hasText(contact.value.availability) ||
    store.validSocials.length > 0
);

const hasFormCol = computed(() => (contact.value.fields || []).length > 0);

const hasField = (name) => (contact.value.fields || []).some((f) => f.name === name);

const getFieldConfig = (name, fallback) => {
  const found = (store.data.contact.fields || []).find((f) => f.name === name);
  if (!found) return fallback;
  return {
    label: found.label || fallback.label,
    placeholder: found.placeholder || fallback.placeholder,
    required: typeof found.required === 'boolean' ? found.required : fallback.required,
  };
};

const fieldMeta = computed(() => ({
  nama: getFieldConfig('nama', {
    label: 'Nama Lengkap',
    placeholder: 'cth. Budi Pratama',
    required: true,
  }),
  email: getFieldConfig('email', {
    label: 'Alamat Email',
    placeholder: 'budi@example.com',
    required: true,
  }),
  telepon: getFieldConfig('telepon', {
    label: 'Nomor Telepon / WhatsApp',
    placeholder: '081234567890',
    required: true,
  }),
  pesan: getFieldConfig('pesan', {
    label: 'Pesan atau Detail Proyek',
    placeholder: 'Ceritakan tentang ide, kebutuhan arsitektur sistem, atau lingkup proyek Anda...',
    required: true,
  }),
}));

const form = reactive({
  nama: '',
  email: '',
  telepon: '',
  pesan: '',
  website: '',
});

const errors = reactive({
  nama: '',
  email: '',
  telepon: '',
  pesan: '',
});

const isLoading = ref(false);

const copyEmail = async () => {
  try {
    await navigator.clipboard.writeText(store.data.contact.email);
    toast.showToast('Email berhasil disalin ke clipboard!');
  } catch {
    toast.showToast(`Salin manual: ${store.data.contact.email}`);
  }
};

const validate = () => {
  let valid = true;
  errors.nama = '';
  errors.email = '';
  errors.telepon = '';
  errors.pesan = '';

  const meta = fieldMeta.value;

  if (hasField('nama') && meta.nama.required && (!form.nama || form.nama.trim().length < 2)) {
    errors.nama = 'Nama lengkap wajib diisi minimal 2 karakter.';
    valid = false;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (
    hasField('email') &&
    ((meta.email.required && !form.email.trim()) ||
      (form.email.trim() && !emailRegex.test(form.email.trim())))
  ) {
    errors.email = 'Format alamat email tidak valid.';
    valid = false;
  }

  const rawPhone = (form.telepon || '').trim();
  const digitsOnly = rawPhone.replace(/\D/g, '');
  if (
    hasField('telepon') &&
    ((meta.telepon.required && digitsOnly.length < 9) || (rawPhone && digitsOnly.length < 9))
  ) {
    errors.telepon = 'Nomor telepon minimal 9 digit angka.';
    valid = false;
  }

  if (hasField('pesan') && meta.pesan.required && (!form.pesan || form.pesan.trim().length < 5)) {
    errors.pesan = 'Pesan wajib diisi minimal 5 karakter.';
    valid = false;
  }

  return valid;
};

const CONTACT_API_URL = `${API_BASE}/v1/contact`;

const forwardToGoogleScriptAsync = (payload) => {
  const scriptUrl = store.data.contact.scriptUrl;
  if (!scriptUrl) return;

  const formData = new URLSearchParams();
  formData.append('nama', payload.nama);
  formData.append('email', payload.email);
  formData.append('telepon', payload.telepon);
  formData.append('pesan', payload.pesan);

  fetch(scriptUrl, {
    method: 'POST',
    body: formData,
    mode: 'no-cors',
    keepalive: true,
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  }).catch(() => {});
};

const submitForm = async () => {
  if (!validate()) return;

  isLoading.value = true;
  const payload = {
    nama: form.nama.trim(),
    email: form.email.trim(),
    telepon: form.telepon.trim(),
    pesan: form.pesan.trim(),
    website: form.website,
  };

  try {
    const res = await fetch(CONTACT_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(data.error || `Gagal mengirim pesan (HTTP ${res.status}).`);
    }

    // Fire-and-forget async backup ke Google Apps Script
    forwardToGoogleScriptAsync(payload);

    toast.showToast(
      data.message || 'Pesan berhasil terkirim! Terima kasih telah menghubungi saya.'
    );
    form.nama = '';
    form.email = '';
    form.telepon = '';
    form.pesan = '';
    form.website = '';
  } catch (err) {
    toast.showToast(
      err.message || 'Gagal mengirim pesan. Silakan hubungi via email langsung.'
    );
  } finally {
    isLoading.value = false;
  }
};
</script>

<style scoped>
.hp-field {
  position: absolute;
  left: -9999px;
  width: 1px;
  height: 1px;
  overflow: hidden;
  opacity: 0;
  pointer-events: none;
}
</style>
