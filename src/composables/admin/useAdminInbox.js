import { ref } from 'vue';
import { API_BASE, clearAdminSession, getToken } from './adminApi';

const contactMessages = ref([]);
const messagesLoading = ref(false);
const messagesError = ref('');

export function useAdminInbox() {
  const fetchContactMessages = async () => {
    const token = getToken();
    if (!token) return;
    messagesLoading.value = true;
    messagesError.value = '';
    try {
      const res = await fetch(`${API_BASE}/v1/contact/messages`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        clearAdminSession();
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      contactMessages.value = data.messages || [];
    } catch (err) {
      messagesError.value = err.message || 'Gagal memuat pesan masuk.';
    } finally {
      messagesLoading.value = false;
    }
  };

  const deleteMessage = async (id) => {
    const token = getToken();
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/v1/contact/messages/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok || res.status === 204) {
        contactMessages.value = contactMessages.value.filter((m) => m.id !== id);
      }
    } catch {
      messagesError.value = 'Gagal menghapus pesan.';
    }
  };

  return {
    contactMessages,
    messagesLoading,
    messagesError,
    fetchContactMessages,
    deleteMessage,
  };
}
