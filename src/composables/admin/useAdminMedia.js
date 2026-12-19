import { ref } from 'vue';
import { useToastStore } from '../../stores/toast';
import { API_BASE, getToken } from './adminApi';
import { useAdminLogs } from './useAdminLogs';

const mediaList = ref([]);
const mediaConfigured = ref(false);
const mediaMaxUploadMb = ref(25);
const mediaLoading = ref(false);
const mediaUploading = ref(false);
const mediaError = ref('');
const mediaSearch = ref('');
const mediaUploadName = ref('');
const mediaUploadPublic = ref(true);
const selectedMediaFile = ref(null);
const mediaFileInputRef = ref(null);

const quickUploadInputRef = ref(null);
const quickUploading = ref(false);
let quickUploadCallback = null;

export function useAdminMedia() {
  const toast = useToastStore();
  const { fetchActivityLogs } = useAdminLogs();

  const fetchMedia = async () => {
    const token = getToken();
    if (!token) return;
    mediaLoading.value = true;
    mediaError.value = '';
    try {
      const qs = mediaSearch.value.trim()
        ? `?q=${encodeURIComponent(mediaSearch.value.trim())}`
        : '';
      const res = await fetch(`${API_BASE}/v1/media${qs}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      mediaConfigured.value = Boolean(data.configured);
      if (data.max_upload_mb) mediaMaxUploadMb.value = Number(data.max_upload_mb);
      mediaList.value = Array.isArray(data.items) ? data.items : [];
    } catch (err) {
      mediaError.value = err.message || 'Gagal memuat file dari Google Drive.';
    } finally {
      mediaLoading.value = false;
    }
  };

  const onMediaFileSelected = (e) => {
    const file = e.target.files?.[0] || null;
    selectedMediaFile.value = file;
  };

  const uploadFileToDrive = async (file, customName = '', isPublic = true) => {
    const token = getToken();
    if (!token) throw new Error('Sesi login tidak ditemukan.');
    const maxBytes = mediaMaxUploadMb.value * 1024 * 1024;
    if (file.size > maxBytes) {
      throw new Error(`Ukuran file melebihi batas maksimal ${mediaMaxUploadMb.value} MB.`);
    }
    const formData = new FormData();
    formData.append('file', file);
    if (customName.trim()) formData.append('name', customName.trim());
    formData.append('public', isPublic ? 'true' : 'false');

    const res = await fetch(`${API_BASE}/v1/media/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Gagal upload (HTTP ${res.status})`);
    return data;
  };

  const uploadMediaFile = async () => {
    if (!selectedMediaFile.value || mediaUploading.value) return;
    mediaUploading.value = true;
    mediaError.value = '';
    try {
      const uploaded = await uploadFileToDrive(
        selectedMediaFile.value,
        mediaUploadName.value,
        mediaUploadPublic.value
      );
      mediaList.value = [uploaded, ...mediaList.value];
      selectedMediaFile.value = null;
      mediaUploadName.value = '';
      if (mediaFileInputRef.value) mediaFileInputRef.value.value = '';
      toast.showToast(`"${uploaded.name}" berhasil diupload ke Google Drive!`);
      await fetchActivityLogs();
    } catch (err) {
      mediaError.value = err.message || 'Gagal mengunggah file.';
    } finally {
      mediaUploading.value = false;
    }
  };

  const copyMediaUrl = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      toast.showToast('URL file disalin ke clipboard!');
    } catch {
      toast.showToast(url);
    }
  };

  const renameMediaItem = async (item) => {
    const token = getToken();
    if (!token) return;
    const newName = window.prompt('Masukkan nama file baru:', item.name);
    if (!newName || !newName.trim() || newName.trim() === item.name) return;
    try {
      const res = await fetch(`${API_BASE}/v1/media/${encodeURIComponent(item.id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: newName.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      item.name = data.name || newName.trim();
      toast.showToast(`Nama file diperbarui menjadi "${item.name}".`);
      await fetchActivityLogs();
    } catch (err) {
      toast.showToast(err.message || 'Gagal mengubah nama file.');
    }
  };

  const deleteMediaItem = async (item) => {
    const token = getToken();
    if (!token) return;
    if (!window.confirm(`Hapus permanen "${item.name}" dari Google Drive?`)) return;
    try {
      const res = await fetch(`${API_BASE}/v1/media/${encodeURIComponent(item.id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok && res.status !== 204) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      mediaList.value = mediaList.value.filter((m) => m.id !== item.id);
      toast.showToast(`"${item.name}" dihapus dari Google Drive.`);
      await fetchActivityLogs();
    } catch (err) {
      toast.showToast(err.message || 'Gagal menghapus file.');
    }
  };

  const triggerQuickUpload = (onSuccess) => {
    quickUploadCallback = onSuccess;
    if (quickUploadInputRef.value) {
      quickUploadInputRef.value.value = '';
      quickUploadInputRef.value.click();
    }
  };

  const handleQuickUploadChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    quickUploading.value = true;
    try {
      const uploaded = await uploadFileToDrive(file, '', true);
      if (typeof quickUploadCallback === 'function') {
        quickUploadCallback(uploaded.proxy_url);
      }
      mediaList.value = [uploaded, ...mediaList.value];
      toast.showToast(`"${uploaded.name}" diupload! Jangan lupa klik "Simpan Perubahan".`);
      await fetchActivityLogs();
    } catch (err) {
      toast.showToast(err.message || 'Gagal upload ke Google Drive.');
    } finally {
      quickUploading.value = false;
      quickUploadCallback = null;
    }
  };

  return {
    mediaList,
    mediaConfigured,
    mediaMaxUploadMb,
    mediaLoading,
    mediaUploading,
    mediaError,
    mediaSearch,
    mediaUploadName,
    mediaUploadPublic,
    selectedMediaFile,
    mediaFileInputRef,
    quickUploadInputRef,
    quickUploading,
    fetchMedia,
    onMediaFileSelected,
    uploadFileToDrive,
    uploadMediaFile,
    copyMediaUrl,
    renameMediaItem,
    deleteMediaItem,
    triggerQuickUpload,
    handleQuickUploadChange,
  };
}
