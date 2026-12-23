const trimTrailingSlash = (value) => String(value || '').trim().replace(/\/+$/, '');

export const API_BASE =
  trimTrailingSlash(import.meta.env.VITE_API_BASE) || 'https://api.idebox.my.id';

export const PLAYGROUND_URL =
  trimTrailingSlash(import.meta.env.VITE_PLAYGROUND_URL) || 'https://playground.idebox.my.id';

export const ARCADE_URL =
  trimTrailingSlash(import.meta.env.VITE_ARCADE_URL) || 'https://arcade.idebox.my.id';
