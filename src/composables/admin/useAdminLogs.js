import { ref } from 'vue';
import { API_BASE, clearAdminSession, getToken } from './adminApi';

const activityLogs = ref([]);
const logsLoading = ref(false);
const logsError = ref('');
const logFilter = ref('');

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

export function useAdminLogs() {
  const fetchActivityLogs = async () => {
    const token = getToken();
    if (!token) return;
    logsLoading.value = true;
    logsError.value = '';
    try {
      const qs = logFilter.value ? `?prefix=${encodeURIComponent(logFilter.value)}&limit=100` : '?limit=100';
      const res = await fetch(`${API_BASE}/v1/logs${qs}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        clearAdminSession();
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      activityLogs.value = data.logs || [];
    } catch (err) {
      logsError.value = err.message || 'Gagal memuat activity logs.';
    } finally {
      logsLoading.value = false;
    }
  };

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
    logsError,
    logFilter,
    logBadgeClass,
    fetchActivityLogs,
    clearActivityLogs,
  };
}
