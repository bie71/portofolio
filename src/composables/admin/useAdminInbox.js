import { ref } from 'vue';
import { API_BASE, clearAdminSession, getToken } from './adminApi';

const contactMessages = ref([]);
const messagesLoading = ref(false);
const messagesLoadingMore = ref(false);
const messagesHasMore = ref(false);
const messagesNextCursor = ref(null);
const messagesError = ref('');
let messagesRequestSeq = 0;

const MESSAGES_PAGE_LIMIT = 50;

export function useAdminInbox() {
  const fetchMessagesPage = async (append = false) => {
    const token = getToken();
    if (!token) return;
    if (append && (!messagesNextCursor.value || messagesLoadingMore.value || messagesLoading.value)) return;

    const seq = ++messagesRequestSeq;
    if (append) {
      messagesLoadingMore.value = true;
    } else {
      messagesLoading.value = true;
    }
    messagesError.value = '';
    try {
      const params = new URLSearchParams({ limit: String(MESSAGES_PAGE_LIMIT) });
      if (append && messagesNextCursor.value) params.set('cursor', String(messagesNextCursor.value));
      const res = await fetch(`${API_BASE}/v1/contact/messages?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        clearAdminSession();
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      if (seq !== messagesRequestSeq) return;
      const incoming = data.messages || [];
      if (append) {
        const seen = new Set(contactMessages.value.map((m) => m.id));
        contactMessages.value = [...contactMessages.value, ...incoming.filter((m) => !seen.has(m.id))];
      } else {
        contactMessages.value = incoming;
      }
      messagesNextCursor.value = data.next_cursor || null;
      messagesHasMore.value = Boolean(data.has_more && data.next_cursor);
    } catch (err) {
      if (seq !== messagesRequestSeq) return;
      messagesError.value = err.message || 'Gagal memuat pesan masuk.';
    } finally {
      if (seq === messagesRequestSeq) {
        messagesLoading.value = false;
        messagesLoadingMore.value = false;
      }
    }
  };

  const fetchContactMessages = () => fetchMessagesPage(false);
  const loadMoreContactMessages = () => fetchMessagesPage(true);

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
    messagesLoadingMore,
    messagesHasMore,
    messagesError,
    fetchContactMessages,
    loadMoreContactMessages,
    deleteMessage,
  };
}
