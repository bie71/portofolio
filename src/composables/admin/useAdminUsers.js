import { reactive, ref } from 'vue';
import { useToastStore } from '../../stores/toast';
import { API_BASE, adminUsername, getToken } from './adminApi';
import { useAdminLogs } from './useAdminLogs';

const MOCK_PERMISSIONS = [
  { key: 'mock_read', label: 'Lihat Mock', desc: 'Membaca daftar route & config Mockoon' },
  { key: 'mock_edit', label: 'Edit / Tambah Mock', desc: 'Menambah & mengubah route API mock' },
  { key: 'mock_delete', label: 'Hapus API Mock', desc: 'Menghapus route API mock yang ada' },
  { key: 'mock_restart', label: 'Restart Mockoon', desc: 'Restart manual container Mockoon' },
  { key: 'mock_logs', label: 'Lihat Log Mockoon', desc: 'Melihat & membersihkan log container' },
];

const usersList = ref([]);
const usersLoading = ref(false);
const userCreating = ref(false);
const userFormError = ref('');
const newUser = reactive({
  username: '',
  password: '',
  role: 'mock_user',
  permissions: {
    mock_read: true,
    mock_edit: true,
    mock_delete: false,
    mock_restart: false,
    mock_logs: true,
  },
});

export function useAdminUsers() {
  const toast = useToastStore();
  const { fetchActivityLogs } = useAdminLogs();

  const fetchUsers = async () => {
    const token = getToken();
    if (!token) return;
    usersLoading.value = true;
    try {
      const res = await fetch(`${API_BASE}/v1/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const data = await res.json();
      usersList.value = (data.users || []).map((u) => ({
        ...u,
        permissions: {
          mock_read: Boolean(u.permissions?.mock_read),
          mock_edit: Boolean(u.permissions?.mock_edit),
          mock_delete: Boolean(u.permissions?.mock_delete),
          mock_restart: Boolean(u.permissions?.mock_restart),
          mock_logs: Boolean(u.permissions?.mock_logs),
        },
      }));
    } finally {
      usersLoading.value = false;
    }
  };

  const createNewUser = async () => {
    const token = getToken();
    if (!token || userCreating.value) return;
    userCreating.value = true;
    userFormError.value = '';
    try {
      const res = await fetch(`${API_BASE}/v1/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          username: newUser.username.trim(),
          password: newUser.password,
          role: newUser.role,
          permissions: { ...newUser.permissions },
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Gagal membuat user (HTTP ${res.status})`);
      }
      toast.showToast(`User @${data.username} berhasil dibuat!`);
      newUser.username = '';
      newUser.password = '';
      newUser.role = 'mock_user';
      newUser.permissions = {
        mock_read: true,
        mock_edit: true,
        mock_delete: false,
        mock_restart: false,
        mock_logs: true,
      };
      await Promise.all([fetchUsers(), fetchActivityLogs()]);
    } catch (err) {
      userFormError.value = err.message || 'Gagal membuat user.';
    } finally {
      userCreating.value = false;
    }
  };

  const saveUserPermissions = async (user) => {
    const token = getToken();
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/v1/users/${user.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          role: user.role,
          permissions: { ...user.permissions },
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan izin.');
      toast.showToast(`Izin akses @${user.username} berhasil diperbarui!`);
      await fetchActivityLogs();
    } catch (err) {
      toast.showToast(err.message || 'Gagal memperbarui izin user.');
    }
  };

  const deleteUserItem = async (user) => {
    const token = getToken();
    if (!token) return;
    if (!window.confirm(`Hapus user @${user.username}?`)) return;
    try {
      const res = await fetch(`${API_BASE}/v1/users/${user.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok && res.status !== 204) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Gagal menghapus user.');
      }
      usersList.value = usersList.value.filter((u) => u.id !== user.id);
      toast.showToast(`User @${user.username} berhasil dihapus.`);
      await fetchActivityLogs();
    } catch (err) {
      toast.showToast(err.message || 'Gagal menghapus user.');
    }
  };

  return {
    MOCK_PERMISSIONS,
    usersList,
    usersLoading,
    userCreating,
    userFormError,
    newUser,
    adminUsername,
    fetchUsers,
    createNewUser,
    saveUserPermissions,
    deleteUserItem,
  };
}
