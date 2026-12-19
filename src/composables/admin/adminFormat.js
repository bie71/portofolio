export const formatDate = (iso) => {
  try {
    return new Date(iso).toLocaleString('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
};

export const formatBytes = (bytes) => {
  const n = Number(bytes) || 0;
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
};

export const formatDuration = (secs) => {
  const s = Math.max(0, Number(secs) || 0);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (d > 0) return `${d}h ${h}j ${m}m`;
  if (h > 0) return `${h}j ${m}m`;
  return `${m}m ${s % 60}d`;
};

export const fileExtBadge = (name, mime) => {
  const ext = String(name || '').split('.').pop();
  if (ext && ext.length <= 5 && ext !== name) return ext.toUpperCase();
  return String(mime || 'FILE').split('/').pop().slice(0, 6).toUpperCase();
};
