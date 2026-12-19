import { ref } from 'vue';
import { API_BASE, clearAdminSession, getToken } from './adminApi';

const activityLogs = ref([]);
const logsLoading = ref(false);
const logsLoadingMore = ref(false);
const logsHasMore = ref(false);
const logsNextCursor = ref(null);
const logsError = ref('');
const logFilter = ref('');
let logsRequestSeq = 0;

const logBadgeClass = (eventType) => {
  if (eventType.includes('failed') || eventType.includes('honeypot') || eventType.includes('rate_limited')) {
    return 'adm-pill-red';
  }
  if (eventType.includes('success') || eventType.includes('received') || eventType.includes('created')) {
    return 'adm-pill-emerald';
  }
  if (eventType.includes('burned') || eventType.includes('deleted') || eventType.includes('cleared')) {
    return 'adm-pill-amber';
  }
  return 'adm-pill-cyan';
};

const LOGS_PAGE_LIMIT = 100;

export function useAdminLogs() {
  const fetchLogsPage = async (append = false) => {
    const token = getToken();
    if (!token) return;
    if (append && (!logsNextCursor.value || logsLoadingMore.value || logsLoading.value)) return;

    const seq = ++logsRequestSeq;
    if (append) {
      logsLoadingMore.value = true;
    } else {
      logsLoading.value = true;
    }
    logsError.value = '';
    try {
      const params = new URLSearchParams({ limit: String(LOGS_PAGE_LIMIT) });
      if (logFilter.value) params.set('prefix', logFilter.value);
      if (append && logsNextCursor.value) params.set('cursor', String(logsNextCursor.value));
      const res = await fetch(`${API_BASE}/v1/logs?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        clearAdminSession();
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      if (seq !== logsRequestSeq) return;
      const incoming = data.logs || [];
      if (append) {
        const seen = new Set(activityLogs.value.map((l) => l.id));
        activityLogs.value = [...activityLogs.value, ...incoming.filter((l) => !seen.has(l.id))];
      } else {
        activityLogs.value = incoming;
      }
      logsNextCursor.value = data.next_cursor || null;
      logsHasMore.value = Boolean(data.has_more && data.next_cursor);
    } catch (err) {
      if (seq !== logsRequestSeq) return;
      logsError.value = err.message || 'Gagal memuat activity logs.';
    } finally {
      if (seq === logsRequestSeq) {
        logsLoading.value = false;
        logsLoadingMore.value = false;
      }
    }
  };

  const fetchActivityLogs = () => fetchLogsPage(false);
  const loadMoreActivityLogs = () => fetchLogsPage(true);

  const clearActivityLogs = async () => {
    const token = getToken();
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/v1/logs`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok || res.status === 204) {
        await fetchActivityLogs();
      }
    } catch {
      logsError.value = 'Gagal membersihkan log.';
    }
  };

  return {
    activityLogs,
    logsLoading,
    logsLoadingMore,
    logsHasMore,
    logsError,
    logFilter,
    logBadgeClass,
    fetchActivityLogs,
    loadMoreActivityLogs,
    clearActivityLogs,
  };
}
