import { ref } from 'vue';
import { useToastStore } from '../../stores/toast';
import { API_BASE, getToken } from './adminApi';
import { useAdminLogs } from './useAdminLogs';

const mediaList = ref([]);
const mediaConfigured = ref(false);
const mediaStorage = ref('');
const mediaStatus = ref(null);
const mediaMaxUploadMb = ref(25);
const mediaLoading = ref(false);
const mediaLoadingMore = ref(false);
const mediaHasMore = ref(false);
const mediaNextPageToken = ref(null);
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

  const MEDIA_PAGE_LIMIT = 50;
  let mediaRequestSeq = 0;

  const fetchMediaPage = async (append = false) => {
    const token = getToken();
    if (!token) return;
    if (append && (!mediaNextPageToken.value || mediaLoadingMore.value || mediaLoading.value)) return;
    const seq = ++mediaRequestSeq;
    if (append) {
      mediaLoadingMore.value = true;
    } else {
      mediaLoading.value = true;
    }
    mediaError.value = '';
    try {
      const params = new URLSearchParams({ limit: String(MEDIA_PAGE_LIMIT) });
      if (mediaSearch.value.trim()) params.set('q', mediaSearch.value.trim());
      if (append && mediaNextPageToken.value) {
        params.set('page_token', String(mediaNextPageToken.value));
      }
      const res = await fetch(`${API_BASE}/v1/media?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      if (seq !== mediaRequestSeq) return;
      mediaConfigured.value = Boolean(data.configured);
      mediaStorage.value = data.storage || '';
      if (data.max_upload_mb) mediaMaxUploadMb.value = Number(data.max_upload_mb);
      const incoming = Array.isArray(data.items) ? data.items : [];
      if (append) {
        const seen = new Set(mediaList.value.map((m) => m.id));
        mediaList.value = [...mediaList.value, ...incoming.filter((m) => !seen.has(m.id))];
      } else {
        mediaList.value = incoming;
      }
      const tokenNext = data.next_page_token || null;
      mediaNextPageToken.value = tokenNext;
      mediaHasMore.value = Boolean((data.has_more ?? Boolean(tokenNext)) && tokenNext);
    } catch (err) {
      if (seq !== mediaRequestSeq) return;
      mediaError.value = err.message || 'Gagal memuat file media.';
    } finally {
      if (seq === mediaRequestSeq) {
        mediaLoading.value = false;
        mediaLoadingMore.value = false;
      }
    }
  };

  const fetchMedia = () => fetchMediaPage(false);
  const loadMoreMedia = () => fetchMediaPage(true);

  const applyStatus = (data) => {
    mediaStatus.value = data;
    mediaConfigured.value = Boolean(data.configured);
    mediaStorage.value = data.storage || '';
    if (data.max_upload_mb) mediaMaxUploadMb.value = Number(data.max_upload_mb);
  };

  const fetchMediaStatus = async () => {
    const token = getToken();
    if (!token) return null;
    try {
      const res = await fetch(`${API_BASE}/v1/media/status`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      applyStatus(data);
      return data;
    } catch (err) {
      mediaError.value = err.message || 'Gagal memuat status penyimpanan media.';
      return null;
    }
  };

  const saveMediaConfig = async (payload) => {
    const token = getToken();
    if (!token) throw new Error('Sesi login tidak ditemukan.');
    const res = await fetch(`${API_BASE}/v1/media/config`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    applyStatus(data);
    await fetchActivityLogs();
    return data;
  };

  const resetMediaConfig = async () => {
    const token = getToken();
    if (!token) throw new Error('Sesi login tidak ditemukan.');
    const res = await fetch(`${API_BASE}/v1/media/config`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    applyStatus(data);
    await fetchActivityLogs();
    return data;
  };

  const onMediaFileSelected = (e) => {
    const file = e.target.files?.[0] || null;
    selectedMediaFile.value = file;
  };

  const uploadMediaToServer = async (file, customName = '', isPublic = true) => {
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
      const uploaded = await uploadMediaToServer(
        selectedMediaFile.value,
        mediaUploadName.value,
        mediaUploadPublic.value
      );
      mediaList.value = [uploaded, ...mediaList.value];
      selectedMediaFile.value = null;
      mediaUploadName.value = '';
      if (mediaFileInputRef.value) mediaFileInputRef.value.value = '';
      toast.showToast(`"${uploaded.name}" berhasil diupload!`);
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
    if (!window.confirm(`Hapus permanen "${item.name}" dari penyimpanan media?`)) return;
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
      toast.showToast(`"${item.name}" dihapus dari penyimpanan media.`);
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
      const uploaded = await uploadMediaToServer(file, '', true);
      if (typeof quickUploadCallback === 'function') {
        quickUploadCallback(uploaded.proxy_url);
      }
      mediaList.value = [uploaded, ...mediaList.value];
      toast.showToast(`"${uploaded.name}" diupload! Jangan lupa klik "Simpan Perubahan".`);
      await fetchActivityLogs();
    } catch (err) {
      toast.showToast(err.message || 'Gagal upload ke penyimpanan media.');
    } finally {
      quickUploading.value = false;
      quickUploadCallback = null;
    }
  };

  return {
    mediaList,
    mediaConfigured,
    mediaStorage,
    mediaStatus,
    mediaMaxUploadMb,
    mediaLoading,
    mediaLoadingMore,
    mediaHasMore,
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
    fetchMediaStatus,
    saveMediaConfig,
    resetMediaConfig,
    loadMoreMedia,
    onMediaFileSelected,
    uploadMediaToServer,
    uploadMediaFile,
    copyMediaUrl,
    renameMediaItem,
    deleteMediaItem,
    triggerQuickUpload,
    handleQuickUploadChange,
  };
}
