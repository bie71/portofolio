import { reactive, ref } from 'vue';
import { useSiteStore } from '../../stores/site';
import {
  API_BASE,
  TOKEN_STORAGE_KEY,
  adminUsername,
  authChecking,
  clearAdminSession,
  getToken,
  isAuthenticated,
  setToken,
} from './adminApi';
import { useAdminDocs } from './useAdminDocs';
import { useAdminInbox } from './useAdminInbox';
import { useAdminLogs } from './useAdminLogs';
import { useAdminMedia } from './useAdminMedia';
import { useAdminPlayground } from './useAdminPlayground';
import { useAdminUsers } from './useAdminUsers';
import { useAdminVps } from './useAdminVps';

const loginLoading = ref(false);
const loginError = ref('');
const loginForm = reactive({
  username: '',
  password: '',
});

export function useAdminAuth() {
  const store = useSiteStore();
  const { contactMessages, fetchContactMessages } = useAdminInbox();
  const { activityLogs, fetchActivityLogs } = useAdminLogs();
  const { usersList, fetchUsers } = useAdminUsers();
  const { fetchDocsAdmin } = useAdminDocs();
  const { fetchMedia } = useAdminMedia();
  const { fetchPlaygroundAdmin } = useAdminPlayground();
  const { vpsStatus } = useAdminVps();

  const loadDashboardData = () => Promise.all([
    store.loadRemoteConfig(true),
    fetchContactMessages(),
    fetchActivityLogs(),
    fetchUsers(),
    fetchDocsAdmin(),
    fetchMedia(),
    fetchPlaygroundAdmin(),
  ]);

  const checkSession = async () => {
    authChecking.value = true;
    const token = getToken();
    if (!token) {
      isAuthenticated.value = false;
      authChecking.value = false;
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/v1/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        clearAdminSession();
      } else {
        const data = await res.json();
        if (data.role && data.role !== 'admin') {
          clearAdminSession();
          loginError.value = 'Akun ini tidak memiliki akses ke dashboard admin.';
          return;
        }
        adminUsername.value = data.username || 'admin';
        isAuthenticated.value = true;
        await loadDashboardData();
      }
    } catch {
      isAuthenticated.value = false;
    } finally {
      authChecking.value = false;
    }
  };

  const handleLogin = async () => {
    loginLoading.value = true;
    loginError.value = '';
    try {
      const res = await fetch(`${API_BASE}/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: loginForm.username.trim(),
          password: loginForm.password,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Username atau password salah.');
      }
      if (data.role && data.role !== 'admin') {
        throw new Error('Akun ini tidak memiliki akses ke dashboard admin.');
      }
      setToken(data.token);
      adminUsername.value = data.username || loginForm.username.trim();
      loginForm.password = '';
      isAuthenticated.value = true;
      await loadDashboardData();
    } catch (err) {
      loginError.value = err.message || 'Gagal login ke server.';
    } finally {
      loginLoading.value = false;
    }
  };

  const handleLogout = async () => {
    const token = getToken();
    if (token) {
      fetch(`${API_BASE}/v1/auth/logout`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    isAuthenticated.value = false;
    adminUsername.value = '';
    contactMessages.value = [];
    activityLogs.value = [];
    usersList.value = [];
    vpsStatus.value = null;
  };

  return {
    authChecking,
    isAuthenticated,
    adminUsername,
    loginLoading,
    loginError,
    loginForm,
    checkSession,
    handleLogin,
    handleLogout,
  };
}
