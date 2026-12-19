import { ref } from 'vue';
import { API_BASE, getToken } from './adminApi';

const vpsStatus = ref(null);
const vpsLoading = ref(false);
const vpsError = ref('');

const vpsBarClass = (pct) => {
  if (pct >= 85) return 'adm-vps-bar-danger';
  if (pct >= 65) return 'adm-vps-bar-warn';
  return 'adm-vps-bar-ok';
};

const fetchVpsStatus = async () => {
  const token = getToken();
  if (!token) return;
  vpsLoading.value = true;
  vpsError.value = '';
  try {
    const res = await fetch(`${API_BASE}/v1/admin/vps/status`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `HTTP ${res.status}`);
    }
    vpsStatus.value = data;
  } catch (err) {
    vpsError.value = err.message || 'Gagal memuat status VPS.';
  } finally {
    vpsLoading.value = false;
  }
};

export function useAdminVps() {
  return {
    vpsStatus,
    vpsLoading,
    vpsError,
    vpsBarClass,
    fetchVpsStatus,
  };
}
