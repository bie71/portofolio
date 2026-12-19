import { ref } from 'vue';

export { API_BASE } from '../../config/api';
export const TOKEN_STORAGE_KEY = 'idebox_admin_token';

export const authChecking = ref(true);
export const isAuthenticated = ref(false);
export const adminUsername = ref('');

export const getToken = () => sessionStorage.getItem(TOKEN_STORAGE_KEY) || '';

export const setToken = (token) => {
  sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
};

export const clearAdminSession = () => {
  sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  isAuthenticated.value = false;
};
